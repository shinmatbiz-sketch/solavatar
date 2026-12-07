import {
  getFiatRates,
  getTokenOnchainSnapshot,
  inspectSolanaMintAuthorities,
  resolveSolanaMintWithCandidates,
  type FiatCurrency,
  type MintAuthorityInfo,
  type TokenOnchainSnapshot,
  type TokenSearchCandidate,
} from './coingecko';
import { fetchPoolForensicsExtra } from './detective/caseLoader';
import type { TokenForensicsExtra } from './detective/types';
import { evaluateTokenSafety, type TokenSafetyReport } from './tokenSafety';

export interface TokenCheckResult {
  snapshot: TokenOnchainSnapshot;
  authorities: MintAuthorityInfo;
  report: TokenSafetyReport;
  forensicsExtra: TokenForensicsExtra | null;
  rates: Record<FiatCurrency, number>;
  checkedAt: string;
  searchQuery?: string;
  lookalikeCandidates?: TokenSearchCandidate[];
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
        'Token not found on Solana. Enter a mint address, token symbol (e.g. SOL, BTC, ETH, JUP, BONK), or GeckoTerminal URL.',
    };
  }

  const [snapshot, authorities, rates] = await Promise.all([
    getTokenOnchainSnapshot(mint),
    inspectSolanaMintAuthorities(mint),
    getFiatRates(),
  ]);

  const forensicsExtra = snapshot.topPoolAddress
    ? await fetchPoolForensicsExtra(
        mint,
        snapshot.topPoolAddress,
        authorities.rawSupply,
      ).catch(() => undefined)
    : undefined;

  const report = evaluateTokenSafety(snapshot, authorities, forensicsExtra);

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
      ...(hasLookalikes
        ? {
            searchQuery: resolution.query,
            lookalikeCandidates: resolution.candidates,
          }
        : {}),
    },
  };
}
