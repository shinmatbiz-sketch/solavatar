import type { DataSourceMode } from '../coingecko';

export type VerdictType =
  | 'FRESH_POOL_RUG'
  | 'WHALE_DUMP'
  | 'AUTHORITY_TRAP'
  | 'INNOCENT_DIP';

export type ClueSeverity = 'safe' | 'caution' | 'danger';

export interface OhlcvCandle {
  timestamp: number; // unix seconds
  open: number;
  high: number;
  low: number;
  close: number;
  volumeUsd: number;
}

export interface PoolSnapshot {
  poolAddress: string;
  poolName: string;
  dex: string;
  baseSymbol: string;
  quoteSymbol: string;
  baseMint: string;
  quoteMint: string;
  priceUsd: number;
  tvlUsd: number;
  volume24hUsd: number;
  fdvUsd: number | null;
  priceChange24hPct: number;
  poolCreatedAt: string | null;
  poolAgeHours: number | null;
  buys24h: number;
  sells24h: number;
}

export interface TradeSample {
  timestamp: string;
  kind: 'buy' | 'sell';
  volumeUsd: number;
  traderShort: string;
  txHash: string;
}

export interface TradeSummary {
  totalSampled: number;
  buyCount: number;
  sellCount: number;
  sellCountPct: number;
  buyVolumeUsd: number;
  sellVolumeUsd: number;
  sellVolumePct: number;
  largestSellUsd: number;
  anomalousCount: number;
  notableTrades: TradeSample[];
}

export interface TokenHolderEntry {
  rank: number;
  address: string;
  label: string | null;
  percentage: number;
  valueUsd: number;
  isLiquidityPool: boolean;
}

export interface TokenInfoMeta {
  mint: string;
  name: string;
  symbol: string;
  imageUrl: string | null;
  gtScore: number | null;
  gtScoreDetails: Record<string, number> | null;
  holdersCount: number | null;
  top10DistributionPct: number | null;
  developerHoldingPct: number | null;
  cgMintAuthority: string | null;
  cgFreezeAuthority: string | null;
  isHoneypot: boolean | null;
}

export interface HolderConcentration {
  source: 'coingecko_top_holders' | 'solana_rpc' | 'token_info_only';
  topNonPoolHolderPct: number | null;
  top5NonPoolPct: number | null;
  entries: TokenHolderEntry[];
}

export interface MintAuthorityAudit {
  mint: string;
  isKnownStablecoin: boolean;
  isKnownWrappedAsset?: boolean;
  isKnownTokenizedStock?: boolean;
  rpcReachable: boolean;
  decimals: number | null;
  supplyFormatted: string | null;
  rawSupply: string | null;
  mintAuthority: string | null;
  freezeAuthority: string | null;
  error?: string;
}

export interface ForensicsEvidence {
  pool: PoolSnapshot;
  candles5m: OhlcvCandle[];
  trades: TradeSummary;
  tokenInfo: TokenInfoMeta;
  holders: HolderConcentration;
  rpcAudit: MintAuthorityAudit;
}

export interface ClueHighlight {
  clueId: 'chart' | 'trades' | 'suspect';
  severity: ClueSeverity;
  headline: string;
  bullets: string[];
}

export interface CaseVerdictEvaluation {
  verdict: VerdictType;
  primaryReason: string;
  secondarySignals: string[];
  lesson: string;
  peakDrawdownPct: number;
  clueHighlights: {
    chart: ClueHighlight;
    trades: ClueHighlight;
    suspect: ClueHighlight;
  };
}

export interface CaseFile {
  caseId: string;
  caseNumber: number;
  codename: string;
  difficulty: 'ROOKIE' | 'DETECTIVE' | 'VETERAN';
  evidence: {
    dexLabel: string;
    tvlUsd: number;
    volume24hUsd: number;
    poolAgeHours: number | null;
    priceChange24hPct: number;
    peakDrawdown4hPct: number;
    candles5m: OhlcvCandle[];
    trades: TradeSummary;
    gtScore: number | null;
    holdersCount: number | null;
    top10DistributionPct: number | null;
    topNonPoolHolderPct: number | null;
    top5NonPoolPct: number | null;
    developerHoldingPct: number | null;
    holdersSource: HolderConcentration['source'];
    mintAuthorityActive: boolean;
    freezeAuthorityActive: boolean;
    isKnownStablecoin: boolean;
    rpcVerified: boolean;
    clueHighlights: CaseVerdictEvaluation['clueHighlights'];
  };
  reveal: {
    verdict: VerdictType;
    tokenName: string;
    tokenSymbol: string;
    tokenMint: string;
    tokenImageUrl: string | null;
    poolAddress: string;
    poolName: string;
    dex: string;
    priceUsd: number;
    primaryReason: string;
    secondarySignals: string[];
    lesson: string;
    geckoTerminalUrl: string;
    solscanTokenUrl: string;
  };
}

export interface DailyCasesResponse {
  dateKey: string;
  dataSource: DataSourceMode;
  cases: CaseFile[];
  generatedAt: string;
}

export interface TokenForensicsExtra {
  topNonPoolHolderPct: number | null;
  top10DistributionPct: number | null;
  peakDrawdown4hPct: number;
  sellVolumePct: number;
  sampledTradesCount: number;
  anomalousCount: number;
  gtScore: number | null;
  holdersSource: HolderConcentration['source'];
}

export interface LocalDetectiveStats {
  totalSolved: number;
  totalPlayed: number;
  bestDailyScore: number;
  currentStreak: number;
  lastClearedDate: string | null;
}
