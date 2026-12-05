import { describe, expect, test } from 'vitest';
import type { MintAuthorityInfo, TokenOnchainSnapshot } from './coingecko';
import { estimateQuickBuy, evaluateTokenSafety } from './tokenSafety';

const BASE_SNAPSHOT: TokenOnchainSnapshot = {
  dataSource: 'pro',
  mint: 'So11111111111111111111111111111111111111112',
  symbol: 'SOL',
  name: 'Solana',
  imageUrl: null,
  priceUsd: 150,
  fdvUsd: 80_000_000_000,
  change24hPct: 2.1,
  volume24hUsd: 200_000_000,
  topPoolAddress: 'Pool111',
  topPoolName: 'SOL / USDC',
  topDexName: 'Orca',
  poolTvlUsd: 15_000_000,
  poolAgeDays: 400,
  buys24h: 5500,
  sells24h: 5000,
  sparkline24h: [],
};

const SAFE_AUTH: MintAuthorityInfo = {
  mint: BASE_SNAPSHOT.mint,
  isKnownStablecoin: false,
  rpcReachable: true,
  decimals: 9,
  supplyFormatted: '580M',
  mintAuthority: null,
  freezeAuthority: null,
};

describe('tokenSafety', () => {
  test('marks established liquid token with revoked authorities as safe', () => {
    const report = evaluateTokenSafety(BASE_SNAPSHOT, SAFE_AUTH);
    expect(report.overall).toBe('safe');
    expect(report.avatarMood).toBe('happy');
    expect(report.checks.every((c) => c.status === 'safe')).toBe(true);
  });

  test('marks young, thin, or active-authority token as danger', () => {
    const riskySnap: TokenOnchainSnapshot = {
      ...BASE_SNAPSHOT,
      mint: 'RiskyMint1111111111111111111111111111111111',
      symbol: 'RUG',
      poolTvlUsd: 25_000,
      poolAgeDays: 0.8,
      buys24h: 10,
      sells24h: 90,
    };
    const riskyAuth: MintAuthorityInfo = {
      ...SAFE_AUTH,
      mint: riskySnap.mint,
      mintAuthority: 'Creator1111111111111111111111111111111111',
      freezeAuthority: 'Creator1111111111111111111111111111111111',
    };
    const report = evaluateTokenSafety(riskySnap, riskyAuth);
    expect(report.overall).toBe('danger');
    expect(report.avatarMood).toBe('alert');
    expect(report.checks.every((c) => c.status === 'danger')).toBe(true);
  });

  test('treats known regulated stablecoin authorities as safe', () => {
    const usdcAuth: MintAuthorityInfo = {
      mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
      isKnownStablecoin: true,
      rpcReachable: true,
      decimals: 6,
      supplyFormatted: '8.0B',
      mintAuthority: 'CircleMint111',
      freezeAuthority: 'CircleFreeze111',
    };
    const report = evaluateTokenSafety(
      { ...BASE_SNAPSHOT, mint: usdcAuth.mint, symbol: 'USDC' },
      usdcAuth,
    );
    const authCheck = report.checks.find((c) => c.id === 'authorities');
    expect(authCheck?.status).toBe('safe');
    expect(report.overall).toBe('safe');
  });

  test('computes quick-buy estimate across fiat currencies and pool impact', () => {
    const estJpy = estimateQuickBuy(15_000, 150, 50, 1_000_000);
    expect(estJpy.usdAmount).toBeCloseTo(100, 5);
    expect(estJpy.estimatedTokens).toBeCloseTo(2, 5);
    expect(estJpy.impactLevel).toBe('low');

    const heavy = estimateQuickBuy(5_000, 1, 10, 50_000);
    expect(heavy.poolImpactPct).toBeCloseTo(10, 5);
    expect(heavy.impactLevel).toBe('high');
  });
});
