import type { TxRecord } from './types';

const HELIUS_BASE = 'https://api.helius.xyz/v0';
const PAGE_LIMIT = 100;

interface RawInstruction {
  programId?: string;
}

export interface RawHeliusTx {
  signature: string;
  timestamp: number;
  type?: string;
  source?: string;
  fee?: number;
  instructions?: RawInstruction[];
}

export function normalizeHeliusTx(raw: RawHeliusTx): TxRecord {
  return {
    signature: raw.signature,
    timestamp: raw.timestamp,
    type: raw.type ?? 'UNKNOWN',
    source: raw.source ?? 'UNKNOWN',
    fee: raw.fee ?? 0,
    programIds: (raw.instructions ?? [])
      .map((i) => i.programId)
      .filter((p): p is string => Boolean(p)),
  };
}

const SIG_PAGE_LIMIT = 1000;
/** 25 pages × 1,000 sigs — beyond this the count is a lower bound. */
const SIG_MAX_PAGES = 25;

export interface TxCountResult {
  txCount: number;
  /** blockTime (unix sec) of the oldest signature seen, if any */
  oldestBlockTime: number | null;
  /** true when pagination stopped at the page cap (count is a lower bound) */
  capped: boolean;
}

/**
 * Count a wallet's total signatures via cheap `getSignaturesForAddress`
 * pagination (1,000/page). Extends the measurable range far beyond the
 * enhanced-tx sample; capped results are lower bounds.
 */
export async function fetchTxCount(
  address: string,
  apiKey: string,
  maxPages = SIG_MAX_PAGES,
): Promise<TxCountResult> {
  let txCount = 0;
  let oldestBlockTime: number | null = null;
  let before: string | undefined;

  for (let page = 0; page < maxPages; page++) {
    const res = await fetch(`https://mainnet.helius-rpc.com/?api-key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 'solavatar-sigs',
        method: 'getSignaturesForAddress',
        params: [address, { limit: SIG_PAGE_LIMIT, ...(before ? { before } : {}) }],
      }),
    });
    if (!res.ok) throw new Error(`RPC error: ${res.status}`);
    const json = await res.json();
    if (json.error) throw new Error(`RPC error: ${json.error.message ?? 'unknown'}`);
    const sigs: { signature: string; blockTime?: number | null }[] =
      json.result ?? [];
    txCount += sigs.length;
    if (sigs.length > 0) {
      const last = sigs[sigs.length - 1];
      if (typeof last.blockTime === 'number') oldestBlockTime = last.blockTime;
      before = last.signature;
    }
    if (sigs.length < SIG_PAGE_LIMIT) {
      return { txCount, oldestBlockTime, capped: false };
    }
  }
  return { txCount, oldestBlockTime, capped: true };
}

/**
 * Fetch enhanced tx history for an address, newest first.
 * Paginates with `before` up to maxPages * 100 txs.
 */
export async function fetchTxHistory(
  address: string,
  apiKey: string,
  maxPages = 5,
): Promise<TxRecord[]> {
  const all: TxRecord[] = [];
  let before: string | undefined;

  for (let page = 0; page < maxPages; page++) {
    const url = new URL(`${HELIUS_BASE}/addresses/${address}/transactions`);
    url.searchParams.set('api-key', apiKey);
    url.searchParams.set('limit', String(PAGE_LIMIT));
    if (before) url.searchParams.set('before', before);

    const res = await fetch(url, { next: { revalidate: 300 } });
    if (!res.ok) {
      throw new Error(`Helius API error: ${res.status} ${await res.text()}`);
    }
    const batch = (await res.json()) as RawHeliusTx[];
    all.push(...batch.map(normalizeHeliusTx));

    if (batch.length < PAGE_LIMIT) break;
    before = batch[batch.length - 1].signature;
  }

  return all;
}
