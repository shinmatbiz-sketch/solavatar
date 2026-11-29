import { describe, expect, test } from 'vitest';
import type { TxRecord } from './types';
import { aggregateMetrics } from './metrics';

const DAY = 86400;
const NOW = new Date('2026-07-18T00:00:00Z');
const NOW_SEC = Math.floor(NOW.getTime() / 1000);

function tx(overrides: Partial<TxRecord>): TxRecord {
  return {
    signature: Math.random().toString(36).slice(2),
    timestamp: NOW_SEC - DAY,
    type: 'TRANSFER',
    source: 'SYSTEM_PROGRAM',
    fee: 5000,
    programIds: ['11111111111111111111111111111111'],
    ...overrides,
  };
}

describe('aggregateMetrics', () => {
  test('returns zeroed metrics for empty history', () => {
    const m = aggregateMetrics([], NOW);
    expect(m.txCount).toBe(0);
    expect(m.swapCount).toBe(0);
    expect(m.nftTradeCount).toBe(0);
    expect(m.stakeCount).toBe(0);
    expect(m.firstTxTimestamp).toBeNull();
    expect(m.walletAgeDays).toBe(0);
    expect(m.uniquePrograms).toBe(0);
    expect(m.activeDays).toBe(0);
    expect(m.monthly).toEqual([]);
  });

  test('counts tx types into categories', () => {
    const txs = [
      tx({ type: 'SWAP' }),
      tx({ type: 'SWAP' }),
      tx({ type: 'NFT_SALE' }),
      tx({ type: 'NFT_MINT' }),
      tx({ type: 'COMPRESSED_NFT_MINT' }),
      tx({ type: 'STAKE_DELEGATE' }),
      tx({ type: 'TRANSFER' }),
    ];
    const m = aggregateMetrics(txs, NOW);
    expect(m.txCount).toBe(7);
    expect(m.swapCount).toBe(2);
    expect(m.nftTradeCount).toBe(3);
    expect(m.stakeCount).toBe(1);
    expect(m.byType['SWAP']).toBe(2);
    expect(m.byType['TRANSFER']).toBe(1);
  });

  test('computes wallet age in days from oldest tx', () => {
    const txs = [
      tx({ timestamp: NOW_SEC - 100 * DAY }),
      tx({ timestamp: NOW_SEC - 5 * DAY }),
    ];
    const m = aggregateMetrics(txs, NOW);
    expect(m.firstTxTimestamp).toBe(NOW_SEC - 100 * DAY);
    expect(m.walletAgeDays).toBe(100);
  });

  test('counts unique programs across txs', () => {
    const txs = [
      tx({ programIds: ['A', 'B'] }),
      tx({ programIds: ['B', 'C'] }),
    ];
    expect(aggregateMetrics(txs, NOW).uniquePrograms).toBe(3);
  });

  test('counts distinct active UTC days', () => {
    const txs = [
      tx({ timestamp: NOW_SEC - 2 * DAY }),
      tx({ timestamp: NOW_SEC - 2 * DAY + 60 }),
      tx({ timestamp: NOW_SEC - 10 * DAY }),
    ];
    expect(aggregateMetrics(txs, NOW).activeDays).toBe(2);
  });

  test('buckets txs by month, sorted ascending', () => {
    const txs = [
      tx({ timestamp: Math.floor(Date.parse('2026-07-01T12:00:00Z') / 1000) }),
      tx({ timestamp: Math.floor(Date.parse('2026-05-15T12:00:00Z') / 1000) }),
      tx({ timestamp: Math.floor(Date.parse('2026-05-20T12:00:00Z') / 1000) }),
    ];
    const m = aggregateMetrics(txs, NOW);
    expect(m.monthly).toEqual([
      { month: '2026-05', count: 2 },
      { month: '2026-07', count: 1 },
    ]);
  });
});

describe('scaleMetrics', () => {
  const sample = () =>
    aggregateMetrics(
      [
        tx({ type: 'SWAP', timestamp: NOW_SEC - 2 * DAY }),
        tx({ type: 'SWAP', timestamp: NOW_SEC - 3 * DAY }),
        tx({ type: 'NFT_SALE', timestamp: NOW_SEC - 4 * DAY }),
        tx({ type: 'TRANSFER', timestamp: NOW_SEC - 100 * DAY }),
      ],
      NOW,
    );

  test('extrapolates category counts by the total/sample ratio', async () => {
    const { scaleMetrics } = await import('./metrics');
    const m = scaleMetrics(sample(), 4000, null, NOW);
    expect(m.txCount).toBe(4000);
    expect(m.swapCount).toBe(2000); // 2/4 of 4000
    expect(m.nftTradeCount).toBe(1000);
    expect(m.byType['SWAP']).toBe(2000);
    expect(m.byType['TRANSFER']).toBe(1000);
  });

  test('keeps the sample untouched when total does not exceed it', async () => {
    const { scaleMetrics } = await import('./metrics');
    const s = sample();
    expect(scaleMetrics(s, 4, null, NOW)).toEqual(s);
    expect(scaleMetrics(s, 0, null, NOW)).toEqual(s);
  });

  test('uses the oldest signature blockTime for wallet age when provided', async () => {
    const { scaleMetrics } = await import('./metrics');
    const oldest = NOW_SEC - 500 * DAY;
    const m = scaleMetrics(sample(), 4000, oldest, NOW);
    expect(m.firstTxTimestamp).toBe(oldest);
    expect(m.walletAgeDays).toBe(500);
  });

  test('does not scale diversity-like metrics (lower bounds)', async () => {
    const { scaleMetrics } = await import('./metrics');
    const s = sample();
    const m = scaleMetrics(s, 4000, null, NOW);
    expect(m.uniquePrograms).toBe(s.uniquePrograms);
    expect(m.activeDays).toBe(s.activeDays);
    expect(m.monthly).toEqual(s.monthly);
  });

  test('guards against division by zero when sample is empty and clamps future timestamps', async () => {
    const { scaleMetrics } = await import('./metrics');
    const empty = aggregateMetrics([], NOW);
    const futureTs = NOW_SEC + 3 * DAY;
    const m = scaleMetrics(empty, 5, futureTs, NOW);
    expect(m.txCount).toBe(5);
    expect(m.swapCount).toBe(0);
    expect(Number.isFinite(m.swapCount)).toBe(true);
    expect(m.walletAgeDays).toBe(0);
  });
});

describe('buildMonthlySeries', () => {
  test('fills missing months with zero over the trailing window', async () => {
    const { buildMonthlySeries } = await import('./metrics');
    const series = buildMonthlySeries(
      [
        { month: '2026-03', count: 4 },
        { month: '2026-06', count: 2 },
      ],
      new Date('2026-07-18T00:00:00Z'),
      6,
    );
    expect(series).toEqual([
      { month: '2026-02', count: 0 },
      { month: '2026-03', count: 4 },
      { month: '2026-04', count: 0 },
      { month: '2026-05', count: 0 },
      { month: '2026-06', count: 2 },
      { month: '2026-07', count: 0 },
    ]);
  });
});
