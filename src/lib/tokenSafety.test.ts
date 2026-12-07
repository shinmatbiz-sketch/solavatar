import { describe, expect, test } from 'vitest';
import {
  KNOWN_TOKENIZED_STOCK_MINTS,
  type MintAuthorityInfo,
  type TokenOnchainSnapshot,
} from './coingecko';
import { computeRwaSpread } from './tokenCheckService';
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

  test('treats known bridged/custodial wrapped asset authorities (BTC/ETH) as safe', () => {
    const btcAuth: MintAuthorityInfo = {
      mint: 'cbbtcf3aa214zXHbiAZQwf4122FBYbraNdFqgw4iMij',
      isKnownStablecoin: false,
      isKnownWrappedAsset: true,
      rpcReachable: true,
      decimals: 8,
      supplyFormatted: '10K',
      mintAuthority: 'CoinbaseMint111',
      freezeAuthority: 'CoinbaseFreeze111',
    };
    const report = evaluateTokenSafety(
      {
        ...BASE_SNAPSHOT,
        mint: btcAuth.mint,
        symbol: 'cbBTC',
        poolTvlUsd: 1_300_000,
      },
      btcAuth,
      {
        topNonPoolHolderPct: 65.0,
        top10DistributionPct: 80,
        peakDrawdown4hPct: 1.5,
        sellVolumePct: 72,
        sampledTradesCount: 80,
        anomalousCount: 0,
        gtScore: 79.22,
        holdersSource: 'coingecko_top_holders',
      },
    );
    const authCheck = report.checks.find((c) => c.id === 'authorities');
    expect(authCheck?.status).toBe('safe');
    expect(authCheck?.metricValue).toBe('Wrapped Asset');
    expect(report.overall).toBe('safe');

    const crashReport = evaluateTokenSafety(
      {
        ...BASE_SNAPSHOT,
        mint: btcAuth.mint,
        symbol: 'cbBTC',
        poolTvlUsd: 1_300_000,
      },
      btcAuth,
      {
        topNonPoolHolderPct: 65.0,
        top10DistributionPct: 80,
        peakDrawdown4hPct: 50,
        sellVolumePct: 72,
        sampledTradesCount: 80,
        anomalousCount: 0,
        gtScore: 79.22,
        holdersSource: 'coingecko_top_holders',
      },
    );
    expect(crashReport.overall).toBe('danger');
  });

  test('treats verified tokenized stocks as safe & computes RWA spread status', () => {
    const meta =
      KNOWN_TOKENIZED_STOCK_MINTS.Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh;
    const stockAuth: MintAuthorityInfo = {
      mint: 'Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh',
      isKnownStablecoin: false,
      isKnownTokenizedStock: true,
      rpcReachable: true,
      decimals: 8,
      supplyFormatted: '20K',
      mintAuthority: 'BackedMint111',
      freezeAuthority: 'BackedFreeze111',
    };
    const report = evaluateTokenSafety(
      {
        ...BASE_SNAPSHOT,
        mint: stockAuth.mint,
        symbol: 'NVDAx',
        poolTvlUsd: 2_200_000,
      },
      stockAuth,
      {
        topNonPoolHolderPct: 45,
        top10DistributionPct: 75,
        peakDrawdown4hPct: 1.2,
        sellVolumePct: 52,
        sampledTradesCount: 50,
        anomalousCount: 0,
        gtScore: 78.5,
        holdersSource: 'coingecko_top_holders',
      },
    );
    const authCheck = report.checks.find((c) => c.id === 'authorities');
    expect(authCheck?.status).toBe('safe');
    expect(authCheck?.metricValue).toBe('Tokenized Stock');
    expect(report.overall).toBe('safe');

    const tight = computeRwaSpread(meta, 134.39, 133.86);
    expect(tight?.spreadStatus).toBe('tight');
    expect(tight?.spreadPct).toBeCloseTo(0.396, 2);

    const moderate = computeRwaSpread(meta, 136.5, 133.86);
    expect(moderate?.spreadStatus).toBe('moderate');

    const wide = computeRwaSpread(meta, 140.0, 133.86);
    expect(wide?.spreadStatus).toBe('wide');

    expect(computeRwaSpread(meta, 134.0, null)).toBeNull();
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

  test('appends 2 extra forensics checks when forensicsExtra is provided', () => {
    const baseReport = evaluateTokenSafety(BASE_SNAPSHOT, SAFE_AUTH, {
      topNonPoolHolderPct: 30.6,
      top10DistributionPct: 52,
      peakDrawdown4hPct: 1.4,
      sellVolumePct: 68,
      sampledTradesCount: 100,
      anomalousCount: 0,
      gtScore: 90,
      holdersSource: 'coingecko_top_holders',
    });

    expect(baseReport.checks).toHaveLength(6);
    expect(baseReport.forensicsApplied).toBe(true);
    expect(baseReport.gtScore).toBe(90);
    // Mature blue-chip SOL is protected from custody false positives
    expect(baseReport.overall).toBe('safe');

    const riskyReport = evaluateTokenSafety(
      { ...BASE_SNAPSHOT, poolAgeDays: 4, poolTvlUsd: 150_000 },
      SAFE_AUTH,
      {
        topNonPoolHolderPct: 55.2,
        top10DistributionPct: 80,
        peakDrawdown4hPct: 58.4,
        sellVolumePct: 85,
        sampledTradesCount: 40,
        anomalousCount: 2,
        gtScore: 40,
        holdersSource: 'coingecko_top_holders',
      },
    );

    expect(riskyReport.checks).toHaveLength(6);
    expect(riskyReport.overall).toBe('danger');
    expect(
      riskyReport.checks.find((c) => c.id === 'holderConcentration')?.status,
    ).toBe('danger');
    expect(riskyReport.checks.find((c) => c.id === 'recentDump')?.status).toBe(
      'danger',
    );
  });
});
