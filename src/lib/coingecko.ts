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

export const KNOWN_WRAPPED_ASSET_MINTS = new Set<string>([
  'cbbtcf3aa214zXHbiAZQwf4122FBYbraNdFqgw4iMij', // Coinbase Wrapped BTC (cbBTC)
  '3NZ9JMVBmGAqocybic2c7LQCJScmgsAZ6vQqTDzcqmJh', // Wrapped BTC (Wormhole)
  '7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs', // Wrapped Ether (Wormhole)
]);

export interface TokenizedStockMeta {
  symbol: string;
  underlyingTicker: string;
  name: string;
  issuer: string;
  coingeckoId: string;
}

export const KNOWN_TOKENIZED_STOCK_MINTS: Record<string, TokenizedStockMeta> = {
  Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh: {
    symbol: 'NVDAx',
    underlyingTicker: 'NVDA',
    name: 'NVIDIA xStock',
    issuer: 'Backed xStocks (Token-2022)',
    coingeckoId: 'nvidia-xstock',
  },
  XsDoVfqeBukxuZHWhdvWHBhgEHjGNst4MLodqsJHzoB: {
    symbol: 'TSLAx',
    underlyingTicker: 'TSLA',
    name: 'Tesla xStock',
    issuer: 'Backed xStocks (Token-2022)',
    coingeckoId: 'tesla-xstock',
  },
  XsbEhLAtcf6HdfpFZ5xEMdqW8nfAvcsP5bdudRLJzJp: {
    symbol: 'AAPLx',
    underlyingTicker: 'AAPL',
    name: 'Apple xStock',
    issuer: 'Backed xStocks (Token-2022)',
    coingeckoId: 'apple-xstock',
  },
};

export const COMPANION_PRESET_TOKENS = [
  { symbol: 'SOL', name: 'Solana', mint: WRAPPED_SOL_MINT },
  { symbol: 'BTC', name: 'Bitcoin (cbBTC)', mint: 'cbbtcf3aa214zXHbiAZQwf4122FBYbraNdFqgw4iMij' },
  { symbol: 'ETH', name: 'Ethereum (WETH)', mint: '7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs' },
  { symbol: 'JUP', name: 'Jupiter', mint: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN' },
  { symbol: 'BONK', name: 'Bonk', mint: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263' },
  { symbol: 'RAY', name: 'Raydium', mint: '4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R' },
  { symbol: 'WIF', name: 'dogwifhat', mint: 'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm' },
  { symbol: 'USDC', name: 'USD Coin', mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v' },
  { symbol: 'NVDAx', name: 'NVIDIA xStock', mint: 'Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh' },
  { symbol: 'TSLAx', name: 'Tesla xStock', mint: 'XsDoVfqeBukxuZHWhdvWHBhgEHjGNst4MLodqsJHzoB' },
] as const;

export type DataSourceMode = 'pro' | 'demo' | 'public';
export type MarketMood = 'sunny' | 'calm' | 'stormy';

export const SUPPORTED_FIAT_CURRENCIES = [
  'USD',
  'JPY',
  'EUR',
  'GBP',
  'CAD',
  'AUD',
  'MYR',
  'NGN',
  'PHP',
] as const;

export type FiatCurrency = (typeof SUPPORTED_FIAT_CURRENCIES)[number];

export const DEFAULT_FIAT_RATES: Record<FiatCurrency, number> = {
  USD: 1,
  JPY: 150,
  EUR: 0.92,
  GBP: 0.79,
  CAD: 1.38,
  AUD: 1.53,
  MYR: 4.45,
  NGN: 1550,
  PHP: 58.0,
};

export const FIAT_CURRENCY_META: Record<
  FiatCurrency,
  { symbol: string; defaultSpend: string; highUnit?: boolean }
> = {
  USD: { symbol: '$', defaultSpend: '100' },
  JPY: { symbol: '¥', defaultSpend: '10000', highUnit: true },
  EUR: { symbol: '€', defaultSpend: '100' },
  GBP: { symbol: '£', defaultSpend: '100' },
  CAD: { symbol: 'C$', defaultSpend: '100' },
  AUD: { symbol: 'A$', defaultSpend: '100' },
  MYR: { symbol: 'RM', defaultSpend: '500' },
  NGN: { symbol: '₦', defaultSpend: '100000', highUnit: true },
  PHP: { symbol: '₱', defaultSpend: '5000', highUnit: true },
};

const EUROZONE_LANG_PREFIXES = new Set([
  'de',
  'fr',
  'es',
  'it',
  'nl',
  'pt',
  'fi',
  'el',
  'sk',
  'sl',
  'et',
  'lv',
  'lt',
  'ga',
]);

/** Detect default fiat display currency from a browser navigator language tag. */
export function detectPreferredFiatCurrency(lang?: string | null): FiatCurrency {
  const clean = (lang || '').trim().toLowerCase();
  if (!clean) return 'USD';
  if (clean.startsWith('ja')) return 'JPY';
  if (clean === 'en-gb' || clean.startsWith('en-gb-')) return 'GBP';
  if (clean === 'en-ca' || clean === 'fr-ca') return 'CAD';
  if (clean === 'en-au') return 'AUD';
  if (clean.startsWith('ms') || clean === 'en-my') return 'MYR';
  if (clean === 'en-ng') return 'NGN';
  if (clean.startsWith('fil') || clean.startsWith('tl') || clean === 'en-ph') {
    return 'PHP';
  }
  const primary = clean.split(/[-_]/)[0];
  if (EUROZONE_LANG_PREFIXES.has(primary)) return 'EUR';
  return 'USD';
}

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

export interface SimpleTokenPrice {
  mint: string;
  priceUsd: number;
  change24hPct: number | null;
  volume24hUsd: number | null;
}

export function formatFriendlyApiError(raw: string, locale: 'ja' | 'en' = 'ja'): string {
  const lower = raw.toLowerCase();
  if (lower.includes('429') || lower.includes('rate limit')) {
    return locale === 'en'
      ? 'CoinGecko / GeckoTerminal API is temporarily busy (rate limit). Please wait a few seconds and try again.'
      : 'データ取得が混み合っています（APIの回数制限）。数秒待ってから「やり直す」を押してください。';
  }
  if (lower.includes('timeout') || lower.includes('abort')) {
    return locale === 'en'
      ? 'Data request timed out. Please try again in a moment.'
      : 'データの読み込みに時間がかかりすぎました。もう一度お試しください。';
  }
  if (lower.includes('404') || lower.includes('not found')) {
    return locale === 'en'
      ? 'Token was not found on Solana DEX pools. Check the mint address.'
      : 'このアドレスのトークンが Solana DEX で見つかりませんでした。アドレスを確認してください。';
  }
  if (lower.includes('http 5') || lower.includes('502') || lower.includes('503')) {
    return locale === 'en'
      ? 'Market data server is temporarily unavailable. Please retry shortly.'
      : '相場データサーバーが一時的に応答できません。少し待ってから再度お試しください。';
  }
  return locale === 'en'
    ? 'Could not load live market data. Please try again.'
    : 'リアルタイム相場データの取得に失敗しました。もう一度お試しください。';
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
  isKnownWrappedAsset?: boolean;
  isKnownTokenizedStock?: boolean;
  rpcReachable: boolean;
  decimals: number | null;
  supplyFormatted: string | null;
  rawSupply?: string | null;
  mintAuthority: string | null;
  freezeAuthority: string | null;
  error?: string;
}

interface CacheEntry {
  expiresAt: number;
  data: unknown;
}

const cache = new Map<string, CacheEntry>();
const inFlight = new Map<string, Promise<unknown>>();

function delayMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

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
  ttlSeconds = 180,
): Promise<T> {
  const now = Date.now();
  const hit = cache.get(url);
  if (hit && hit.expiresAt > now) {
    return hit.data as T;
  }

  const pending = inFlight.get(url);
  if (pending) {
    return pending as Promise<T>;
  }

  const reqPromise = (async () => {
    let lastStatus = 0;
    let lastText = '';

    for (let attempt = 0; attempt < 2; attempt++) {
      const res = await fetch(url, {
        method: 'GET',
        headers,
        signal: AbortSignal.timeout(10_000),
      });
      if (res.ok) {
        const json = (await res.json()) as T;
        cache.set(url, { expiresAt: Date.now() + ttlSeconds * 1000, data: json });
        return json;
      }
      lastStatus = res.status;
      lastText = await res.text().catch(() => '');
      if (res.status !== 429 || attempt === 1) {
        break;
      }
      await delayMs(800);
    }

    if (hit) {
      return hit.data as T;
    }
    throw new Error(`CoinGecko API HTTP ${lastStatus}: ${lastText.slice(0, 160)}`);
  })().finally(() => {
    inFlight.delete(url);
  });

  inFlight.set(url, reqPromise);
  return reqPromise;
}

const RETRYABLE_QUOTA_OR_SERVER_RE = /HTTP (402|403|429|5\d{2})\b/;

async function fetchOnchainJsonWithFallback<T>(
  config: CoinGeckoApiConfig,
  onchainPath: string,
  ttlSeconds = 120,
): Promise<{ data: T; mode: DataSourceMode }> {
  const primaryUrl = buildOnchainUrl(config, onchainPath);
  try {
    const data = await fetchJsonCached<T>(primaryUrl, config.headers, ttlSeconds);
    return { data, mode: config.mode };
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (config.mode !== 'public' && RETRYABLE_QUOTA_OR_SERVER_RE.test(msg)) {
      const gtUrl = buildOnchainUrl(
        { mode: 'public', baseUrl: GT_PUBLIC_BASE, headers: { Accept: 'application/json' } },
        onchainPath,
      );
      const data = await fetchJsonCached<T>(
        gtUrl,
        { Accept: 'application/json' },
        ttlSeconds,
      );
      return { data, mode: 'public' };
    }
    throw err;
  }
}

interface RawJsonApiItem {
  id?: string;
  type?: string;
  attributes?: Record<string, unknown>;
  relationships?: Record<string, { data?: { id?: string; type?: string } }>;
}

const SUBSTRING_NSFW_RE =
  /p[e*]nis|porn|f[u*]ck|sh[i*]t|p[u*]ssy|c[u*]nt|slut|whore|nigg|faggot|hentai|nsfw|hitler|nazi/;
const WORD_NSFW_RE = /\b(cum|ass|dick|cock|rape)\b/;

function decodeLeetText(input: string): string {
  return input
    .toLowerCase()
    .replace(/=/g, 'e')
    .replace(/3/g, 'e')
    .replace(/0/g, 'o')
    .replace(/[1!|]/g, 'i')
    .replace(/[4@]/g, 'a')
    .replace(/[$5]/g, 's')
    .replace(/7/g, 't');
}

/**
 * Filter explicit NSFW/profane/slur meme labels out of trending UI pills
 * while preserving normal crypto symbols/names (SOL, JUP, BONK, PEPE, etc.).
 */
export function isFamilySafeTokenLabel(symbol: string, name: string): boolean {
  for (const raw of [symbol, name]) {
    const decoded = decodeLeetText(raw);
    const collapsed = decoded.replace(/[^a-z*]/g, '');
    if (SUBSTRING_NSFW_RE.test(collapsed)) return false;

    const words = decoded.replace(/[^a-z*]+/g, ' ').trim();
    if (words && WORD_NSFW_RE.test(words)) return false;
  }
  return true;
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
    if (!isFamilySafeTokenLabel(symbol, name)) continue;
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

const FIAT_VS_CURRENCIES_PARAM = 'usd,jpy,eur,gbp,cad,aud,myr,ngn,php';

function buildFiatMapFromCoinGeckoObj(
  obj: Record<string, unknown> | undefined,
): Record<FiatCurrency, number> | null {
  if (!obj || typeof obj.jpy !== 'number') return null;
  const out: Record<FiatCurrency, number> = { ...DEFAULT_FIAT_RATES, USD: 1 };
  for (const cur of SUPPORTED_FIAT_CURRENCIES) {
    if (cur === 'USD') continue;
    const raw = obj[cur.toLowerCase()];
    if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) {
      out[cur] = raw;
    }
  }
  return out;
}

export async function getFiatRates(): Promise<Record<FiatCurrency, number>> {
  const config = resolveCoinGeckoConfig();
  if (config.mode !== 'public') {
    try {
      const url = `${config.baseUrl}/simple/price?ids=usd-coin&vs_currencies=${FIAT_VS_CURRENCIES_PARAM}`;
      const res = await fetchJsonCached<{
        'usd-coin'?: Record<string, unknown>;
      }>(url, config.headers, 300);
      const parsed = buildFiatMapFromCoinGeckoObj(res?.['usd-coin']);
      if (parsed) return parsed;
    } catch {
      // fall through
    }
  }

  try {
    const res = await fetch(
      'https://api.frankfurter.app/latest?from=USD&to=JPY,EUR,GBP,CAD,AUD,MYR,PHP',
      {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(6_000),
      },
    );
    if (res.ok) {
      const json = (await res.json()) as { rates?: Record<string, unknown> };
      const r = json?.rates;
      if (r && typeof r.JPY === 'number') {
        const merged: Record<FiatCurrency, number> = { ...DEFAULT_FIAT_RATES, USD: 1 };
        for (const cur of SUPPORTED_FIAT_CURRENCIES) {
          if (cur === 'USD') continue;
          const v = r[cur];
          if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
            merged[cur] = v;
          }
        }
        return merged;
      }
    }
  } catch {
    // fallback below
  }

  const jpy = (await fetchUsdJpy()) ?? DEFAULT_FIAT_RATES.JPY;
  return { ...DEFAULT_FIAT_RATES, JPY: jpy };
}

export async function getMarketPulse(): Promise<MarketPulse> {
  const config = resolveCoinGeckoConfig();

  let solPriceUsd = 0;
  let solChange24hPct = 0;
  let rates: Record<FiatCurrency, number> = { ...DEFAULT_FIAT_RATES };

  if (config.mode !== 'public') {
    try {
      const url = `${config.baseUrl}/simple/price?ids=solana&vs_currencies=${FIAT_VS_CURRENCIES_PARAM}&include_24hr_change=true`;
      const data = await fetchJsonCached<{
        solana?: Record<string, unknown>;
      }>(url, config.headers, 180);
      const s = data?.solana;
      const usdVal = typeof s?.usd === 'number' ? s.usd : 0;
      if (s && usdVal > 0) {
        solPriceUsd = usdVal;
        solChange24hPct =
          typeof s.usd_24h_change === 'number' ? s.usd_24h_change : 0;
        const derived: Record<FiatCurrency, number> = {
          ...DEFAULT_FIAT_RATES,
          USD: 1,
        };
        for (const cur of SUPPORTED_FIAT_CURRENCIES) {
          if (cur === 'USD') continue;
          const v = s[cur.toLowerCase()];
          if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
            derived[cur] = v / usdVal;
          }
        }
        rates = derived;
      }
    } catch {
      // fallback below
    }
  }

  const [trendingOut, fallbackRates] = await Promise.all([
    fetchOnchainJsonWithFallback<unknown>(
      config,
      '/onchain/networks/solana/trending_pools?include=base_token,quote_token,dex&page=1',
      180,
    ),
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
    dataSource: trendingOut.mode,
    solPriceUsd,
    solChange24hPct,
    mood,
    rates,
    trendingTokens: normalizeTrendingTokens(trendingOut.data).slice(0, 6),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Batch-fetch realtime USD price, 24h change (%), and 24h volume for up to 30
 * Solana token mints in a single CoinGecko Onchain / GeckoTerminal request.
 */
export async function getSimpleTokenPrices(
  mints: string[],
): Promise<Map<string, SimpleTokenPrice>> {
  const unique = Array.from(
    new Set(mints.map((m) => m.trim()).filter((m) => m.length >= 32)),
  ).slice(0, 30);
  const out = new Map<string, SimpleTokenPrice>();
  if (unique.length === 0) return out;

  const config = resolveCoinGeckoConfig();
  const path = `/onchain/simple/networks/solana/token_price/${encodeURIComponent(
    unique.join(','),
  )}?include_24hr_price_change=true&include_24hr_vol=true`;
  const url = buildOnchainUrl(config, path);

  try {
    const res = await fetchJsonCached<{
      data?: {
        attributes?: {
          token_prices?: Record<string, string | number | null>;
          h24_price_change_percentage?: Record<string, string | number | null>;
          h24_volume_usd?: Record<string, string | number | null>;
        };
      };
    }>(url, config.headers, 120);

    const attr = res?.data?.attributes;
    const prices = attr?.token_prices ?? {};
    const changes = attr?.h24_price_change_percentage ?? {};
    const vols = attr?.h24_volume_usd ?? {};

    // Response keys may be lowercased or exact-cased depending on upstream tier
    const keyMap = new Map<string, string>();
    for (const k of Object.keys(prices)) {
      keyMap.set(k.toLowerCase(), k);
    }

    for (const mint of unique) {
      const actualKey = keyMap.get(mint.toLowerCase()) ?? mint;
      const rawPrice = prices[actualKey];
      const priceUsd = toNum(rawPrice, -1);
      if (priceUsd <= 0) continue;

      const rawChange = changes[actualKey];
      const change24hPct =
        rawChange !== undefined && rawChange !== null
          ? toNum(rawChange, Number.NaN)
          : Number.NaN;
      const rawVol = vols[actualKey];
      const volume24hUsd =
        rawVol !== undefined && rawVol !== null
          ? toNum(rawVol, Number.NaN)
          : Number.NaN;

      out.set(mint, {
        mint,
        priceUsd,
        change24hPct: Number.isFinite(change24hPct) ? change24hPct : null,
        volume24hUsd: Number.isFinite(volume24hUsd) ? volume24hUsd : null,
      });
    }
  } catch {
    // Graceful degradation: caller falls back to existing values
  }

  return out;
}

export async function getMarketPulseSafe(): Promise<MarketPulse | null> {
  try {
    return await getMarketPulse();
  } catch {
    return null;
  }
}

const SOLANA_BASE58_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

export interface TokenSearchCandidate {
  mint: string;
  symbol: string;
  name: string;
  tvlUsd: number;
  volume24hUsd: number;
  exactSymbolMatch: boolean;
}

export interface MintResolutionResult {
  mint: string | null;
  matchedBy: 'preset' | 'url' | 'address' | 'search' | null;
  query: string;
  candidates: TokenSearchCandidate[];
}

const TRUSTED_QUOTE_SYMBOLS = new Set(['SOL', 'WSOL', 'USDC', 'USDT']);

/**
 * Rank Solana DEX pool search results to prioritize exact symbol matches and
 * deepest liquidity while surfacing potential lookalike/impersonation tokens.
 */
export function rankSearchPoolCandidates(
  query: string,
  pools: RawJsonApiItem[],
  included: RawJsonApiItem[] = [],
): TokenSearchCandidate[] {
  const qUpper = query.trim().toUpperCase();
  if (!qUpper) return [];

  const incMap = new Map<string, RawJsonApiItem>();
  for (const inc of included) {
    if (inc.id) {
      incMap.set(inc.id, inc);
      if (inc.type) incMap.set(`${inc.type}:${inc.id}`, inc);
    }
  }

  const allowTrustedQuotes = TRUSTED_QUOTE_SYMBOLS.has(qUpper);
  const byMint = new Map<string, TokenSearchCandidate>();
  const fallbackBaseByMint = new Map<string, TokenSearchCandidate>();

  for (const pool of pools) {
    const attr = pool.attributes ?? {};
    const rel = pool.relationships ?? {};
    const tvlUsd = toNum(attr.reserve_in_usd);
    const volObj = (attr.volume_usd as Record<string, unknown>) ?? {};
    const volume24hUsd = toNum(volObj.h24);
    const poolName = String(attr.name || '');
    const poolBaseSym = poolName.split('/')[0]?.trim() || '';

    const sides: Array<{ id: string; isBase: boolean }> = [
      { id: rel.base_token?.data?.id ?? '', isBase: true },
      { id: rel.quote_token?.data?.id ?? '', isBase: false },
    ];

    for (const side of sides) {
      if (!side.id) continue;
      if (!allowTrustedQuotes && TRUSTED_QUOTES.has(side.id)) continue;

      const mint = stripNetworkPrefix(side.id);
      if (!SOLANA_BASE58_RE.test(mint)) continue;

      const inc = incMap.get(`token:${side.id}`) || incMap.get(side.id);
      const incAttr = inc?.attributes ?? {};
      const symbol = String(
        incAttr.symbol || (side.isBase ? poolBaseSym : '') || 'TOKEN',
      ).trim();
      const name = String(incAttr.name || symbol).trim();

      const symUpper = symbol.toUpperCase();
      const nameUpper = name.toUpperCase();
      const exactSymbolMatch = symUpper === qUpper;
      const looseMatch =
        exactSymbolMatch || symUpper.includes(qUpper) || nameUpper.includes(qUpper);

      const upsert = (target: Map<string, TokenSearchCandidate>) => {
        const existing = target.get(mint);
        if (!existing) {
          target.set(mint, {
            mint,
            symbol,
            name,
            tvlUsd,
            volume24hUsd,
            exactSymbolMatch,
          });
        } else {
          existing.tvlUsd = Math.max(existing.tvlUsd, tvlUsd);
          existing.volume24hUsd = Math.max(existing.volume24hUsd, volume24hUsd);
          existing.exactSymbolMatch =
            existing.exactSymbolMatch || exactSymbolMatch;
        }
      };

      if (looseMatch) {
        upsert(byMint);
      } else if (side.isBase) {
        upsert(fallbackBaseByMint);
      }
    }
  }

  const chosen = byMint.size > 0 ? byMint : fallbackBaseByMint;
  return Array.from(chosen.values())
    .sort((a, b) => {
      if (a.exactSymbolMatch !== b.exactSymbolMatch) {
        return a.exactSymbolMatch ? -1 : 1;
      }
      if (b.tvlUsd !== a.tvlUsd) return b.tvlUsd - a.tvlUsd;
      return b.volume24hUsd - a.volume24hUsd;
    })
    .slice(0, 5);
}

/**
 * Resolve flexible user input (mint address, GeckoTerminal/Solscan URL,
 * pool address, or token symbol/name like "JUP" or "BONK") into a valid
 * Solana token mint address plus ranked lookalike candidates when searched.
 */
export async function resolveSolanaMintWithCandidates(
  rawInput: string,
): Promise<MintResolutionResult> {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { mint: null, matchedBy: null, query: '', candidates: [] };
  }

  // 1. Direct preset symbol / name match (case-insensitive)
  const upper = trimmed.toUpperCase();
  const preset = COMPANION_PRESET_TOKENS.find(
    (t) =>
      t.symbol.toUpperCase() === upper || t.name.toUpperCase() === upper,
  );
  if (preset) {
    return { mint: preset.mint, matchedBy: 'preset', query: trimmed, candidates: [] };
  }
  if (upper === 'USDT') {
    return {
      mint: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
      matchedBy: 'preset',
      query: trimmed,
      candidates: [],
    };
  }
  if (upper === 'BTC' || upper === 'BITCOIN' || upper === 'CBBTC') {
    return {
      mint: 'cbbtcf3aa214zXHbiAZQwf4122FBYbraNdFqgw4iMij',
      matchedBy: 'preset',
      query: trimmed,
      candidates: [],
    };
  }
  if (upper === 'WBTC') {
    return {
      mint: '3NZ9JMVBmGAqocybic2c7LQCJScmgsAZ6vQqTDzcqmJh',
      matchedBy: 'preset',
      query: trimmed,
      candidates: [],
    };
  }
  if (upper === 'ETH' || upper === 'ETHEREUM' || upper === 'WETH') {
    return {
      mint: '7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs',
      matchedBy: 'preset',
      query: trimmed,
      candidates: [],
    };
  }
  if (upper === 'NVDAX' || upper === 'NVDA' || upper === 'NVIDIA') {
    return {
      mint: 'Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh',
      matchedBy: 'preset',
      query: trimmed,
      candidates: [],
    };
  }
  if (upper === 'TSLAX' || upper === 'TSLA' || upper === 'TESLA') {
    return {
      mint: 'XsDoVfqeBukxuZHWhdvWHBhgEHjGNst4MLodqsJHzoB',
      matchedBy: 'preset',
      query: trimmed,
      candidates: [],
    };
  }
  if (upper === 'AAPLX' || upper === 'AAPL' || upper === 'APPLE') {
    return {
      mint: 'XsbEhLAtcf6HdfpFZ5xEMdqW8nfAvcsP5bdudRLJzJp',
      matchedBy: 'preset',
      query: trimmed,
      candidates: [],
    };
  }

  // 2. Extract address from GeckoTerminal / Solscan / Birdeye URLs
  const tokenUrlMatch = trimmed.match(/\/tokens?\/([1-9A-HJ-NP-Za-km-z]{32,44})/i);
  if (tokenUrlMatch) {
    return {
      mint: tokenUrlMatch[1],
      matchedBy: 'url',
      query: trimmed,
      candidates: [],
    };
  }

  const poolUrlMatch = trimmed.match(/\/pools?\/([1-9A-HJ-NP-Za-km-z]{32,44})/i);
  const config = resolveCoinGeckoConfig();

  if (poolUrlMatch) {
    try {
      const poolAddr = poolUrlMatch[1];
      const { data: poolRes } = await fetchOnchainJsonWithFallback<{
        data?: RawJsonApiItem;
      }>(
        config,
        `/onchain/networks/solana/pools/${encodeURIComponent(poolAddr)}`,
        180,
      );
      const baseId = poolRes?.data?.relationships?.base_token?.data?.id ?? '';
      const mint = stripNetworkPrefix(baseId);
      if (SOLANA_BASE58_RE.test(mint)) {
        return { mint, matchedBy: 'url', query: trimmed, candidates: [] };
      }
    } catch {
      // fall through
    }
  }

  // 3. Direct Base58 address — return as-is (mint address)
  if (SOLANA_BASE58_RE.test(trimmed)) {
    return { mint: trimmed, matchedBy: 'address', query: trimmed, candidates: [] };
  }

  // 4. Symbol / name search on Solana DEX pools via CoinGecko Onchain / GeckoTerminal
  try {
    const { data: searchRes } = await fetchOnchainJsonWithFallback<{
      data?: RawJsonApiItem[];
      included?: RawJsonApiItem[];
    }>(
      config,
      `/onchain/search/pools?query=${encodeURIComponent(trimmed)}&network=solana&include=base_token,quote_token&page=1`,
      120,
    );
    const candidates = rankSearchPoolCandidates(
      trimmed,
      searchRes?.data ?? [],
      searchRes?.included ?? [],
    );
    return {
      mint: candidates[0]?.mint ?? null,
      matchedBy: 'search',
      query: trimmed,
      candidates,
    };
  } catch {
    // fall through
  }

  return { mint: null, matchedBy: null, query: trimmed, candidates: [] };
}

export async function resolveSolanaMintInput(
  rawInput: string,
): Promise<string | null> {
  const res = await resolveSolanaMintWithCandidates(rawInput);
  return res.mint;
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

  const [tokenOut, poolsOut] = await Promise.all([
    fetchOnchainJsonWithFallback<{ data?: RawJsonApiItem }>(
      config,
      `/onchain/networks/solana/tokens/${encodeURIComponent(clean)}`,
      120,
    ),
    fetchOnchainJsonWithFallback<{
      data?: RawJsonApiItem[];
      included?: RawJsonApiItem[];
    }>(
      config,
      `/onchain/networks/solana/tokens/${encodeURIComponent(clean)}/pools?include=base_token,quote_token,dex&page=1`,
      120,
    ),
  ]);

  const tokenRes = tokenOut.data;
  const poolsRes = poolsOut.data;
  const effectiveSource: DataSourceMode =
    tokenOut.mode === 'public' || poolsOut.mode === 'public'
      ? 'public'
      : config.mode;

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
        const { data: ohlcvRes } = await fetchOnchainJsonWithFallback<{
          data?: { attributes?: { ohlcv_list?: unknown[] } };
        }>(
          config,
          `/onchain/networks/solana/pools/${encodeURIComponent(topPoolAddress)}/ohlcv/hour?aggregate=1&limit=24&token=${bestSide}`,
          120,
        );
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
    dataSource: effectiveSource,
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

/** Fetch reference USD price from CoinGecko /simple/price for RWA spread comparison. */
export async function getCoinGeckoReferencePriceUsd(
  coingeckoId: string,
): Promise<number | null> {
  const cleanId = coingeckoId.trim();
  if (!cleanId) return null;
  const config = resolveCoinGeckoConfig();
  if (config.mode === 'public') return null;

  try {
    const url = `${config.baseUrl}/simple/price?ids=${encodeURIComponent(cleanId)}&vs_currencies=usd`;
    const res = await fetchJsonCached<Record<string, { usd?: number }>>(
      url,
      config.headers,
      120,
    );
    const val = res?.[cleanId]?.usd;
    return typeof val === 'number' && Number.isFinite(val) && val > 0 ? val : null;
  } catch {
    return null;
  }
}

export async function inspectSolanaMintAuthorities(
  mint: string,
): Promise<MintAuthorityInfo> {
  const clean = mint.trim();
  const isKnownStablecoin = KNOWN_STABLECOIN_MINTS.has(clean);
  const isKnownWrappedAsset = KNOWN_WRAPPED_ASSET_MINTS.has(clean);
  const isKnownTokenizedStock = Object.prototype.hasOwnProperty.call(
    KNOWN_TOKENIZED_STOCK_MINTS,
    clean,
  );
  const rpcUrl = (
    process.env.SOLANA_MAINNET_RPC_URL ||
    process.env.SOLANA_RPC_URL ||
    DEFAULT_MAINNET_RPC
  ).trim();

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
        isKnownWrappedAsset,
        isKnownTokenizedStock,
        rpcReachable: true,
        decimals: null,
        supplyFormatted: null,
        rawSupply: null,
        mintAuthority: null,
        freezeAuthority: null,
        error: 'Mint metadata unavailable on Mainnet RPC',
      };
    }

    const decimals = typeof info.decimals === 'number' ? info.decimals : null;
    const rawSupply = typeof info.supply === 'string' ? info.supply : null;
    const supplyFormatted =
      rawSupply && decimals !== null ? formatSupply(rawSupply, decimals) : null;

    return {
      mint: clean,
      isKnownStablecoin,
      isKnownWrappedAsset,
      isKnownTokenizedStock,
      rpcReachable: true,
      decimals,
      supplyFormatted,
      rawSupply,
      mintAuthority: info.mintAuthority ?? null,
      freezeAuthority: info.freezeAuthority ?? null,
    };
  } catch (err) {
    return {
      mint: clean,
      isKnownStablecoin,
      isKnownWrappedAsset,
      isKnownTokenizedStock,
      rpcReachable: false,
      decimals: null,
      supplyFormatted: null,
      rawSupply: null,
      mintAuthority: null,
      freezeAuthority: null,
      error: err instanceof Error ? err.message : 'Solana RPC unreachable',
    };
  }
}

export interface WalletBalanceItem {
  mint: string;
  symbol: string;
  name: string;
  amount: number;
  priceUsd: number | null;
  valueUsd: number | null;
  change24hPct: number | null;
  poolTvlUsd: number | null;
  logo: string | null;
}

export interface WalletPnlSummary {
  totalRealizedPnlUsd: number;
  totalUnrealizedPnlUsd: number;
  totalTokens: number;
}

export interface CoinGeckoWalletPortfolio {
  holdings: WalletBalanceItem[];
  totalValueUsd: number;
  pnl: WalletPnlSummary | null;
  dataSource: DataSourceMode;
}

function toOptionalNum(val: unknown): number | null {
  if (val === null || val === undefined || val === '') return null;
  if (typeof val === 'number') return Number.isFinite(val) ? val : null;
  if (typeof val === 'string') {
    const n = Number.parseFloat(val);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

export function normalizeCoinGeckoWalletBalances(
  payload: unknown,
): WalletBalanceItem[] {
  const root = payload as {
    data?: {
      attributes?: {
        balances?: Array<Record<string, unknown>>;
      };
    };
  };
  const rawList = root?.data?.attributes?.balances;
  if (!Array.isArray(rawList)) return [];

  const items: WalletBalanceItem[] = [];
  for (const row of rawList) {
    const rawAddr = String(row.address ?? '').trim();
    const tokenType = String(row.token_type ?? '').trim().toLowerCase();
    const isNative =
      tokenType === 'native' ||
      rawAddr === '11111111111111111111111111111111';
    const mint = isNative ? 'native' : rawAddr;
    if (!mint) continue;

    const amount = toNum(row.balance, 0);
    if (amount <= 0) continue;

    const symbol = String(row.symbol || (isNative ? 'SOL' : '?'));
    const name = String(row.name || symbol);
    const logo =
      typeof row.image_url === 'string' && row.image_url.startsWith('http')
        ? row.image_url
        : typeof row.logo_url === 'string' && row.logo_url.startsWith('http')
          ? row.logo_url
          : null;

    items.push({
      mint,
      symbol,
      name,
      amount,
      priceUsd: toOptionalNum(row.price_usd),
      valueUsd: toOptionalNum(row.value_usd),
      change24hPct: toOptionalNum(row.h24_price_change_percentage),
      poolTvlUsd: toOptionalNum(row.total_reserve_in_usd),
      logo,
    });
  }

  return items.sort((a, b) => (b.valueUsd ?? -1) - (a.valueUsd ?? -1));
}

export function normalizeCoinGeckoWalletPnl(
  payload: unknown,
): WalletPnlSummary | null {
  const attr = (
    payload as {
      data?: {
        attributes?: Record<string, unknown>;
      };
    }
  )?.data?.attributes;
  if (!attr) return null;

  const realized = toNum(attr.total_realized_pnl_usd, Number.NaN);
  const unrealized = toNum(attr.total_unrealized_pnl_usd, Number.NaN);
  const totalTokens = toNum(attr.total_tokens, 0);
  if (!Number.isFinite(realized) && !Number.isFinite(unrealized)) {
    return null;
  }

  return {
    totalRealizedPnlUsd: Number.isFinite(realized) ? realized : 0,
    totalUnrealizedPnlUsd: Number.isFinite(unrealized) ? unrealized : 0,
    totalTokens: Math.max(0, Math.round(totalTokens)),
  };
}

/**
 * Fetch live Solana wallet balances and realized/unrealized PnL from
 * CoinGecko Analyst/Pro Wallet API endpoints. Returns null when not on Pro
 * tier or if the upstream wallet endpoints fail so callers can fall back.
 */
export async function getWalletBalancesAndPnl(
  address: string,
): Promise<CoinGeckoWalletPortfolio | null> {
  const clean = address.trim();
  const config = resolveCoinGeckoConfig();
  if (!clean || config.mode !== 'pro') return null;

  const balancesUrl = buildOnchainUrl(
    config,
    `/onchain/wallets/${encodeURIComponent(clean)}/balances?networks=solana`,
  );
  const pnlUrl = buildOnchainUrl(
    config,
    `/onchain/wallets/${encodeURIComponent(clean)}/pnl?networks=solana`,
  );

  try {
    const [balancesRes, pnlRes] = await Promise.all([
      fetchJsonCached<{
        data?: { attributes?: { total_value_usd?: string | number } };
      }>(balancesUrl, config.headers, 120),
      fetchJsonCached<unknown>(pnlUrl, config.headers, 120).catch(() => null),
    ]);

    const holdings = normalizeCoinGeckoWalletBalances(balancesRes);
    const attrTotal = toOptionalNum(
      balancesRes?.data?.attributes?.total_value_usd,
    );
    const computedTotal = holdings.reduce((s, h) => s + (h.valueUsd ?? 0), 0);

    return {
      holdings,
      totalValueUsd: attrTotal ?? computedTotal,
      pnl: pnlRes ? normalizeCoinGeckoWalletPnl(pnlRes) : null,
      dataSource: config.mode,
    };
  } catch {
    return null;
  }
}
