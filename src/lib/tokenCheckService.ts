import {
  getCoinGeckoReferencePriceUsd,
  getFiatRates,
  getTokenOnchainSnapshot,
  inspectSolanaMintAuthorities,
  KNOWN_TOKENIZED_STOCK_MINTS,
  resolveSolanaMintWithCandidates,
  type FiatCurrency,
  type MintAuthorityInfo,
  type TokenizedStockMeta,
  type TokenOnchainSnapshot,
  type TokenSearchCandidate,
} from './coingecko';
import { fetchPoolForensicsExtra } from './detective/caseLoader';
import type { TokenForensicsExtra } from './detective/types';
import { evaluateTokenSafety, type TokenSafetyReport } from './tokenSafety';

export interface RwaReferenceSpread {
  underlyingTicker: string;
  issuer: string;
  coingeckoId: string;
  referencePriceUsd: number;
  dexPriceUsd: number;
  spreadPct: number;
  spreadStatus: 'tight' | 'moderate' | 'wide';
}

/** Compare Solana DEX price against CoinGecko spot reference price for tokenized stocks. */
export function computeRwaSpread(
  meta: TokenizedStockMeta,
  dexPriceUsd: number,
  referencePriceUsd: number | null,
): RwaReferenceSpread | null {
  if (
    referencePriceUsd === null ||
    !Number.isFinite(referencePriceUsd) ||
    referencePriceUsd <= 0 ||
    !Number.isFinite(dexPriceUsd) ||
    dexPriceUsd <= 0
  ) {
    return null;
  }

  const spreadPct = ((dexPriceUsd - referencePriceUsd) / referencePriceUsd) * 100;
  const abs = Math.abs(spreadPct);
  const spreadStatus: RwaReferenceSpread['spreadStatus'] =
    abs < 1 ? 'tight' : abs < 3 ? 'moderate' : 'wide';

  return {
    underlyingTicker: meta.underlyingTicker,
    issuer: meta.issuer,
    coingeckoId: meta.coingeckoId,
    referencePriceUsd,
    dexPriceUsd,
    spreadPct,
    spreadStatus,
  };
}

export interface TokenCheckResult {
  snapshot: TokenOnchainSnapshot;
  authorities: MintAuthorityInfo;
  report: TokenSafetyReport;
  forensicsExtra: TokenForensicsExtra | null;
  rates: Record<FiatCurrency, number>;
  checkedAt: string;
  searchQuery?: string;
  lookalikeCandidates?: TokenSearchCandidate[];
  rwaReference?: RwaReferenceSpread | null;
}

export type TokenSafetyCheckOutcome =
  | { ok: true; data: TokenCheckResult }
  | { ok: false; status: 400 | 404; error: string };

/** Run full CoinGecko + Solana RPC safety check pipeline for any mint, symbol, or URL. */
export async function runTokenSafetyCheck(
  rawInput: string,
): Promise<TokenSafetyCheckOutcome> {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      ok: false,
      status: 400,
      error: 'Valid Solana token mint address or symbol is required (?mint=...)',
    };
  }

  const resolution = await resolveSolanaMintWithCandidates(trimmed);
  const mint = resolution.mint;
  if (!mint) {
    return {
      ok: false,
      status: 404,
      error:
        'Token not found on Solana. Enter a mint address, token symbol (e.g. SOL, BTC, ETH, NVDAx, TSLAx, JUP, BONK), or GeckoTerminal URL.',
    };
  }

  const stockMeta = Object.prototype.hasOwnProperty.call(
    KNOWN_TOKENIZED_STOCK_MINTS,
    mint,
  )
    ? KNOWN_TOKENIZED_STOCK_MINTS[mint]
    : undefined;

  const [snapshot, authorities, rates, refPrice] = await Promise.all([
    getTokenOnchainSnapshot(mint),
    inspectSolanaMintAuthorities(mint),
    getFiatRates(),
    stockMeta
      ? getCoinGeckoReferencePriceUsd(stockMeta.coingeckoId)
      : Promise.resolve(null),
  ]);

  const forensicsExtra = snapshot.topPoolAddress
    ? await fetchPoolForensicsExtra(
        mint,
        snapshot.topPoolAddress,
        authorities.rawSupply,
      ).catch(() => undefined)
    : undefined;

  const report = evaluateTokenSafety(snapshot, authorities, forensicsExtra);
  const rwaReference = stockMeta
    ? computeRwaSpread(stockMeta, snapshot.priceUsd, refPrice)
    : null;

  const hasLookalikes =
    resolution.matchedBy === 'search' && resolution.candidates.length > 1;

  return {
    ok: true,
    data: {
      snapshot,
      authorities,
      report,
      forensicsExtra: forensicsExtra ?? null,
      rates,
      checkedAt: new Date().toISOString(),
      ...(rwaReference ? { rwaReference } : {}),
      ...(hasLookalikes
        ? {
            searchQuery: resolution.query,
            lookalikeCandidates: resolution.candidates,
          }
        : {}),
    },
  };
}
