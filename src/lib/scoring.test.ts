import { describe, expect, test } from 'vitest';
import type { WalletMetrics } from './types';
import { computeStats, stageFromTotal } from './scoring';

function metrics(overrides: Partial<WalletMetrics>): WalletMetrics {
  return {
    txCount: 0,
    swapCount: 0,
    nftTradeCount: 0,
    stakeCount: 0,
    firstTxTimestamp: null,
    walletAgeDays: 0,
    uniquePrograms: 0,
    activeDays: 0,
    byType: {},
    bySource: {},
    monthly: [],
    ...overrides,
  };
}

describe('computeStats', () => {
  test('empty wallet is a level-0 egg with all-zero stats', () => {
    const s = computeStats(metrics({}));
    expect(s.level).toBe(0);
    expect(s.strength).toBe(0);
    expect(s.charm).toBe(0);
    expect(s.vitality).toBe(0);
    expect(s.wisdom).toBe(0);
    expect(s.curiosity).toBe(0);
    expect(s.total).toBe(0);
    expect(s.stage).toBe(0);
    expect(s.stageName).toBe('egg');
  });

  test('raw stats exceed 100 for extreme wallets (no cap)', () => {
    const s = computeStats(
      metrics({
        txCount: 1_000_000,
        swapCount: 500_000,
        nftTradeCount: 100_000,
        stakeCount: 50_000,
        walletAgeDays: 5_000,
        uniquePrograms: 10_000,
      }),
    );
    expect(s.strength).toBeGreaterThan(100);
    expect(s.vitality).toBeGreaterThan(200);
    expect(s.total).toBeGreaterThan(100);
    expect(s.level).toBeLessThanOrEqual(999);
  });

  test('level caps at 999', () => {
    expect(computeStats(metrics({ txCount: 1_000_000 })).level).toBe(999);
    expect(computeStats(metrics({ txCount: 10 ** 12 })).level).toBe(999);
  });

  test('stage boundaries follow the 8-stage ladder', () => {
    expect(stageFromTotal(0)).toBe(0); // たまご
    expect(stageFromTotal(4)).toBe(0);
    expect(stageFromTotal(5)).toBe(1); // 幼体
    expect(stageFromTotal(49)).toBe(1);
    expect(stageFromTotal(50)).toBe(2); // 成体 = ×1 現行最終形
    expect(stageFromTotal(109)).toBe(2);
    expect(stageFromTotal(110)).toBe(3); // 進化体 ≈×10
    expect(stageFromTotal(135)).toBe(4); // 超進化体 ≈×100
    expect(stageFromTotal(160)).toBe(5); // 伝説種 ≈×1,000
    expect(stageFromTotal(185)).toBe(6); // 神話種 ≈×10,000
    expect(stageFromTotal(209)).toBe(6);
    expect(stageFromTotal(210)).toBe(7); // 古代神話種 ≈×100,000〜
  });

  test('a ×100,000-scale wallet reaches the ancient stage', () => {
    const s = computeStats(
      metrics({
        txCount: 100_000_000,
        swapCount: 126_500_000, // 現行飽和(1,265)の×100,000
        nftTradeCount: 51_700_000,
        stakeCount: 9_300_000,
        walletAgeDays: 2_000,
        uniquePrograms: 800,
      }),
    );
    expect(s.total).toBeGreaterThanOrEqual(210);
    expect(s.stage).toBe(7);
    expect(s.stageName).toBe('ancient');
  });

  test('a ×1 fully saturated wallet is an adult, not beyond', () => {
    const s = computeStats(
      metrics({
        txCount: 2_500,
        swapCount: 1_265,
        nftTradeCount: 517,
        stakeCount: 93,
        walletAgeDays: 2_186,
        uniquePrograms: 147,
      }),
    );
    expect(s.stage).toBe(2);
    expect(s.stageName).toBe('adult');
  });

  test('more activity means higher stats (monotonic)', () => {
    const low = computeStats(metrics({ swapCount: 5 }));
    const high = computeStats(metrics({ swapCount: 500 }));
    expect(high.strength).toBeGreaterThan(low.strength);
  });

  test('level grows with sqrt of tx count', () => {
    expect(computeStats(metrics({ txCount: 1 })).level).toBe(1);
    expect(computeStats(metrics({ txCount: 100 })).level).toBe(10);
    expect(computeStats(metrics({ txCount: 2500 })).level).toBe(50);
  });

  test('active wallet reaches a later evolution stage', () => {
    const s = computeStats(
      metrics({
        txCount: 5000,
        swapCount: 800,
        nftTradeCount: 200,
        stakeCount: 20,
        walletAgeDays: 900,
        uniquePrograms: 80,
      }),
    );
    expect(s.stage).toBeGreaterThanOrEqual(2);
  });

  test('is deterministic', () => {
    const m = metrics({ txCount: 42, swapCount: 7, walletAgeDays: 30 });
    expect(computeStats(m)).toEqual(computeStats(m));
  });

  test('rarity scales with total limit break stars', () => {
    // 0 stars -> common
    const s0 = computeStats(metrics({}));
    expect(s0.rarity).toBe('common');
    expect(s0.rarityLabel).toBe('コモン');

    // 1 star -> rare
    // strength = 14 * ln(1 + 1300) = 14 * 7.17 ≈ 100 (★1)
    const s1 = computeStats(metrics({ swapCount: 1300 }));
    expect(s1.rarity).toBe('rare');
    expect(s1.rarityLabel).toBe('レア');

    // 2 stars -> epic
    // strength = ★1, charm = 16 * ln(1 + 550) = 16 * 6.31 ≈ 101 (★1) -> total ★2
    const s2 = computeStats(metrics({ swapCount: 1300, nftTradeCount: 550 }));
    expect(s2.rarity).toBe('epic');
    expect(s2.rarityLabel).toBe('エピック');

    // 3 stars -> epic
    // strength = ★1, charm = ★1, vitality = 22 * ln(1 + 100) = 22 * 4.61 ≈ 101 (★1) -> total ★3
    const s3 = computeStats(metrics({ swapCount: 1300, nftTradeCount: 550, stakeCount: 100 }));
    expect(s3.rarity).toBe('epic');

    // 4 stars -> legend
    // strength = ★1, charm = ★1, vitality = ★1, wisdom = 13 * ln(1 + 2200) = 13 * 7.69 ≈ 100 (★1) -> total ★4
    const s4 = computeStats(metrics({
      swapCount: 1300,
      nftTradeCount: 550,
      stakeCount: 100,
      walletAgeDays: 2200,
    }));
    expect(s4.rarity).toBe('legend');
    expect(s4.rarityLabel).toBe('レジェンド');
  });

  test('primaryStat is the stat with the highest value', () => {
    // strength (swapCount) is highest
    const s1 = computeStats(metrics({ swapCount: 100 }));
    expect(s1.primaryStat).toBe('strength');

    // charm (nftTradeCount) is highest
    const s2 = computeStats(metrics({ nftTradeCount: 100 }));
    expect(s2.primaryStat).toBe('charm');

    // vitality (stakeCount) is highest
    const s3 = computeStats(metrics({ stakeCount: 100 }));
    expect(s3.primaryStat).toBe('vitality');

    // wisdom (walletAgeDays) is highest
    const s4 = computeStats(metrics({ walletAgeDays: 500 }));
    expect(s4.primaryStat).toBe('wisdom');

    // curiosity (uniquePrograms) is highest
    const s5 = computeStats(metrics({ uniquePrograms: 200 }));
    expect(s5.primaryStat).toBe('curiosity');
  });
});
