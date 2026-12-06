import { describe, expect, test } from 'vitest';
import { getDetectiveDictionary, getLocalizedRevealCopy } from './messages';
import {
  applyCaseResult,
  applyDailyClear,
  EMPTY_DETECTIVE_STATS,
  parseDetectiveStats,
} from './storage';
import type { CaseFile, VerdictType } from './types';

function makeCase(verdict: VerdictType): CaseFile {
  return {
    caseId: `test-${verdict}`,
    caseNumber: 1,
    codename: 'OPERATION BLACKOUT',
    difficulty: 'ROOKIE',
    evidence: {
      dexLabel: 'Orca',
      tvlUsd: verdict === 'FRESH_POOL_RUG' ? 20_000 : 10_000_000,
      volume24hUsd: 250_000,
      poolAgeHours: verdict === 'FRESH_POOL_RUG' ? 5 : 24 * 120,
      priceChange24hPct: verdict === 'FRESH_POOL_RUG' ? -70 : -3,
      peakDrawdown4hPct: verdict === 'FRESH_POOL_RUG' ? 68 : 4,
      candles5m: [],
      trades: {
        totalSampled: 50,
        buyCount: 15,
        sellCount: 35,
        sellCountPct: 70,
        buyVolumeUsd: 10_000,
        sellVolumeUsd: 40_000,
        sellVolumePct: 80,
        largestSellUsd: 8_000,
        anomalousCount: 1,
        notableTrades: [],
      },
      gtScore: verdict === 'AUTHORITY_TRAP' ? 32 : 90,
      holdersCount: 1000,
      top10DistributionPct: 60,
      topNonPoolHolderPct: verdict === 'WHALE_DUMP' ? 55 : 5,
      top5NonPoolPct: 65,
      developerHoldingPct: 0,
      holdersSource: 'coingecko_top_holders',
      mintAuthorityActive: verdict === 'AUTHORITY_TRAP',
      freezeAuthorityActive: false,
      isKnownStablecoin: false,
      rpcVerified: true,
      clueHighlights: {
        chart: { clueId: 'chart', severity: 'safe', headline: 'ok', bullets: [] },
        trades: { clueId: 'trades', severity: 'safe', headline: 'ok', bullets: [] },
        suspect: { clueId: 'suspect', severity: 'safe', headline: 'ok', bullets: [] },
      },
    },
    reveal: {
      verdict,
      tokenName: 'Sample Token',
      tokenSymbol: 'SMPL',
      tokenMint: 'So11111111111111111111111111111111111111112',
      tokenImageUrl: null,
      poolAddress: 'Czfq3xZZDmsdGdUyrNLtRhGc47cXcZtLG4crryfu44zE',
      poolName: 'SMPL / USDC',
      dex: 'Orca',
      priceUsd: 1.23,
      primaryReason: 'English plain reason',
      secondarySignals: ['English plain signal'],
      lesson: 'English plain lesson',
      geckoTerminalUrl: 'https://www.geckoterminal.com/',
      solscanTokenUrl: 'https://solscan.io/',
    },
  };
}

describe('detective messages and local storage helpers', () => {
  test('renders plain JA explanations without untranslated jargon', () => {
    const verdicts: VerdictType[] = [
      'FRESH_POOL_RUG',
      'WHALE_DUMP',
      'AUTHORITY_TRAP',
      'INNOCENT_DIP',
    ];
    const forbidden = ['TVL', 'OHLCV', 'Mint Authority', 'Freeze Authority', 'non-pool', 'GT Score'];

    for (const verdict of verdicts) {
      const copy = getLocalizedRevealCopy(makeCase(verdict), 'ja');
      const combined = [copy.primaryReason, ...copy.secondarySignals, copy.lesson].join(' ');
      for (const term of forbidden) {
        expect(combined).not.toContain(term);
      }
    }

    expect(getDetectiveDictionary('ja').mintAuthorityLabel).toContain('スイッチ');
    expect(getDetectiveDictionary('en').howToPlayText).toContain('3 clue tabs');
  });

  test('tracks detective solved counts, best daily score, and UTC day streaks', () => {
    expect(parseDetectiveStats(null)).toEqual(EMPTY_DETECTIVE_STATS);
    expect(parseDetectiveStats('{broken')).toEqual(EMPTY_DETECTIVE_STATS);

    let stats = applyCaseResult(EMPTY_DETECTIVE_STATS, true);
    stats = applyCaseResult(stats, false);
    expect(stats.totalPlayed).toBe(2);
    expect(stats.totalSolved).toBe(1);

    stats = applyDailyClear(stats, '2026-12-05', 520);
    expect(stats.currentStreak).toBe(1);
    expect(stats.bestDailyScore).toBe(520);

    // Same day clears don't double-increment streak, but update high score
    stats = applyDailyClear(stats, '2026-12-05', 580);
    expect(stats.currentStreak).toBe(1);
    expect(stats.bestDailyScore).toBe(580);

    // Consecutive UTC day increments streak
    stats = applyDailyClear(stats, '2026-12-06', 490);
    expect(stats.currentStreak).toBe(2);
    expect(stats.bestDailyScore).toBe(580);

    // Skipped day resets streak to 1
    stats = applyDailyClear(stats, '2026-12-09', 600);
    expect(stats.currentStreak).toBe(1);
    expect(stats.bestDailyScore).toBe(600);
  });
});
