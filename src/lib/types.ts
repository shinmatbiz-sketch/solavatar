/** Normalized transaction record (from Helius Enhanced Transactions API). */
export interface TxRecord {
  signature: string;
  /** Unix seconds */
  timestamp: number;
  /** Helius enhanced type, e.g. "SWAP", "NFT_SALE", "TRANSFER", "STAKE_DELEGATE" */
  type: string;
  /** e.g. "JUPITER", "MAGIC_EDEN", "SYSTEM_PROGRAM" */
  source: string;
  /** Fee in lamports */
  fee: number;
  programIds: string[];
}

export interface WalletMetrics {
  txCount: number;
  swapCount: number;
  nftTradeCount: number;
  stakeCount: number;
  /** Unix seconds of the oldest tx, or null when no txs */
  firstTxTimestamp: number | null;
  walletAgeDays: number;
  uniquePrograms: number;
  /** Distinct UTC days with at least one tx */
  activeDays: number;
  byType: Record<string, number>;
  bySource: Record<string, number>;
  /** Sorted ascending, month formatted "YYYY-MM" */
  monthly: { month: string; count: number }[];
}

export type StageName =
  | 'novice'
  | 'expert'
  | 'master'
  | 'hyper'
  | 'legend'
  | 'mythic'
  | 'ancient';

export type Stage = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type Rarity = 'common' | 'rare' | 'epic' | 'legend';

/**
 * Stats are raw log scores with no upper cap: 100 ≈ the ×1 saturation point
 * of the original 4-stage design; every +100 is a "limit break" (★).
 */
export interface WalletStats {
  level: number;
  /** ちから — DeFi/swap activity */
  strength: number;
  /** みりょく — NFT activity */
  charm: number;
  /** たいりょく — staking activity */
  vitality: number;
  /** ちえ — wallet age */
  wisdom: number;
  /** こうきしん — program diversity */
  curiosity: number;
  /** Average of the five raw stats (realistic max ≈ 230) */
  total: number;
  stage: Stage;
  stageName: StageName;
  rarity: Rarity;
  rarityLabel: string;
  primaryStat: 'strength' | 'charm' | 'vitality' | 'wisdom' | 'curiosity';
}
