/**
 * Deterministic demo wallet histories so the app works without a Helius key.
 */
import type { TxRecord } from './types';

const DAY = 86_400;
/** Fixed "now" anchor so demo data is stable across runs. */
const ANCHOR = Math.floor(Date.parse('2026-07-01T00:00:00Z') / 1000);

interface DemoProfile {
  label: string;
  txCount: number;
  ageDays: number;
  /** Weighted tx type pool: [type, source, programId, weight] */
  pool: [string, string, string, number][];
}

const PROGRAMS = {
  system: '11111111111111111111111111111111',
  token: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
  jupiter: 'JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4',
  tensor: 'TSWAPaqyCSx2KABk68Shruf4rp7CxcNi8hAsbdwmHbN',
  magicEden: 'M2mx93ekt1fmXSVkTrUL9xVFHkmME8HTUi5Cyc5aF7K',
  stake: 'Stake11111111111111111111111111111111111111',
  raydium: '675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8',
  drift: 'dRiftyHA39MWEi3m9aunc5MzRF1JYuBsbn6VPcn33UH',
  marinade: 'MarBmsSgKXdrN1egZf5sqe1TMai9K1rChYNDJgjq7aD',
};

export const DEMO_PROFILES: Record<string, DemoProfile> = {
  'demo:newbie': {
    label: 'はじめたばかりのウォレット',
    txCount: 18,
    ageDays: 21,
    pool: [
      ['TRANSFER', 'SYSTEM_PROGRAM', PROGRAMS.system, 6],
      ['SWAP', 'JUPITER', PROGRAMS.jupiter, 2],
      ['UNKNOWN', 'SOLANA_PROGRAM_LIBRARY', PROGRAMS.token, 2],
    ],
  },
  'demo:degen': {
    label: 'DeFi・NFTを駆け回るデゲン',
    txCount: 420,
    ageDays: 400,
    pool: [
      ['SWAP', 'JUPITER', PROGRAMS.jupiter, 5],
      ['SWAP', 'RAYDIUM', PROGRAMS.raydium, 3],
      ['NFT_SALE', 'TENSOR', PROGRAMS.tensor, 2],
      ['NFT_MINT', 'MAGIC_EDEN', PROGRAMS.magicEden, 1],
      ['NFT_LISTING', 'TENSOR', PROGRAMS.tensor, 1],
      ['TRANSFER', 'SYSTEM_PROGRAM', PROGRAMS.system, 3],
      ['UNKNOWN', 'DRIFT', PROGRAMS.drift, 2],
    ],
  },
  'demo:og': {
    label: '2021年からの古参ホルダー',
    txCount: 160,
    ageDays: 1700,
    pool: [
      ['TRANSFER', 'SYSTEM_PROGRAM', PROGRAMS.system, 4],
      ['STAKE_DELEGATE', 'STAKE_PROGRAM', PROGRAMS.stake, 2],
      ['STAKE_DELEGATE', 'MARINADE', PROGRAMS.marinade, 1],
      ['SWAP', 'JUPITER', PROGRAMS.jupiter, 2],
      ['NFT_SALE', 'MAGIC_EDEN', PROGRAMS.magicEden, 1],
    ],
  },
};

/**
 * Whale-scale demo expressed as metrics directly — a tx-record array of this
 * size (hundreds of millions) cannot be materialized. Totals land ≈226 →
 * 古代神話種 (stage 7).
 */
import type { WalletMetrics } from './types';

export const DEMO_METRIC_PROFILES: Record<
  string,
  { label: string; metrics: WalletMetrics }
> = {
  'demo:ancient': {
    label: 'いにしえより在りし超クジラ',
    metrics: {
      txCount: 250_000_000,
      swapCount: 126_500_000,
      nftTradeCount: 51_700_000,
      stakeCount: 9_300_000,
      firstTxTimestamp:
        Math.floor(Date.parse('2026-07-01T00:00:00Z') / 1000) - 2000 * 86_400,
      walletAgeDays: 2000,
      uniquePrograms: 800,
      activeDays: 1980,
      byType: {
        SWAP: 126_500_000,
        NFT_SALE: 40_000_000,
        NFT_MINT: 11_700_000,
        STAKE_DELEGATE: 9_300_000,
        TRANSFER: 45_000_000,
        UNKNOWN: 17_500_000,
      },
      bySource: {
        JUPITER: 100_000_000,
        RAYDIUM: 26_500_000,
        TENSOR: 40_000_000,
        MAGIC_EDEN: 11_700_000,
        SYSTEM_PROGRAM: 45_000_000,
      },
      monthly: [
        { month: '2025-08', count: 18_000_000 },
        { month: '2025-09', count: 19_500_000 },
        { month: '2025-10', count: 21_000_000 },
        { month: '2025-11', count: 20_000_000 },
        { month: '2025-12', count: 22_500_000 },
        { month: '2026-01', count: 21_500_000 },
        { month: '2026-02', count: 23_000_000 },
        { month: '2026-03', count: 24_000_000 },
        { month: '2026-04', count: 22_000_000 },
        { month: '2026-05', count: 25_000_000 },
        { month: '2026-06', count: 26_500_000 },
      ],
    },
  },
};

export function isDemoAddress(address: string): boolean {
  return address in DEMO_PROFILES || address in DEMO_METRIC_PROFILES;
}

/** Fixed demo USD/JPY rate so demo pages are stable. */
export const DEMO_USD_JPY = 155.2;

import type { TokenHolding } from './tokens';

const DEMO_HOLDINGS: Record<string, TokenHolding[]> = {
  'demo:newbie': [
    {
      mint: 'native',
      symbol: 'SOL',
      name: 'Solana',
      amount: 0.42,
      priceUsd: 152.3,
      valueUsd: 63.97,
      logo: null,
      change4hPct: 1.2,
    },
  ],
  'demo:degen': [
    {
      mint: 'native',
      symbol: 'SOL',
      name: 'Solana',
      amount: 12.35,
      priceUsd: 152.3,
      valueUsd: 1880.9,
      logo: null,
      change4hPct: 1.2,
    },
    {
      mint: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN',
      symbol: 'JUP',
      name: 'Jupiter',
      amount: 2405,
      priceUsd: 0.82,
      valueUsd: 1972.1,
      logo: null,
      change4hPct: -3.4,
    },
    {
      mint: 'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm',
      symbol: 'WIF',
      name: 'dogwifhat',
      amount: 310.5,
      priceUsd: 1.94,
      valueUsd: 602.4,
      logo: null,
      change4hPct: 8.7,
    },
    {
      mint: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263',
      symbol: 'BONK',
      name: 'Bonk',
      amount: 12_400_000,
      priceUsd: 0.0000221,
      valueUsd: 274.0,
      logo: null,
      change4hPct: -0.8,
    },
  ],
  'demo:ancient': [
    {
      mint: 'native',
      symbol: 'SOL',
      name: 'Solana',
      amount: 1_250_000,
      priceUsd: 152.3,
      valueUsd: 190_375_000,
      logo: null,
      change4hPct: 1.2,
    },
    {
      mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
      symbol: 'USDC',
      name: 'USD Coin',
      amount: 42_000_000,
      priceUsd: 1.0,
      valueUsd: 42_000_000,
      logo: null,
      change4hPct: 0.0,
    },
    {
      mint: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN',
      symbol: 'JUP',
      name: 'Jupiter',
      amount: 9_800_000,
      priceUsd: 0.82,
      valueUsd: 8_036_000,
      logo: null,
      change4hPct: -3.4,
    },
  ],
  'demo:og': [
    {
      mint: 'native',
      symbol: 'SOL',
      name: 'Solana',
      amount: 84.2,
      priceUsd: 152.3,
      valueUsd: 12_823.7,
      logo: null,
      change4hPct: 1.2,
    },
    {
      mint: 'mSoLzYCxHdYgdzU16g5QSh3i5K3z3KZK7ytfqcJm7So',
      symbol: 'mSOL',
      name: 'Marinade staked SOL',
      amount: 22.1,
      priceUsd: 186.4,
      valueUsd: 4119.4,
      logo: null,
      change4hPct: 1.1,
    },
    {
      mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
      symbol: 'USDC',
      name: 'USD Coin',
      amount: 1520.55,
      priceUsd: 1.0,
      valueUsd: 1520.55,
      logo: null,
      change4hPct: 0.0,
    },
  ],
};

export function getDemoHoldings(address: string): TokenHolding[] {
  return DEMO_HOLDINGS[address] ?? [];
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeDemoHistory(address: string): TxRecord[] {
  const profile = DEMO_PROFILES[address];
  if (!profile) return [];

  const rand = mulberry32(
    [...address].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7),
  );
  const weighted: [string, string, string][] = profile.pool.flatMap(
    ([type, source, programId, weight]) =>
      Array.from({ length: weight }, () => [type, source, programId] as [string, string, string]),
  );

  const txs: TxRecord[] = [];
  for (let i = 0; i < profile.txCount; i++) {
    const [type, source, programId] =
      weighted[Math.floor(rand() * weighted.length)];
    // Spread txs across the wallet's lifetime, denser toward the present.
    const ageFraction = Math.pow(rand(), 1.6);
    const timestamp = ANCHOR - Math.floor(ageFraction * profile.ageDays * DAY);
    txs.push({
      signature: `demo-${address}-${i}`,
      timestamp,
      type,
      source,
      fee: 5000,
      programIds: [programId, PROGRAMS.system],
    });
  }
  // Pin the oldest tx to the profile age so wallet age is stable.
  if (txs.length > 0) {
    txs[txs.length - 1] = {
      ...txs[txs.length - 1],
      timestamp: ANCHOR - profile.ageDays * DAY,
    };
  }
  return txs.sort((a, b) => b.timestamp - a.timestamp);
}
