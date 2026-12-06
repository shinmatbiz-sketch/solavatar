import {
  buildOnchainUrl,
  type DataSourceMode,
  KNOWN_STABLECOIN_MINTS,
  resolveCoinGeckoConfig,
} from '../coingecko';
import type {
  HolderConcentration,
  OhlcvCandle,
  PoolSnapshot,
  TokenHolderEntry,
  TokenInfoMeta,
  TradeSample,
  TradeSummary,
} from './types';

const DEFAULT_MAINNET_RPC = 'https://api.mainnet-beta.solana.com';
const BASE58_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

export { KNOWN_STABLECOIN_MINTS };

export function isValidSolanaAddress(addr: string): boolean {
  return BASE58_RE.test(addr.trim());
}

export function getSolanaMainnetRpcUrl(): string {
  return (
    process.env.SOLANA_MAINNET_RPC_URL ||
    process.env.SOLANA_RPC_URL ||
    DEFAULT_MAINNET_RPC
  ).trim();
}

interface CacheEntry {
  expiresAt: number;
  data: unknown;
}

const memoryCache = new Map<string, CacheEntry>();
const inFlightRequests = new Map<string, Promise<unknown>>();

function toNum(val: unknown, fallback = 0): number {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const n = Number.parseFloat(val);
    if (Number.isFinite(n)) return n;
  }
  return fallback;
}

function toNullableNum(val: unknown): number | null {
  if (val === null || val === undefined || val === '') return null;
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const n = Number.parseFloat(val);
    if (Number.isFinite(n)) return n;
  }
  return null;
}

function stripNetworkPrefix(idStr: unknown): string {
  if (typeof idStr !== 'string') return '';
  const idx = idStr.indexOf('_');
  return idx >= 0 ? idStr.slice(idx + 1) : idStr;
}

function delayMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchJsonCached<T>(
  url: string,
  headers: Record<string, string>,
  ttlSeconds = 180,
): Promise<T> {
  const now = Date.now();
  const hit = memoryCache.get(url);
  if (hit && hit.expiresAt > now) {
    return hit.data as T;
  }

  const existing = inFlightRequests.get(url);
  if (existing) {
    return existing as Promise<T>;
  }

  const reqPromise = (async () => {
    let lastStatus = 0;
    let lastBody = '';
    const backoffs = [800, 1600];

    for (let attempt = 0; attempt < 3; attempt++) {
      const res = await fetch(url, {
        method: 'GET',
        headers,
        signal: AbortSignal.timeout(12_000),
      });
      if (res.ok) {
        const json = (await res.json()) as T;
        memoryCache.set(url, { expiresAt: Date.now() + ttlSeconds * 1000, data: json });
        return json;
      }
      lastStatus = res.status;
      lastBody = await res.text().catch(() => '');
      if (res.status !== 429 || attempt >= backoffs.length) {
        break;
      }
      await delayMs(backoffs[attempt]);
    }

    if (hit) {
      return hit.data as T;
    }
    throw new Error(`CoinGecko API HTTP ${lastStatus}: ${lastBody.slice(0, 180)}`);
  })().finally(() => {
    inFlightRequests.delete(url);
  });

  inFlightRequests.set(url, reqPromise);
  return reqPromise;
}

async function fetchOnchainWithPublicFallback<T>(
  onchainPath: string,
  ttlSeconds = 300,
): Promise<{ mode: DataSourceMode; payload: T }> {
  const config = resolveCoinGeckoConfig();
  const url = buildOnchainUrl(config, onchainPath);
  try {
    const payload = await fetchJsonCached<T>(url, config.headers, ttlSeconds);
    return { mode: config.mode, payload };
  } catch (err) {
    if (
      config.mode !== 'public' &&
      err instanceof Error &&
      err.message.includes('HTTP 429')
    ) {
      const pubConfig = resolveCoinGeckoConfig({ COINGECKO_API_TIER: 'public' });
      const pubUrl = buildOnchainUrl(pubConfig, onchainPath);
      const payload = await fetchJsonCached<T>(pubUrl, pubConfig.headers, ttlSeconds);
      return { mode: 'public', payload };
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

export function normalizePoolList(
  payload: unknown,
  nowMs: number = Date.now(),
): PoolSnapshot[] {
  const root = payload as {
    data?: RawJsonApiItem[] | RawJsonApiItem;
    included?: RawJsonApiItem[];
  };

  const incMap = new Map<string, RawJsonApiItem>();
  for (const inc of root?.included ?? []) {
    if (inc.id) {
      incMap.set(inc.id, inc);
      if (inc.type) incMap.set(`${inc.type}:${inc.id}`, inc);
    }
  }

  const items = Array.isArray(root?.data)
    ? root.data
    : root?.data
      ? [root.data]
      : [];

  return items
    .map((item): PoolSnapshot | null => {
      const attr = item.attributes ?? {};
      const rel = item.relationships ?? {};
      const poolAddress = String(attr.address || stripNetworkPrefix(item.id || ''));
      if (!poolAddress) return null;

      const baseId = rel.base_token?.data?.id ?? '';
      const quoteId = rel.quote_token?.data?.id ?? '';
      const dexId = rel.dex?.data?.id ?? '';

      const baseInc = incMap.get(`token:${baseId}`) || incMap.get(baseId);
      const quoteInc = incMap.get(`token:${quoteId}`) || incMap.get(quoteId);
      const dexInc = incMap.get(`dex:${dexId}`) || incMap.get(dexId);

      const poolName = String(attr.name || 'Unknown Pool');
      const parts = poolName.split('/').map((s) => s.trim().split(' ')[0]);

      const baseSymbol = String(baseInc?.attributes?.symbol || parts[0] || 'TOKEN');
      const quoteSymbol = String(quoteInc?.attributes?.symbol || parts[1] || 'SOL');
      const dex = String(dexInc?.attributes?.name || dexId || 'Solana DEX');

      const baseMint = String(baseInc?.attributes?.address || stripNetworkPrefix(baseId));
      const quoteMint = String(quoteInc?.attributes?.address || stripNetworkPrefix(quoteId));

      const createdStr =
        typeof attr.pool_created_at === 'string' ? attr.pool_created_at : null;
      const createdMs = createdStr ? Date.parse(createdStr) : Number.NaN;
      const poolAgeHours = Number.isNaN(createdMs)
        ? null
        : Math.max(0, (nowMs - createdMs) / 3_600_000);

      const volObj = (attr.volume_usd as Record<string, unknown>) ?? {};
      const pctObj = (attr.price_change_percentage as Record<string, unknown>) ?? {};
      const txObj = (attr.transactions as Record<string, unknown>) ?? {};
      const h24Tx = (txObj.h24 as Record<string, unknown>) ?? {};

      return {
        poolAddress,
        poolName,
        dex,
        baseSymbol,
        quoteSymbol,
        baseMint,
        quoteMint,
        priceUsd: toNum(attr.base_token_price_usd),
        tvlUsd: toNum(attr.reserve_in_usd),
        volume24hUsd: toNum(volObj.h24),
        fdvUsd: toNullableNum(attr.fdv_usd),
        priceChange24hPct: toNum(pctObj.h24),
        poolCreatedAt: createdStr,
        poolAgeHours,
        buys24h: toNum(h24Tx.buys),
        sells24h: toNum(h24Tx.sells),
      };
    })
    .filter((p): p is PoolSnapshot => p !== null);
}

export function normalizeOhlcv(payload: unknown): OhlcvCandle[] {
  const root = payload as {
    data?: { attributes?: { ohlcv_list?: unknown[] } };
  };
  const list = root?.data?.attributes?.ohlcv_list;
  if (!Array.isArray(list)) return [];

  const byTs = new Map<number, OhlcvCandle>();
  for (const row of list) {
    if (!Array.isArray(row) || row.length < 6) continue;
    let ts = toNum(row[0]);
    if (ts > 1e12) ts = Math.floor(ts / 1000);
    const open = toNum(row[1]);
    const high = toNum(row[2]);
    const low = toNum(row[3]);
    const close = toNum(row[4]);
    const volumeUsd = toNum(row[5]);
    if (ts > 0 && close > 0) {
      byTs.set(ts, { timestamp: ts, open, high, low, close, volumeUsd });
    }
  }
  return Array.from(byTs.values()).sort((a, b) => a.timestamp - b.timestamp);
}

export function normalizeTrades(payload: unknown): TradeSummary {
  const root = payload as { data?: RawJsonApiItem[] };
  const rows = Array.isArray(root?.data) ? root.data : [];

  let buyCount = 0;
  let sellCount = 0;
  let buyVolumeUsd = 0;
  let sellVolumeUsd = 0;
  let largestSellUsd = 0;
  let anomalousCount = 0;
  const parsed: TradeSample[] = [];

  for (const row of rows) {
    const a = row.attributes ?? {};
    const kind = String(a.kind || '').toLowerCase() === 'sell' ? 'sell' : 'buy';
    const vol = toNum(a.volume_in_usd);
    const addr = String(a.tx_from_address || '');
    const traderShort =
      addr.length >= 10 ? `${addr.slice(0, 4)}...${addr.slice(-4)}` : addr || 'unknown';
    if (a.is_anomalous === true) anomalousCount++;

    if (kind === 'sell') {
      sellCount++;
      sellVolumeUsd += vol;
      if (vol > largestSellUsd) largestSellUsd = vol;
    } else {
      buyCount++;
      buyVolumeUsd += vol;
    }

    parsed.push({
      timestamp: String(a.block_timestamp || ''),
      kind,
      volumeUsd: vol,
      traderShort,
      txHash: String(a.tx_hash || ''),
    });
  }

  const totalSampled = buyCount + sellCount;
  const totalVol = buyVolumeUsd + sellVolumeUsd;
  const notableTrades = [...parsed]
    .sort((a, b) => b.volumeUsd - a.volumeUsd)
    .slice(0, 5);

  return {
    totalSampled,
    buyCount,
    sellCount,
    sellCountPct: totalSampled > 0 ? (sellCount / totalSampled) * 100 : 0,
    buyVolumeUsd,
    sellVolumeUsd,
    sellVolumePct: totalVol > 0 ? (sellVolumeUsd / totalVol) * 100 : 0,
    largestSellUsd,
    anomalousCount,
    notableTrades,
  };
}

function parseAuthorityString(val: unknown): string | null {
  if (typeof val === 'boolean') return val ? 'yes' : null;
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  const low = trimmed.toLowerCase();
  if (
    !trimmed ||
    low === 'no' ||
    low === 'false' ||
    low === 'none' ||
    low === 'revoked' ||
    low === 'unknown' ||
    low === 'null'
  ) {
    return null;
  }
  return trimmed;
}

function parseHoneypotFlag(val: unknown): boolean | null {
  if (typeof val === 'boolean') return val;
  if (typeof val === 'string') {
    const low = val.trim().toLowerCase();
    if (low === 'yes' || low === 'true') return true;
    if (low === 'no' || low === 'false') return false;
  }
  return null;
}

export function normalizeTokenInfo(
  payload: unknown,
  fallbackMint: string,
): TokenInfoMeta {
  const root = payload as { data?: RawJsonApiItem };
  const a = root?.data?.attributes ?? {};
  const holders = (a.holders as Record<string, unknown>) ?? {};
  const dist = (holders.distribution_percentage as Record<string, unknown>) ?? {};
  const imageObj = (a.image as Record<string, unknown>) ?? {};
  const imgCandidate =
    typeof a.image_url === 'string'
      ? a.image_url
      : typeof imageObj.large === 'string'
        ? imageObj.large
        : null;

  const rawDetails = a.gt_score_details as Record<string, unknown> | undefined;
  let gtScoreDetails: Record<string, number> | null = null;
  if (rawDetails && typeof rawDetails === 'object') {
    gtScoreDetails = {};
    for (const [k, v] of Object.entries(rawDetails)) {
      const n = toNullableNum(v);
      if (n !== null) gtScoreDetails[k] = n;
    }
  }

  return {
    mint: String(a.address || fallbackMint),
    name: String(a.name || 'Unknown Token'),
    symbol: String(a.symbol || 'TOKEN'),
    imageUrl: imgCandidate && imgCandidate.startsWith('http') ? imgCandidate : null,
    gtScore: toNullableNum(a.gt_score),
    gtScoreDetails,
    holdersCount: toNullableNum(holders.count),
    top10DistributionPct: toNullableNum(dist.top_10),
    developerHoldingPct: toNullableNum(a.developer_holding_percentage),
    cgMintAuthority: parseAuthorityString(a.mint_authority),
    cgFreezeAuthority: parseAuthorityString(a.freeze_authority),
    isHoneypot: parseHoneypotFlag(a.is_honeypot),
  };
}

export function normalizeTopHolders(
  payload: unknown,
  poolAddress: string,
): HolderConcentration | null {
  const root = payload as {
    data?: { attributes?: { holders?: Array<Record<string, unknown>> } };
  };
  const rows = root?.data?.attributes?.holders;
  if (!Array.isArray(rows) || rows.length === 0) return null;

  const entries: TokenHolderEntry[] = rows.slice(0, 10).map((h, idx) => {
    const address = String(h.address || '');
    const label = typeof h.label === 'string' && h.label ? h.label : null;
    const isLiquidityPool =
      address === poolAddress ||
      (label
        ? label.toLowerCase().includes('pool') || label.toLowerCase().includes('vault')
        : false);

    return {
      rank: toNum(h.rank, idx + 1),
      address,
      label,
      percentage: toNum(h.percentage),
      valueUsd: toNum(h.value),
      isLiquidityPool,
    };
  });

  const nonPool = entries.filter((e) => !e.isLiquidityPool);
  const topNonPoolHolderPct = nonPool.length > 0 ? nonPool[0].percentage : null;
  const top5NonPoolPct =
    nonPool.length > 0
      ? nonPool.slice(0, 5).reduce((sum, e) => sum + e.percentage, 0)
      : null;

  return {
    source: 'coingecko_top_holders',
    topNonPoolHolderPct,
    top5NonPoolPct,
    entries,
  };
}

export interface MegafilterQuery {
  poolCreatedHourMin?: number;
  poolCreatedHourMax?: number;
  reserveInUsdMin?: number;
  sort?: string;
}

export async function fetchMegafilterPools(
  query: MegafilterQuery,
): Promise<{ mode: DataSourceMode; pools: PoolSnapshot[] }> {
  const config = resolveCoinGeckoConfig();
  if (config.mode === 'public') {
    const url = buildOnchainUrl(
      config,
      '/onchain/networks/solana/trending_pools?include=base_token,quote_token,dex&page=1',
    );
    const payload = await fetchJsonCached<unknown>(url, config.headers, 300);
    return { mode: config.mode, pools: normalizePoolList(payload) };
  }

  const sp = new URLSearchParams({
    networks: 'solana',
    include: 'base_token,quote_token,dex',
    sort: query.sort || 'h24_volume_usd_desc',
    page: '1',
  });
  if (query.reserveInUsdMin !== undefined) {
    sp.set('reserve_in_usd_min', String(query.reserveInUsdMin));
  }
  if (query.poolCreatedHourMin !== undefined) {
    sp.set('pool_created_hour_min', String(query.poolCreatedHourMin));
  }
  if (query.poolCreatedHourMax !== undefined) {
    sp.set('pool_created_hour_max', String(query.poolCreatedHourMax));
  }

  const url = buildOnchainUrl(config, `/onchain/pools/megafilter?${sp.toString()}`);
  try {
    const payload = await fetchJsonCached<unknown>(url, config.headers, 1800);
    return { mode: config.mode, pools: normalizePoolList(payload) };
  } catch (err) {
    if (err instanceof Error && err.message.includes('HTTP 429')) {
      const pubConfig = resolveCoinGeckoConfig({ COINGECKO_API_TIER: 'public' });
      const pubUrl = buildOnchainUrl(
        pubConfig,
        '/onchain/networks/solana/trending_pools?include=base_token,quote_token,dex&page=1',
      );
      const payload = await fetchJsonCached<unknown>(pubUrl, pubConfig.headers, 300);
      return { mode: 'public', pools: normalizePoolList(payload) };
    }
    throw err;
  }
}

export async function fetchPoolDetail(
  poolAddress: string,
): Promise<{ mode: DataSourceMode; pool: PoolSnapshot }> {
  const { mode, payload } = await fetchOnchainWithPublicFallback<unknown>(
    `/onchain/networks/solana/pools/${encodeURIComponent(poolAddress)}?include=base_token,quote_token,dex`,
    300,
  );
  const pools = normalizePoolList(payload);
  if (pools.length === 0) {
    throw new Error(`Solana pool not found: ${poolAddress}`);
  }
  return { mode, pool: pools[0] };
}

export async function fetchPoolOhlcv5m(
  poolAddress: string,
  limit = 48,
): Promise<OhlcvCandle[]> {
  const { payload } = await fetchOnchainWithPublicFallback<unknown>(
    `/onchain/networks/solana/pools/${encodeURIComponent(poolAddress)}/ohlcv/minute?aggregate=5&limit=${limit}&currency=usd`,
    300,
  );
  return normalizeOhlcv(payload);
}

export async function fetchPoolTrades(poolAddress: string): Promise<TradeSummary> {
  const { payload } = await fetchOnchainWithPublicFallback<unknown>(
    `/onchain/networks/solana/pools/${encodeURIComponent(poolAddress)}/trades`,
    300,
  );
  return normalizeTrades(payload);
}

export async function fetchTokenInfo(mintAddress: string): Promise<TokenInfoMeta> {
  const { payload } = await fetchOnchainWithPublicFallback<unknown>(
    `/onchain/networks/solana/tokens/${encodeURIComponent(mintAddress)}/info`,
    600,
  );
  return normalizeTokenInfo(payload, mintAddress);
}

export async function fetchTokenTopHolders(
  mintAddress: string,
  poolAddress: string,
): Promise<HolderConcentration | null> {
  const config = resolveCoinGeckoConfig();
  if (config.mode === 'public') return null;
  try {
    const url = buildOnchainUrl(
      config,
      `/onchain/networks/solana/tokens/${encodeURIComponent(mintAddress)}/top_holders`,
    );
    const payload = await fetchJsonCached<unknown>(url, config.headers, 600);
    return normalizeTopHolders(payload, poolAddress);
  } catch {
    return null;
  }
}

export async function fetchTopHoldersViaRpc(
  mintAddress: string,
  rawSupply: string | null,
  poolAddress: string,
): Promise<HolderConcentration | null> {
  if (!rawSupply || !isValidSolanaAddress(mintAddress)) return null;
  const totalRaw = Number(rawSupply);
  if (!Number.isFinite(totalRaw) || totalRaw <= 0) return null;

  try {
    const res = await fetch(getSolanaMainnetRpcUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'getTokenLargestAccounts',
        params: [mintAddress],
      }),
      signal: AbortSignal.timeout(6_000),
    });
    if (!res.ok) return null;

    const json = (await res.json()) as {
      result?: { value?: Array<{ address?: string; amount?: string }> };
    };
    const accounts = json.result?.value ?? [];
    if (accounts.length === 0) return null;

    const entries: TokenHolderEntry[] = accounts.slice(0, 10).map((acc, idx) => {
      const address = String(acc.address || '');
      const amt = Number(acc.amount || 0);
      const pct = totalRaw > 0 ? (amt / totalRaw) * 100 : 0;
      return {
        rank: idx + 1,
        address,
        label: null,
        percentage: pct,
        valueUsd: 0,
        isLiquidityPool: address === poolAddress,
      };
    });

    const nonPool = entries.filter((e) => !e.isLiquidityPool);
    return {
      source: 'solana_rpc',
      topNonPoolHolderPct: nonPool.length > 0 ? nonPool[0].percentage : null,
      top5NonPoolPct:
        nonPool.length > 0
          ? nonPool.slice(0, 5).reduce((s, e) => s + e.percentage, 0)
          : null,
      entries,
    };
  } catch {
    return null;
  }
}
