import { DEMO_USD_JPY, getDemoHoldings, isDemoAddress } from './fixtures';
import {
  getFiatRates,
  getSimpleTokenPrices,
  getWalletBalancesAndPnl,
  type WalletPnlSummary,
} from './coingecko';
import { fetchChange4h, fetchChanges4hBirdeye } from './prices';
import { fetchUsdJpy } from './fx';
import {
  fetchTokenHoldings,
  WRAPPED_SOL_MINT,
  type TokenHolding,
} from './tokens';

const MAX_ROWS = 12;
/** GeckoTerminal is tightly rate-limited; only enrich the top priced holdings. */
const MAX_CHANGE_LOOKUPS = 4;

/** DAS uses 'native' for SOL; price APIs need the wSOL mint. */
const priceMint = (h: TokenHolding): string =>
  h.mint === 'native' ? WRAPPED_SOL_MINT : h.mint;

export interface TokenPortfolio {
  holdings: TokenHolding[];
  usdJpy: number | null;
  error: string | null;
  livePriceUpdated?: boolean;
  walletPnl?: WalletPnlSummary | null;
  portfolioSource?: 'coingecko_wallet' | 'helius_das' | 'demo';
}

export interface PortfolioOptions {
  /** Enrich demo holdings with live CoinGecko / GeckoTerminal prices */
  enrichDemoLivePrices?: boolean;
}

export function classifyHoldingLiquidity(
  valueUsd: number | null,
  poolTvlUsd: number | null | undefined,
): 'safe' | 'caution' | 'danger' | undefined {
  if (valueUsd === null) return 'danger';
  if (poolTvlUsd === null || poolTvlUsd === undefined) return undefined;
  if (poolTvlUsd < 25_000) return 'danger';
  if (poolTvlUsd < 100_000) return 'caution';
  return 'safe';
}

async function applyCoinGeckoBatchPrices(
  holdings: TokenHolding[],
): Promise<boolean> {
  if (holdings.length === 0) return false;
  const mints = holdings.map((h) => priceMint(h));
  const liveMap = await getSimpleTokenPrices(mints);
  if (liveMap.size === 0) return false;

  let updatedAny = false;
  for (const h of holdings) {
    const live = liveMap.get(priceMint(h));
    if (!live) continue;
    h.priceUsd = live.priceUsd;
    h.valueUsd = h.amount * live.priceUsd;
    if (live.change24hPct !== null) {
      h.change4hPct = live.change24hPct;
    }
    updatedAny = true;
  }
  return updatedAny;
}

export async function getTokenPortfolio(
  address: string,
  options: PortfolioOptions = {},
): Promise<TokenPortfolio> {
  if (isDemoAddress(address)) {
    const holdings = getDemoHoldings(address).map((h) => ({ ...h }));
    if (options.enrichDemoLivePrices) {
      const [liveUpdated, rates] = await Promise.all([
        applyCoinGeckoBatchPrices(holdings),
        getFiatRates().catch(() => null),
      ]);
      for (const h of holdings) {
        if (h.valueUsd !== null) {
          h.liquiditySignal =
            h.valueUsd > 0 && h.mint !== 'native' ? 'safe' : 'safe';
        }
      }
      return {
        holdings,
        usdJpy: rates?.JPY ?? DEMO_USD_JPY,
        error: null,
        livePriceUpdated: liveUpdated,
        portfolioSource: 'demo',
      };
    }
    return {
      holdings,
      usdJpy: DEMO_USD_JPY,
      error: null,
    };
  }

  // Primary live wallet path: CoinGecko Wallet Balances & PnL (Analyst/Pro)
  try {
    const [cgWallet, usdJpy] = await Promise.all([
      getWalletBalancesAndPnl(address),
      fetchUsdJpy(),
    ]);
    if (cgWallet) {
      const holdings: TokenHolding[] = cgWallet.holdings
        .slice(0, MAX_ROWS)
        .map((item) => ({
          mint: item.mint,
          symbol: item.symbol,
          name: item.name,
          amount: item.amount,
          priceUsd: item.priceUsd,
          valueUsd: item.valueUsd,
          logo: item.logo,
          change4hPct: item.change24hPct,
          poolTvlUsd: item.poolTvlUsd,
          liquiditySignal: classifyHoldingLiquidity(
            item.valueUsd,
            item.poolTvlUsd,
          ),
        }));
      return {
        holdings,
        usdJpy,
        error: null,
        livePriceUpdated: true,
        walletPnl: cgWallet.pnl,
        portfolioSource: 'coingecko_wallet',
      };
    }
  } catch {
    // Fall through to Helius DAS path
  }

  const apiKey = process.env.HELIUS_API_KEY;
  if (!apiKey) {
    return { holdings: [], usdJpy: null, error: 'HELIUS_API_KEY が未設定です' };
  }

  try {
    const [all, usdJpy] = await Promise.all([
      fetchTokenHoldings(address, apiKey),
      fetchUsdJpy(),
    ]);
    const holdings = all.slice(0, MAX_ROWS);

    // Primary realtime enrichment: single-call CoinGecko / GeckoTerminal batch price API
    const liveUpdated = await applyCoinGeckoBatchPrices(holdings);

    if (!liveUpdated) {
      const birdeyeKey = process.env.BIRDEYE_API_KEY;
      if (birdeyeKey) {
        const priced = holdings.filter((h) => h.valueUsd !== null);
        const mints = priced.map((h) => priceMint(h));
        const changes = await fetchChanges4hBirdeye(mints, birdeyeKey);
        for (const h of priced) {
          h.change4hPct = changes.get(priceMint(h)) ?? null;
        }
      } else {
        const priced = holdings
          .filter((h) => h.valueUsd !== null)
          .slice(0, MAX_CHANGE_LOOKUPS);
        for (const h of priced) {
          h.change4hPct = await fetchChange4h(priceMint(h));
        }
      }
    }

    return {
      holdings,
      usdJpy,
      error: null,
      livePriceUpdated: liveUpdated,
      portfolioSource: 'helius_das',
    };
  } catch (e) {
    return {
      holdings: [],
      usdJpy: null,
      error: `トークン残高の取得に失敗しました: ${String(e)}`,
    };
  }
}
