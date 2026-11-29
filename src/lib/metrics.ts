import type { TxRecord, WalletMetrics } from './types';

const DAY_MS = 86_400_000;

/**
 * Extrapolate a sampled metrics object to the wallet's full history size.
 * Category counts scale by totalTxCount/sample ratio; diversity-like metrics
 * (uniquePrograms, activeDays, monthly) stay as sample lower bounds. When the
 * oldest signature blockTime is known, wallet age uses it instead of the
 * sample's oldest tx.
 */
export function scaleMetrics(
  sample: WalletMetrics,
  totalTxCount: number,
  oldestBlockTime: number | null,
  now: Date,
): WalletMetrics {
  const useOldest =
    oldestBlockTime !== null &&
    (sample.firstTxTimestamp === null || oldestBlockTime < sample.firstTxTimestamp);
  const firstTxTimestamp = useOldest ? oldestBlockTime : sample.firstTxTimestamp;
  const walletAgeDays =
    firstTxTimestamp === null
      ? 0
      : Math.max(0, Math.floor((now.getTime() - firstTxTimestamp * 1000) / DAY_MS));

  if (totalTxCount <= sample.txCount || sample.txCount === 0) {
    if (!useOldest && totalTxCount <= sample.txCount) return sample;
    return {
      ...sample,
      txCount: Math.max(sample.txCount, totalTxCount),
      firstTxTimestamp,
      walletAgeDays,
    };
  }

  const ratio = totalTxCount / sample.txCount;
  const scale = (n: number) => Math.round(n * ratio);
  const scaleRecord = (rec: Record<string, number>) =>
    Object.fromEntries(Object.entries(rec).map(([k, v]) => [k, scale(v)]));

  return {
    ...sample,
    txCount: totalTxCount,
    swapCount: scale(sample.swapCount),
    nftTradeCount: scale(sample.nftTradeCount),
    stakeCount: scale(sample.stakeCount),
    byType: scaleRecord(sample.byType),
    bySource: scaleRecord(sample.bySource),
    firstTxTimestamp,
    walletAgeDays,
  };
}

/**
 * Expand sparse monthly buckets into a contiguous trailing window of n months
 * ending at `now`'s month (UTC), filling gaps with zero.
 */
export function buildMonthlySeries(
  monthly: { month: string; count: number }[],
  now: Date,
  n: number,
): { month: string; count: number }[] {
  const counts = new Map(monthly.map((m) => [m.month, m.count]));
  const series: { month: string; count: number }[] = [];
  const y = now.getUTCFullYear();
  const mo = now.getUTCMonth();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(y, mo - i, 1));
    const month = d.toISOString().slice(0, 7);
    series.push({ month, count: counts.get(month) ?? 0 });
  }
  return series;
}

/** Pure aggregation of a wallet's normalized tx history into metrics. */
export function aggregateMetrics(txs: TxRecord[], now: Date): WalletMetrics {
  const byType: Record<string, number> = {};
  const bySource: Record<string, number> = {};
  const programs = new Set<string>();
  const days = new Set<string>();
  const monthlyMap = new Map<string, number>();
  let first: number | null = null;
  let swapCount = 0;
  let nftTradeCount = 0;
  let stakeCount = 0;

  for (const t of txs) {
    byType[t.type] = (byType[t.type] ?? 0) + 1;
    bySource[t.source] = (bySource[t.source] ?? 0) + 1;
    if (t.type === 'SWAP') swapCount++;
    if (t.type.includes('NFT')) nftTradeCount++;
    if (t.type.includes('STAKE')) stakeCount++;
    for (const p of t.programIds) programs.add(p);

    const iso = new Date(t.timestamp * 1000).toISOString();
    days.add(iso.slice(0, 10));
    const month = iso.slice(0, 7);
    monthlyMap.set(month, (monthlyMap.get(month) ?? 0) + 1);

    if (first === null || t.timestamp < first) first = t.timestamp;
  }

  return {
    txCount: txs.length,
    swapCount,
    nftTradeCount,
    stakeCount,
    firstTxTimestamp: first,
    walletAgeDays:
      first === null ? 0 : Math.max(0, Math.floor((now.getTime() - first * 1000) / DAY_MS)),
    uniquePrograms: programs.size,
    activeDays: days.size,
    byType,
    bySource,
    monthly: [...monthlyMap.entries()]
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([month, count]) => ({ month, count })),
  };
}
