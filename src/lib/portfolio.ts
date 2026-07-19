import { DEMO_USD_JPY, getDemoHoldings, isDemoAddress } from './fixtures';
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
}

export async function getTokenPortfolio(
  address: string,
): Promise<TokenPortfolio> {
  if (isDemoAddress(address)) {
    return {
      holdings: getDemoHoldings(address),
      usdJpy: DEMO_USD_JPY,
      error: null,
    };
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
    const birdeyeKey = process.env.BIRDEYE_API_KEY;
    if (birdeyeKey) {
      // One batched request covers every priced holding.
      const priced = holdings.filter((h) => h.valueUsd !== null);
      const mints = priced.map((h) => priceMint(h));
      const changes = await fetchChanges4hBirdeye(mints, birdeyeKey);
      for (const h of priced) {
        h.change4hPct =
          changes.get(priceMint(h)) ?? null;
      }
    } else {
      // GeckoTerminal fallback. Sequential on purpose: parallel bursts trip
      // its rate limit, so also cap how many holdings get enriched.
      const priced = holdings
        .filter((h) => h.valueUsd !== null)
        .slice(0, MAX_CHANGE_LOOKUPS);
      for (const h of priced) {
        h.change4hPct = await fetchChange4h(priceMint(h));
      }
    }
    return { holdings, usdJpy, error: null };
  } catch (e) {
    return {
      holdings: [],
      usdJpy: null,
      error: `トークン残高の取得に失敗しました: ${String(e)}`,
    };
  }
}
