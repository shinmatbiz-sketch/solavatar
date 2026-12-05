import { buildOnchainUrl, resolveCoinGeckoConfig } from './coingecko';

const FETCH_TIMEOUT_MS = 10_000;

/**
 * Percent change between the newest close and the close 4 hourly candles
 * earlier. Rows are [timestamp, open, high, low, close, volume]; input order
 * may be ascending or descending.
 */
export function change4hFromOhlcv(list: number[][]): number | null {
  if (list.length < 5) return null;
  const sorted = [...list].sort((a, b) => b[0] - a[0]);
  const latest = sorted[0][4];
  const base = sorted[4][4];
  if (!Number.isFinite(latest) || !Number.isFinite(base) || base <= 0)
    return null;
  return ((latest - base) / base) * 100;
}

export interface PoolChoice {
  pool: string;
  /** Which side of the pool the mint sits on — controls the OHLCV `token` param. */
  side: 'base' | 'quote';
}

interface GtPool {
  attributes?: {
    address?: string;
    reserve_in_usd?: string;
    volume_usd?: { h24?: string };
    pool_created_at?: string;
  };
  relationships?: {
    base_token?: { data?: { id?: string } };
    quote_token?: { data?: { id?: string } };
  };
}

/** Counterparts we trust for price discovery: USDC, USDT, wSOL. */
const TRUSTED_COUNTERPARTS = new Set([
  'solana_EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
  'solana_Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
  'solana_So11111111111111111111111111111111111111112',
]);

const MIN_POOL_AGE_DAYS = 3;

/**
 * Pick a reliable pool for the mint. GeckoTerminal's default ordering can
 * surface brand-new scam pools with fabricated liquidity (and pools where the
 * mint is the quote token, whose OHLCV tracks the other token). Rank by:
 * pool age ≥ 3 days, trusted counterpart (USDC/USDT/SOL) first, then 24h
 * volume — and remember which side the mint is on.
 */
export function selectTopPool(
  pools: GtPool[],
  mint: string,
  now: Date = new Date(),
): PoolChoice | null {
  const id = `solana_${mint}`;

  interface Candidate extends PoolChoice {
    trusted: boolean;
    volume: number;
    ageDays: number;
  }
  const candidates: Candidate[] = [];
  for (const p of pools) {
    const address = p.attributes?.address;
    if (!address) continue;
    const baseId = p.relationships?.base_token?.data?.id;
    const quoteId = p.relationships?.quote_token?.data?.id;
    const side = baseId === id ? 'base' : quoteId === id ? 'quote' : null;
    if (!side) continue;
    const counterpart = side === 'base' ? quoteId : baseId;
    const created = Date.parse(p.attributes?.pool_created_at ?? '');
    candidates.push({
      pool: address,
      side,
      trusted: counterpart !== undefined && TRUSTED_COUNTERPARTS.has(counterpart),
      volume: Number(p.attributes?.volume_usd?.h24 ?? 0),
      ageDays: Number.isNaN(created)
        ? Infinity
        : (now.getTime() - created) / 86_400_000,
    });
  }
  if (candidates.length === 0) return null;

  const mature = candidates.filter((c) => c.ageDays >= MIN_POOL_AGE_DAYS);
  const eligible = mature.length > 0 ? mature : candidates;
  eligible.sort(
    (a, b) => Number(b.trusted) - Number(a.trusted) || b.volume - a.volume,
  );
  return { pool: eligible[0].pool, side: eligible[0].side };
}

// GeckoTerminal's free tier is tightly rate-limited, so cache aggressively
// in module scope: pool discovery for a day, computed change for 10 minutes.
const POOL_TTL_MS = 24 * 3600_000;
const CHANGE_TTL_MS = 10 * 60_000;

interface TtlEntry<V> { v: V; ts: number }
function ttlGet<V>(map: Map<string, TtlEntry<V>>, key: string, ttlMs: number): V | undefined {
  const hit = map.get(key);
  return hit && Date.now() - hit.ts < ttlMs ? hit.v : undefined;
}
function ttlSet<V>(map: Map<string, TtlEntry<V>>, key: string, v: V): void {
  map.set(key, { v, ts: Date.now() });
}

const poolCache = new Map<string, TtlEntry<PoolChoice>>();
const changeCache = new Map<string, TtlEntry<number | null>>();

async function topPoolFor(mint: string): Promise<PoolChoice | null> {
  const cached = ttlGet(poolCache, mint, POOL_TTL_MS);
  if (cached) return cached;

  const cgConfig = resolveCoinGeckoConfig();
  const url = buildOnchainUrl(
    cgConfig,
    `/onchain/networks/solana/tokens/${mint}/pools?page=1`,
  );
  const res = await fetch(url, {
    headers: cgConfig.headers,
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok) return null;
  const json = await res.json();
  const choice = selectTopPool(json.data ?? [], mint);
  if (!choice) return null;
  ttlSet(poolCache, mint, choice);
  return choice;
}

/**
 * 4h price change for a mint via CoinGecko Onchain / GeckoTerminal:
 * top pool lookup → hourly OHLCV. Returns null on any failure.
 */
export async function fetchChange4h(mint: string): Promise<number | null> {
  const cached = ttlGet(changeCache, mint, CHANGE_TTL_MS);
  if (cached !== undefined) return cached;

  try {
    const choice = await topPoolFor(mint);
    if (!choice) return null;

    const cgConfig = resolveCoinGeckoConfig();
    const ohlcvUrl = buildOnchainUrl(
      cgConfig,
      `/onchain/networks/solana/pools/${choice.pool}/ohlcv/hour?aggregate=1&limit=6&token=${choice.side}`,
    );
    const ohlcvRes = await fetch(
      ohlcvUrl,
      {
        headers: cgConfig.headers,
        next: { revalidate: 300 },
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      },
    );
    if (!ohlcvRes.ok) {
      console.warn(`[prices] GeckoTerminal OHLCV ${ohlcvRes.status} for ${mint}`);
      return null;
    }
    const ohlcv = await ohlcvRes.json();
    const list = ohlcv.data?.attributes?.ohlcv_list;
    const pct = Array.isArray(list) ? change4hFromOhlcv(list) : null;
    // Only cache real results; a rate-limited null should retry next view.
    if (pct !== null) ttlSet(changeCache, mint, pct);
    return pct;
  } catch (e) {
    console.warn(`[prices] fetchChange4h failed for ${mint}:`, e);
    return null;
  }
}

/**
 * Parse a Birdeye price_volume/multi response into mint → 4h change (%).
 * Unknown/failed responses yield an empty map.
 */
export function parseBirdeyeChanges(json: unknown): Map<string, number | null> {
  const map = new Map<string, number | null>();
  if (typeof json !== 'object' || json === null) return map;
  const body = json as {
    success?: boolean;
    data?: Record<string, { priceChangePercent?: number | null } | null>;
  };
  if (!body.success || typeof body.data !== 'object' || body.data === null)
    return map;
  for (const [mint, info] of Object.entries(body.data)) {
    const pct = info?.priceChangePercent;
    map.set(mint, typeof pct === 'number' && Number.isFinite(pct) ? pct : null);
  }
  return map;
}

/**
 * 4h change for up to 50 mints in ONE request via Birdeye
 * (free Standard package, needs an API key). Empty map on failure.
 */
export async function fetchChanges4hBirdeye(
  mints: string[],
  apiKey: string,
): Promise<Map<string, number | null>> {
  if (mints.length === 0) return new Map();
  try {
    const res = await fetch(
      'https://public-api.birdeye.so/defi/price_volume/multi',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-KEY': apiKey,
          'x-chain': 'solana',
        },
        body: JSON.stringify({
          list_address: mints.slice(0, 50).join(','),
          type: '4h',
        }),
        next: { revalidate: 300 },
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      },
    );
    if (!res.ok) {
      console.warn(`[prices] Birdeye price_volume/multi ${res.status}`);
      return new Map();
    }
    return parseBirdeyeChanges(await res.json());
  } catch (e) {
    console.warn('[prices] fetchChanges4hBirdeye failed:', e);
    return new Map();
  }
}


