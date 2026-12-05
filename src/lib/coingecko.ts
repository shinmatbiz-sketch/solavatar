import { fetchUsdJpy } from './fx';

const PRO_BASE = 'https://pro-api.coingecko.com/api/v3';
const DEMO_BASE = 'https://api.coingecko.com/api/v3';
const GT_PUBLIC_BASE = 'https://api.geckoterminal.com/api/v2';
const DEFAULT_MAINNET_RPC = 'https://api.mainnet-beta.solana.com';

export const WRAPPED_SOL_MINT = 'So11111111111111111111111111111111111111112';

export const KNOWN_STABLECOIN_MINTS = new Set<string>([
  'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', // USDC
  'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB', // USDT
  '2b1kV6DkPAnxd5ixfnxCpjxmKwqjjaYmCZfHsFu24GXo', // PYUSD
  'USDSwr9ApdHk5bvJKMjzff41FfuX8bSxdKcR81vTwcA', // USDS
]);

export const COMPANION_PRESET_TOKENS = [
  { symbol: 'SOL', name: 'Solana', mint: WRAPPED_SOL_MINT },
  { symbol: 'JUP', name: 'Jupiter', mint: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN' },
  { symbol: 'BONK', name: 'Bonk', mint: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263' },
  { symbol: 'RAY', name: 'Raydium', mint: '4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R' },
  { symbol: 'WIF', name: 'dogwifhat', mint: 'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm' },
  { symbol: 'USDC', name: 'USD Coin', mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v' },
] as const;

export type DataSourceMode = 'pro' | 'demo' | 'public';
export type MarketMood = 'sunny' | 'calm' | 'stormy';
export type FiatCurrency = 'USD' | 'JPY' | 'EUR';

export interface CoinGeckoApiConfig {
  mode: DataSourceMode;
  baseUrl: string;
  headers: Record<string, string>;
}

export interface TrendingTokenItem {
  mint: string;
  symbol: string;
  name: string;
  priceUsd: number;
  change24hPct: number;
  tvlUsd: number;
  volume24hUsd: number;
  dex: string;
}

export interface MarketPulse {
  dataSource: DataSourceMode;
  solPriceUsd: number;
  solChange24hPct: number;
  mood: MarketMood;
  rates: Record<FiatCurrency, number>; // value of 1 USD in target currency
  trendingTokens: TrendingTokenItem[];
  updatedAt: string;
}

export interface SparklinePoint {
  timestamp: number;
  priceUsd: number;
}

export interface TokenOnchainSnapshot {
  dataSource: DataSourceMode;
  mint: string;
  symbol: string;
  name: string;
  imageUrl: string | null;
  priceUsd: number;
  fdvUsd: number | null;
  change24hPct: number;
  volume24hUsd: number;
  topPoolAddress: string | null;
  topPoolName: string | null;
  topDexName: string;
  poolTvlUsd: number;
  poolAgeDays: number | null;
  buys24h: number;
  sells24h: number;
  sparkline24h: SparklinePoint[];
}

export interface MintAuthorityInfo {
  mint: string;
  isKnownStablecoin: boolean;
  rpcReachable: boolean;
  decimals: number | null;
  supplyFormatted: string | null;
  mintAuthority: string | null;
  freezeAuthority: string | null;
  error?: string;
}

interface CacheEntry {
  expiresAt: number;
  data: unknown;
}

const cache = new Map<string, CacheEntry>();

export function resolveCoinGeckoConfig(
  env: Record<string, string | undefined> = process.env,
): CoinGeckoApiConfig {
  const apiKey = (env.COINGECKO_API_KEY || '').trim();
  const tier = (env.COINGECKO_API_TIER || 'pro').trim().toLowerCase();

  if (!apiKey || tier === 'public') {
    return {
      mode: 'public',
      baseUrl: GT_PUBLIC_BASE,
      headers: { Accept: 'application/json' },
    };
  }
  if (tier === 'demo') {
    return {
      mode: 'demo',
      baseUrl: DEMO_BASE,
      headers: { Accept: 'application/json', 'x-cg-demo-api-key': apiKey },
    };
  }
  return {
    mode: 'pro',
    baseUrl: PRO_BASE,
    headers: { Accept: 'application/json', 'x-cg-pro-api-key': apiKey },
  };
}

export function buildOnchainUrl(config: CoinGeckoApiConfig, onchainPath: string): string {
  const norm = onchainPath.startsWith('/') ? onchainPath : `/${onchainPath}`;
  if (config.mode === 'public') {
    return `${config.baseUrl}${norm.replace(/^\/onchain/, '')}`;
  }
  return `${config.baseUrl}${norm}`;
}

function toNum(val: unknown, fallback = 0): number {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const n = Number.parseFloat(val);
    if (Number.isFinite(n)) return n;
  }
  return fallback;
}

function stripNetworkPrefix(idStr: unknown): string {
  if (typeof idStr !== 'string') return '';
  const idx = idStr.indexOf('_');
  return idx >= 0 ? idStr.slice(idx + 1) : idStr;
}

async function fetchJsonCached<T>(
  url: string,
  headers: Record<string, string>,
  ttlSeconds = 90,
): Promise<T> {
  const now = Date.now();
  const hit = cache.get(url);
  if (hit && hit.expiresAt > now) {
    return hit.data as T;
  }

  const res = await fetch(url, {
    method: 'GET',
    headers,
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`CoinGecko API HTTP ${res.status}: ${text.slice(0, 160)}`);
  }
  const json = (await res.json()) as T;
  cache.set(url, { expiresAt: now + ttlSeconds * 1000, data: json });
  return json;
}

interface RawJsonApiItem {
  id?: string;
  type?: string;
  attributes?: Record<string, unknown>;
  relationships?: Record<string, { data?: { id?: string; type?: string } }>;
}

export function normalizeTrendingTokens(payload: unknown): TrendingTokenItem[] {
  const root = payload as { data?: RawJsonApiItem[]; included?: RawJsonApiItem[] };
  const incMap = new Map<string, RawJsonApiItem>();
  if (Array.isArray(root?.included)) {
    for (const inc of root.included) {
      if (inc.id) {
        incMap.set(inc.id, inc);
        if (inc.type) incMap.set(`${inc.type}:${inc.id}`, inc);
      }
    }
  }

  const seenMints = new Set<string>();
  const out: TrendingTokenItem[] = [];

  for (const pool of root?.data ?? []) {
    const attr = pool.attributes ?? {};
    const rel = pool.relationships ?? {};
    const baseId = rel.base_token?.data?.id ?? '';
    const dexId = rel.dex?.data?.id ?? '';
    const baseInc = incMap.get(`token:${baseId}`) || incMap.get(baseId);
    const dexInc = incMap.get(`dex:${dexId}`) || incMap.get(dexId);

    const mint = String(baseInc?.attributes?.address || stripNetworkPrefix(baseId));
    if (!mint || seenMints.has(mint)) continue;
    seenMints.add(mint);

    const nameRaw = String(attr.name || '');
    const symbolFallback = nameRaw.split('/')[0]?.trim().split(' ')[0] || 'TOKEN';
    const symbol = String(baseInc?.attributes?.symbol || symbolFallback);
    const name = String(baseInc?.attributes?.name || symbol);
    const volObj = (attr.volume_usd as Record<string, unknown>) ?? {};
    const pctObj = (attr.price_change_percentage as Record<string, unknown>) ?? {};

    out.push({
      mint,
      symbol,
      name,
      priceUsd: toNum(attr.base_token_price_usd),
      change24hPct: toNum(pctObj.h24),
      tvlUsd: toNum(attr.reserve_in_usd),
      volume24hUsd: toNum(volObj.h24),
      dex: String(dexInc?.attributes?.name || dexId || 'Solana DEX'),
    });

    if (out.length >= 8) break;
  }

  return out;
}

export async function getFiatRates(): Promise<Record<FiatCurrency, number>> {
  const config = resolveCoinGeckoConfig();
  if (config.mode !== 'public') {
    try {
      const url = `${config.baseUrl}/simple/price?ids=usd-coin&vs_currencies=usd,jpy,eur`;
      const res = await fetchJsonCached<{
        'usd-coin'?: { usd?: number; jpy?: number; eur?: number };
      }>(url, config.headers, 300);
      const u = res?.['usd-coin'];
      if (u && typeof u.jpy === 'number' && typeof u.eur === 'number') {
        return { USD: 1, JPY: u.jpy, EUR: u.eur };
      }
    } catch {
      // fall through
    }
  }

  try {
    const res = await fetch('https://api.frankfurter.app/latest?from=USD&to=JPY,EUR', {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(6_000),
    });
    if (res.ok) {
      const json = (await res.json()) as { rates?: { JPY?: number; EUR?: number } };
      if (typeof json?.rates?.JPY === 'number' && typeof json?.rates?.EUR === 'number') {
        return { USD: 1, JPY: json.rates.JPY, EUR: json.rates.EUR };
      }
    }
  } catch {
    // fallback below
  }

  const jpy = (await fetchUsdJpy()) ?? 150;
  return { USD: 1, JPY: jpy, EUR: 0.92 };
}

export async function getMarketPulse(): Promise<MarketPulse> {
  const config = resolveCoinGeckoConfig();

  let solPriceUsd = 0;
  let solChange24hPct = 0;
  let rates: Record<FiatCurrency, number> = { USD: 1, JPY: 150, EUR: 0.92 };

  if (config.mode !== 'public') {
    try {
      const url = `${config.baseUrl}/simple/price?ids=solana&vs_currencies=usd,jpy,eur&include_24hr_change=true`;
      const data = await fetchJsonCached<{
        solana?: {
          usd?: number;
          jpy?: number;
          eur?: number;
          usd_24h_change?: number;
        };
      }>(url, config.headers, 90);
      const s = data?.solana;
      if (s && typeof s.usd === 'number' && s.usd > 0) {
        solPriceUsd = s.usd;
        solChange24hPct = typeof s.usd_24h_change === 'number' ? s.usd_24h_change : 0;
        if (typeof s.jpy === 'number' && typeof s.eur === 'number') {
          rates = { USD: 1, JPY: s.jpy / s.usd, EUR: s.eur / s.usd };
        }
      }
    } catch {
      // fallback below
    }
  }

  const trendingUrl = buildOnchainUrl(
    config,
    '/onchain/networks/solana/trending_pools?include=base_token,quote_token,dex&page=1',
  );

  const [trendingPayload, fallbackRates] = await Promise.all([
    fetchJsonCached<unknown>(trendingUrl, config.headers, 90),
    solPriceUsd > 0 ? Promise.resolve(rates) : getFiatRates(),
  ]);
  rates = fallbackRates;

  if (solPriceUsd <= 0) {
    try {
      const solSnap = await getTokenOnchainSnapshot(WRAPPED_SOL_MINT);
      if (solSnap.priceUsd > 0) {
        solPriceUsd = solSnap.priceUsd;
        solChange24hPct = solSnap.change24hPct;
      }
    } catch {
      // leave 0 if unreachable
    }
  }

  let mood: MarketMood = 'calm';
  if (solChange24hPct >= 3) mood = 'sunny';
  else if (solChange24hPct <= -3) mood = 'stormy';

  return {
    dataSource: config.mode,
    solPriceUsd,
    solChange24hPct,
    mood,
    rates,
    trendingTokens: normalizeTrendingTokens(trendingPayload).slice(0, 6),
    updatedAt: new Date().toISOString(),
  };
}

const TRUSTED_QUOTES = new Set([
  'solana_EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
  'solana_Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
  'solana_So11111111111111111111111111111111111111112',
]);

export async function getTokenOnchainSnapshot(
  mint: string,
): Promise<TokenOnchainSnapshot> {
  const clean = mint.trim();
  const config = resolveCoinGeckoConfig();

  const tokenUrl = buildOnchainUrl(
    config,
    `/onchain/networks/solana/tokens/${encodeURIComponent(clean)}`,
  );
  const poolsUrl = buildOnchainUrl(
    config,
    `/onchain/networks/solana/tokens/${encodeURIComponent(clean)}/pools?include=base_token,quote_token,dex&page=1`,
  );

  const [tokenRes, poolsRes] = await Promise.all([
    fetchJsonCached<{ data?: RawJsonApiItem }>(tokenUrl, config.headers, 90),
    fetchJsonCached<{ data?: RawJsonApiItem[]; included?: RawJsonApiItem[] }>(
      poolsUrl,
      config.headers,
      90,
    ),
  ]);

  const tAttr = tokenRes?.data?.attributes ?? {};
  const symbol = String(tAttr.symbol || 'TOKEN');
  const name = String(tAttr.name || symbol);
  const imageUrl =
    typeof tAttr.image_url === 'string' && tAttr.image_url.startsWith('http')
      ? tAttr.image_url
      : null;
  let priceUsd = toNum(tAttr.price_usd);
  const fdvUsd = tAttr.fdv_usd != null ? toNum(tAttr.fdv_usd) : null;
  const volObjToken = (tAttr.volume_usd as Record<string, unknown>) ?? {};
  let volume24hUsd = toNum(volObjToken.h24);

  const incMap = new Map<string, RawJsonApiItem>();
  for (const inc of poolsRes?.included ?? []) {
    if (inc.id) {
      incMap.set(inc.id, inc);
      if (inc.type) incMap.set(`${inc.type}:${inc.id}`, inc);
    }
  }

  const targetTokenId = `solana_${clean}`;
  const rawPools = poolsRes?.data ?? [];
  const nowMs = Date.now();

  let bestPool: RawJsonApiItem | null = null;
  let bestScore = -1;
  let bestSide: 'base' | 'quote' = 'base';

  for (const p of rawPools) {
    const attr = p.attributes ?? {};
    const rel = p.relationships ?? {};
    const baseId = rel.base_token?.data?.id ?? '';
    const quoteId = rel.quote_token?.data?.id ?? '';
    const side: 'base' | 'quote' | null =
      baseId === targetTokenId ? 'base' : quoteId === targetTokenId ? 'quote' : null;
    if (!side) continue;

    const counterpart = side === 'base' ? quoteId : baseId;
    const tvl = toNum(attr.reserve_in_usd);
    const createdMs = Date.parse(String(attr.pool_created_at ?? ''));
    const ageDays = Number.isNaN(createdMs) ? 365 : (nowMs - createdMs) / 86_400_000;
    const score =
      (ageDays >= 3 ? 1e12 : 0) +
      (TRUSTED_QUOTES.has(counterpart) ? 1e10 : 0) +
      tvl;

    if (score > bestScore) {
      bestScore = score;
      bestPool = p;
      bestSide = side;
    }
  }

  let topPoolAddress: string | null = null;
  let topPoolName: string | null = null;
  let topDexName = 'Solana DEX';
  let poolTvlUsd = 0;
  let poolAgeDays: number | null = null;
  let buys24h = 0;
  let sells24h = 0;
  let change24hPct = 0;
  let sparkline24h: SparklinePoint[] = [];

  if (bestPool) {
    const pAttr = bestPool.attributes ?? {};
    const pRel = bestPool.relationships ?? {};
    const dexId = pRel.dex?.data?.id ?? '';
    const dexInc = incMap.get(`dex:${dexId}`) || incMap.get(dexId);

    topPoolAddress = String(pAttr.address || stripNetworkPrefix(bestPool.id || ''));
    topPoolName = String(pAttr.name || `${symbol} Pool`);
    topDexName = String(dexInc?.attributes?.name || dexId || 'Solana DEX');
    poolTvlUsd = toNum(pAttr.reserve_in_usd);

    if (priceUsd <= 0) {
      priceUsd =
        bestSide === 'base'
          ? toNum(pAttr.base_token_price_usd)
          : toNum(pAttr.quote_token_price_usd);
    }
    if (volume24hUsd <= 0) {
      const pVol = (pAttr.volume_usd as Record<string, unknown>) ?? {};
      volume24hUsd = toNum(pVol.h24);
    }

    const pctObj = (pAttr.price_change_percentage as Record<string, unknown>) ?? {};
    change24hPct = toNum(pctObj.h24);

    const createdMs = Date.parse(String(pAttr.pool_created_at ?? ''));
    if (!Number.isNaN(createdMs)) {
      poolAgeDays = Math.max(0, (nowMs - createdMs) / 86_400_000);
    }

    const txObj = (pAttr.transactions as Record<string, unknown>) ?? {};
    const h24Tx = (txObj.h24 as Record<string, unknown>) ?? {};
    buys24h = toNum(h24Tx.buys);
    sells24h = toNum(h24Tx.sells);

    if (topPoolAddress) {
      try {
        const ohlcvUrl = buildOnchainUrl(
          config,
          `/onchain/networks/solana/pools/${encodeURIComponent(topPoolAddress)}/ohlcv/hour?aggregate=1&limit=24&token=${bestSide}`,
        );
        const ohlcvRes = await fetchJsonCached<{
          data?: { attributes?: { ohlcv_list?: unknown[] } };
        }>(ohlcvUrl, config.headers, 120);
        const list = ohlcvRes?.data?.attributes?.ohlcv_list;
        if (Array.isArray(list)) {
          const pts = new Map<number, SparklinePoint>();
          for (const row of list) {
            if (!Array.isArray(row) || row.length < 5) continue;
            let ts = toNum(row[0]);
            if (ts > 1e12) ts = Math.floor(ts / 1000);
            const close = toNum(row[4]);
            if (ts > 0 && close > 0) {
              pts.set(ts, { timestamp: ts, priceUsd: close });
            }
          }
          sparkline24h = Array.from(pts.values()).sort(
            (a, b) => a.timestamp - b.timestamp,
          );
        }
      } catch {
        // Sparkline is optional if OHLCV rate-limits
      }
    }
  }

  return {
    dataSource: config.mode,
    mint: clean,
    symbol,
    name,
    imageUrl,
    priceUsd,
    fdvUsd,
    change24hPct,
    volume24hUsd,
    topPoolAddress,
    topPoolName,
    topDexName,
    poolTvlUsd,
    poolAgeDays,
    buys24h,
    sells24h,
    sparkline24h,
  };
}

function formatSupply(rawAmount: string, decimals: number): string {
  const num = Number(rawAmount) / 10 ** Math.max(0, decimals);
  if (!Number.isFinite(num)) return rawAmount;
  if (num >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(2)}B`;
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(2)}M`;
  return num.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export async function inspectSolanaMintAuthorities(
  mint: string,
): Promise<MintAuthorityInfo> {
  const clean = mint.trim();
  const isKnownStablecoin = KNOWN_STABLECOIN_MINTS.has(clean);
  const rpcUrl = (process.env.SOLANA_MAINNET_RPC_URL || DEFAULT_MAINNET_RPC).trim();

  try {
    const res = await fetch(rpcUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'getAccountInfo',
        params: [clean, { encoding: 'jsonParsed' }],
      }),
      signal: AbortSignal.timeout(6_000),
    });
    if (!res.ok) {
      throw new Error(`RPC HTTP ${res.status}`);
    }
    const json = (await res.json()) as {
      result?: {
        value?: {
          data?: {
            parsed?: {
              info?: {
                decimals?: number;
                mintAuthority?: string | null;
                freezeAuthority?: string | null;
                supply?: string;
              };
            };
          };
        } | null;
      };
      error?: { message?: string };
    };
    if (json.error) {
      throw new Error(json.error.message || 'Solana RPC error');
    }
    const info = json.result?.value?.data?.parsed?.info;
    if (!info) {
      return {
        mint: clean,
        isKnownStablecoin,
        rpcReachable: true,
        decimals: null,
        supplyFormatted: null,
        mintAuthority: null,
        freezeAuthority: null,
        error: 'Mint metadata unavailable on Mainnet RPC',
      };
    }

    const decimals = typeof info.decimals === 'number' ? info.decimals : null;
    const supplyFormatted =
      info.supply && decimals !== null ? formatSupply(info.supply, decimals) : null;

    return {
      mint: clean,
      isKnownStablecoin,
      rpcReachable: true,
      decimals,
      supplyFormatted,
      mintAuthority: info.mintAuthority ?? null,
      freezeAuthority: info.freezeAuthority ?? null,
    };
  } catch (err) {
    return {
      mint: clean,
      isKnownStablecoin,
      rpcReachable: false,
      decimals: null,
      supplyFormatted: null,
      mintAuthority: null,
      freezeAuthority: null,
      error: err instanceof Error ? err.message : 'Solana RPC unreachable',
    };
  }
}
