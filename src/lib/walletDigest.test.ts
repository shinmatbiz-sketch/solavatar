import { describe, expect, test } from 'vitest';
import type { TokenPortfolio } from './portfolio';
import { buildWalletDigest } from './walletDigest';

const SAMPLE_PORTFOLIO: TokenPortfolio = {
  usdJpy: 150,
  error: null,
  portfolioSource: 'coingecko_wallet',
  walletPnl: {
    totalRealizedPnlUsd: 420.5,
    totalUnrealizedPnlUsd: -35.25,
    totalTokens: 3,
  },
  holdings: [
    {
      mint: 'native',
      symbol: 'SOL',
      name: 'Solana',
      amount: 10,
      priceUsd: 150,
      valueUsd: 1500,
      logo: null,
      change4hPct: 4.5,
      poolTvlUsd: 15_000_000,
      liquiditySignal: 'safe',
    },
    {
      mint: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN',
      symbol: 'JUP',
      name: 'Jupiter',
      amount: 500,
      priceUsd: 1,
      valueUsd: 500,
      logo: null,
      change4hPct: -2.2,
      poolTvlUsd: 5_000_000,
      liquiditySignal: 'safe',
    },
  ],
};

describe('walletDigest', () => {
  test('builds plain-language English & Japanese weekly digest summaries', () => {
    const en = buildWalletDigest(SAMPLE_PORTFOLIO, 'en', 'demo:degen');
    expect(en.holdingCount).toBe(2);
    expect(en.totalUsd).toBe(2000);
    expect(en.topHolding?.symbol).toBe('SOL');
    expect(en.topHolding?.sharePct).toBeCloseTo(75, 1);
    expect(en.bestMover?.symbol).toBe('SOL');
    expect(en.worstMover?.symbol).toBe('JUP');
    expect(en.realizedPnlUsd).toBe(420.5);
    expect(en.unrealizedPnlUsd).toBe(-35.25);
    expect(en.headline).toContain('demo:degen');
    expect(en.bullets.some((b) => b.includes('SOL (+4.5%)'))).toBe(true);
    expect(en.shareText).toContain('CoinGecko API');

    const ja = buildWalletDigest(SAMPLE_PORTFOLIO, 'ja', 'demo:degen');
    expect(ja.headline).toContain('2 銘柄');
    expect(ja.bullets.some((b) => b.includes('確定損益'))).toBe(true);
    expect(ja.shareText).toContain('CoinGecko API');
  });

  test('handles empty holdings cleanly without throwing', () => {
    const empty: TokenPortfolio = {
      holdings: [],
      usdJpy: 150,
      error: null,
    };
    const digest = buildWalletDigest(empty, 'en', 'EmptyWallet');
    expect(digest.holdingCount).toBe(0);
    expect(digest.bullets).toHaveLength(0);
    expect(digest.headline).toContain('EmptyWallet');
  });
});
