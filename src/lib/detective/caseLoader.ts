import { inspectSolanaMintAuthorities, type MintAuthorityInfo } from '../coingecko';
import {
  fetchPoolOhlcv5m,
  fetchPoolTrades,
  fetchTokenInfo,
  fetchTokenTopHolders,
  fetchTopHoldersViaRpc,
} from './coingeckoForensics';
import { buildCaseFile, computeDrawdownFromPeak } from './forensicsEngine';
import type {
  CaseFile,
  ForensicsEvidence,
  MintAuthorityAudit,
  PoolSnapshot,
  TokenForensicsExtra,
} from './types';

function toMintAudit(auth: MintAuthorityInfo): MintAuthorityAudit {
  return {
    mint: auth.mint,
    isKnownStablecoin: auth.isKnownStablecoin,
    isKnownWrappedAsset: auth.isKnownWrappedAsset,
    isKnownTokenizedStock: auth.isKnownTokenizedStock,
    rpcReachable: auth.rpcReachable,
    decimals: auth.decimals,
    supplyFormatted: auth.supplyFormatted,
    rawSupply: auth.rawSupply ?? null,
    mintAuthority: auth.mintAuthority,
    freezeAuthority: auth.freezeAuthority,
    error: auth.error,
  };
}

export async function assembleCaseFromPool(
  pool: PoolSnapshot,
  caseNumber: number,
): Promise<CaseFile> {
  const [candles5m, trades, tokenInfo, cgHolders, authInfo] = await Promise.all([
    fetchPoolOhlcv5m(pool.poolAddress, 48).catch(() => []),
    fetchPoolTrades(pool.poolAddress).catch(() => ({
      totalSampled: 0,
      buyCount: 0,
      sellCount: 0,
      sellCountPct: 0,
      buyVolumeUsd: 0,
      sellVolumeUsd: 0,
      sellVolumePct: 0,
      largestSellUsd: 0,
      anomalousCount: 0,
      notableTrades: [],
    })),
    fetchTokenInfo(pool.baseMint).catch(() => ({
      mint: pool.baseMint,
      name: pool.baseSymbol,
      symbol: pool.baseSymbol,
      imageUrl: null,
      gtScore: null,
      gtScoreDetails: null,
      holdersCount: null,
      top10DistributionPct: null,
      developerHoldingPct: null,
      cgMintAuthority: null,
      cgFreezeAuthority: null,
      isHoneypot: null,
    })),
    fetchTokenTopHolders(pool.baseMint, pool.poolAddress),
    inspectSolanaMintAuthorities(pool.baseMint),
  ]);

  const rpcAudit = toMintAudit(authInfo);

  let holders = cgHolders;
  if (!holders) {
    holders = await fetchTopHoldersViaRpc(
      pool.baseMint,
      rpcAudit.rawSupply,
      pool.poolAddress,
    );
  }
  if (!holders) {
    holders = {
      source: 'token_info_only',
      topNonPoolHolderPct: null,
      top5NonPoolPct: null,
      entries: [],
    };
  }

  const evidence: ForensicsEvidence = {
    pool,
    candles5m,
    trades,
    tokenInfo,
    holders,
    rpcAudit,
  };

  return buildCaseFile(caseNumber, evidence);
}

export async function fetchPoolForensicsExtra(
  mint: string,
  poolAddress: string,
  rawSupply: string | null | undefined,
): Promise<TokenForensicsExtra> {
  const [candles5m, trades, tokenInfo, cgHolders] = await Promise.all([
    fetchPoolOhlcv5m(poolAddress, 48).catch(() => []),
    fetchPoolTrades(poolAddress).catch(() => ({
      totalSampled: 0,
      buyCount: 0,
      sellCount: 0,
      sellCountPct: 0,
      buyVolumeUsd: 0,
      sellVolumeUsd: 0,
      sellVolumePct: 0,
      largestSellUsd: 0,
      anomalousCount: 0,
      notableTrades: [],
    })),
    fetchTokenInfo(mint).catch(() => ({
      mint,
      name: '',
      symbol: '',
      imageUrl: null,
      gtScore: null,
      gtScoreDetails: null,
      holdersCount: null,
      top10DistributionPct: null,
      developerHoldingPct: null,
      cgMintAuthority: null,
      cgFreezeAuthority: null,
      isHoneypot: null,
    })),
    fetchTokenTopHolders(mint, poolAddress),
  ]);

  let holders = cgHolders;
  if (!holders) {
    holders = await fetchTopHoldersViaRpc(mint, rawSupply ?? null, poolAddress);
  }

  return {
    topNonPoolHolderPct: holders?.topNonPoolHolderPct ?? null,
    top10DistributionPct: tokenInfo.top10DistributionPct,
    peakDrawdown4hPct: computeDrawdownFromPeak(candles5m),
    sellVolumePct: trades.sellVolumePct,
    sampledTradesCount: trades.totalSampled,
    anomalousCount: trades.anomalousCount,
    gtScore: tokenInfo.gtScore,
    holdersSource: holders?.source ?? 'token_info_only',
  };
}
