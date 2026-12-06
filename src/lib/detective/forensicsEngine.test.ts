import { describe, expect, test } from 'vitest';
import {
  buildCaseFile,
  classifyCase,
  scoreInvestigation,
  selectBalancedDailyCases,
} from './forensicsEngine';
import type { ForensicsEvidence, OhlcvCandle, PoolSnapshot } from './types';

function makePool(overrides: Partial<PoolSnapshot> = {}): PoolSnapshot {
  return {
    poolAddress: 'PoolMature111111111111111111111111111111111',
    poolName: 'SOL / USDC',
    dex: 'Orca',
    baseSymbol: 'SOL',
    quoteSymbol: 'USDC',
    baseMint: 'So11111111111111111111111111111111111111112',
    quoteMint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
    priceUsd: 60,
    tvlUsd: 5_000_000,
    volume24hUsd: 20_000_000,
    fdvUsd: 35_000_000_000,
    priceChange24hPct: -8,
    poolCreatedAt: '2024-01-01T00:00:00Z',
    poolAgeHours: 24 * 300,
    buys24h: 1200,
    sells24h: 1100,
    ...overrides,
  };
}

function makeCandles(closes: number[]): OhlcvCandle[] {
  return closes.map((c, idx) => ({
    timestamp: 1_700_000_000 + idx * 300,
    open: c,
    high: c,
    low: c,
    close: c,
    volumeUsd: 5000,
  }));
}

function makeEvidence(overrides: Partial<ForensicsEvidence> = {}): ForensicsEvidence {
  return {
    pool: makePool(),
    candles5m: makeCandles([62, 61, 60.5, 60]),
    trades: {
      totalSampled: 40,
      buyCount: 20,
      sellCount: 20,
      sellCountPct: 50,
      buyVolumeUsd: 20_000,
      sellVolumeUsd: 20_000,
      sellVolumePct: 50,
      largestSellUsd: 3000,
      anomalousCount: 0,
      notableTrades: [],
    },
    tokenInfo: {
      mint: 'So11111111111111111111111111111111111111112',
      name: 'Wrapped SOL',
      symbol: 'SOL',
      imageUrl: null,
      gtScore: 90,
      gtScoreDetails: { pool: 95 },
      holdersCount: 100000,
      top10DistributionPct: 12,
      developerHoldingPct: 0,
      cgMintAuthority: null,
      cgFreezeAuthority: null,
      isHoneypot: false,
    },
    holders: {
      source: 'coingecko_top_holders',
      topNonPoolHolderPct: 3.5,
      top5NonPoolPct: 9.0,
      entries: [],
    },
    rpcAudit: {
      mint: 'So11111111111111111111111111111111111111112',
      isKnownStablecoin: false,
      rpcReachable: true,
      decimals: 9,
      supplyFormatted: '580M',
      rawSupply: '580000000000000000',
      mintAuthority: null,
      freezeAuthority: null,
    },
    ...overrides,
  };
}

describe('detective forensicsEngine', () => {
  test('classifies all 4 verdict types and protects blue-chip pools', () => {
    expect(classifyCase(makeEvidence()).verdict).toBe('INNOCENT_DIP');

    const trap = classifyCase(
      makeEvidence({
        rpcAudit: {
          mint: 'TrapMint11111111111111111111111111111111111',
          isKnownStablecoin: false,
          rpcReachable: true,
          decimals: 6,
          supplyFormatted: '1B',
          rawSupply: '1000000000',
          mintAuthority: 'Creator111',
          freezeAuthority: null,
        },
      }),
    );
    expect(trap.verdict).toBe('AUTHORITY_TRAP');

    const freshRug = classifyCase(
      makeEvidence({
        pool: makePool({ poolAgeHours: 6, tvlUsd: 18_000, priceChange24hPct: -72 }),
        candles5m: makeCandles([1.0, 0.7, 0.25]),
      }),
    );
    expect(freshRug.verdict).toBe('FRESH_POOL_RUG');

    const whale = classifyCase(
      makeEvidence({
        pool: makePool({ poolAgeHours: 90, tvlUsd: 150_000, priceChange24hPct: -18 }),
        holders: {
          source: 'coingecko_top_holders',
          topNonPoolHolderPct: 58.2,
          top5NonPoolPct: 75,
          entries: [],
        },
      }),
    );
    expect(whale.verdict).toBe('WHALE_DUMP');

    const blueChip = classifyCase(
      makeEvidence({
        pool: makePool({ poolAgeHours: 24 * 200, tvlUsd: 13_000_000, priceChange24hPct: -1.4 }),
        holders: {
          source: 'coingecko_top_holders',
          topNonPoolHolderPct: 30.6,
          top5NonPoolPct: 52,
          entries: [],
        },
        trades: {
          totalSampled: 100,
          buyCount: 42,
          sellCount: 58,
          sellCountPct: 58,
          buyVolumeUsd: 64_000,
          sellVolumeUsd: 136_000,
          sellVolumePct: 68,
          largestSellUsd: 12_000,
          anomalousCount: 0,
          notableTrades: [],
        },
      }),
    );
    expect(blueChip.verdict).toBe('INNOCENT_DIP');
  });

  test('selectBalancedDailyCases backfills to 3 unique-mint cases and scores speed bonus', () => {
    const rug1 = buildCaseFile(
      1,
      makeEvidence({
        pool: makePool({ poolAddress: 'p1', baseMint: 'm1', baseSymbol: 'R1', poolAgeHours: 4, tvlUsd: 12_000 }),
      }),
    );
    const whale2 = buildCaseFile(
      2,
      makeEvidence({
        pool: makePool({ poolAddress: 'p2', baseMint: 'm2', baseSymbol: 'W2', poolAgeHours: 100, tvlUsd: 120_000 }),
        holders: { source: 'coingecko_top_holders', topNonPoolHolderPct: 50, top5NonPoolPct: 70, entries: [] },
      }),
    );
    const trap3 = buildCaseFile(
      3,
      makeEvidence({
        pool: makePool({ poolAddress: 'p3', baseMint: 'm3', baseSymbol: 'T3' }),
        rpcAudit: {
          mint: 'm3',
          isKnownStablecoin: false,
          rpcReachable: true,
          decimals: 6,
          supplyFormatted: '1B',
          rawSupply: '1000',
          mintAuthority: 'Dev111',
          freezeAuthority: null,
        },
      }),
    );

    const picked = selectBalancedDailyCases([rug1, whale2, trap3], [], '2026-12-06');
    expect(picked).toHaveLength(3);
    expect(new Set(picked.map((c) => c.reveal.tokenMint)).size).toBe(3);

    expect(scoreInvestigation(true, 45)).toEqual({ points: 190, rank: 'Senior Detective' });
    expect(scoreInvestigation(false, 55)).toEqual({ points: 0, rank: 'Rookie' });
  });
});
