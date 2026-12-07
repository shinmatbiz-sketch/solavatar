import type { MintAuthorityInfo, TokenOnchainSnapshot } from './coingecko';
import type { TokenForensicsExtra } from './detective/types';

export type SafetySignal = 'safe' | 'caution' | 'danger';
export type AvatarMood = 'happy' | 'careful' | 'alert';

export interface SafetyCheckItem {
  id:
    | 'liquidity'
    | 'poolAge'
    | 'tradeBalance'
    | 'authorities'
    | 'holderConcentration'
    | 'recentDump';
  status: SafetySignal;
  metricValue: string;
}

export interface TokenSafetyReport {
  overall: SafetySignal;
  avatarMood: AvatarMood;
  buyRatioPct: number | null;
  gtScore?: number | null;
  forensicsApplied?: boolean;
  checks: SafetyCheckItem[];
}

export interface QuickBuyEstimate {
  usdAmount: number;
  estimatedTokens: number;
  poolImpactPct: number;
  impactLevel: 'low' | 'medium' | 'high';
}

export function evaluateTokenSafety(
  snapshot: TokenOnchainSnapshot,
  auth: MintAuthorityInfo,
  forensicsExtra?: TokenForensicsExtra,
): TokenSafetyReport {
  const checks: SafetyCheckItem[] = [];

  // 1. Liquidity (how easy is it to buy/sell without steep slippage?)
  let liqStatus: SafetySignal = 'safe';
  if (snapshot.poolTvlUsd < 100_000) liqStatus = 'danger';
  else if (snapshot.poolTvlUsd < 1_000_000) liqStatus = 'caution';
  checks.push({
    id: 'liquidity',
    status: liqStatus,
    metricValue:
      snapshot.poolTvlUsd >= 1_000_000
        ? `$${(snapshot.poolTvlUsd / 1_000_000).toFixed(2)}M`
        : `$${Math.round(snapshot.poolTvlUsd).toLocaleString('en-US')}`,
  });

  // 2. Pool Age (fresh pools < 3 days carry elevated rug risk)
  let ageStatus: SafetySignal = 'caution';
  let ageLabel = 'Unknown';
  if (snapshot.poolAgeDays !== null) {
    if (snapshot.poolAgeDays < 3) {
      ageStatus = 'danger';
      ageLabel = `${snapshot.poolAgeDays.toFixed(1)}d`;
    } else if (snapshot.poolAgeDays < 30) {
      ageStatus = 'caution';
      ageLabel = `${Math.floor(snapshot.poolAgeDays)}d`;
    } else {
      ageStatus = 'safe';
      ageLabel = `${Math.floor(snapshot.poolAgeDays)}d`;
    }
  }
  checks.push({
    id: 'poolAge',
    status: ageStatus,
    metricValue: ageLabel,
  });

  // 3. 24h Trade Balance (Buys vs Sells)
  const totalTx = snapshot.buys24h + snapshot.sells24h;
  const buyRatioPct = totalTx > 0 ? (snapshot.buys24h / totalTx) * 100 : null;
  let tradeStatus: SafetySignal = 'caution';
  let tradeLabel = 'No recent trades';
  if (buyRatioPct !== null) {
    tradeLabel = `${buyRatioPct.toFixed(0)}% buys`;
    if (buyRatioPct < 30 || buyRatioPct > 88) {
      tradeStatus = 'danger';
    } else if (buyRatioPct >= 40 && buyRatioPct <= 75) {
      tradeStatus = 'safe';
    } else {
      tradeStatus = 'caution';
    }
  }
  checks.push({
    id: 'tradeBalance',
    status: tradeStatus,
    metricValue: tradeLabel,
  });

  // 4. Solana On-Chain Mint & Freeze Authority
  let authStatus: SafetySignal = 'caution';
  let authLabel = 'RPC unavailable';
  if (auth.rpcReachable) {
    if (auth.isKnownStablecoin) {
      authStatus = 'safe';
      authLabel = 'Dollar Coin';
    } else if (auth.isKnownWrappedAsset) {
      authStatus = 'safe';
      authLabel = 'Wrapped Asset';
    } else if (auth.isKnownTokenizedStock) {
      authStatus = 'safe';
      authLabel = 'Tokenized Stock';
    } else if (auth.mintAuthority || auth.freezeAuthority) {
      authStatus = 'danger';
      authLabel =
        auth.mintAuthority && auth.freezeAuthority
          ? 'Both ON'
          : auth.mintAuthority
            ? 'Print ON'
            : 'Freeze ON';
    } else {
      authStatus = 'safe';
      authLabel = 'Both OFF';
    }
  }
  checks.push({
    id: 'authorities',
    status: authStatus,
    metricValue: authLabel,
  });

  // Optional 5 & 6: Deep forensics checks from Rug Detective engine
  if (forensicsExtra) {
    const isTrustedIssuer =
      auth.isKnownStablecoin ||
      Boolean(auth.isKnownWrappedAsset) ||
      Boolean(auth.isKnownTokenizedStock);
    const mintActive = !isTrustedIssuer && Boolean(auth.mintAuthority);
    const freezeActive = !isTrustedIssuer && Boolean(auth.freezeAuthority);
    const isBlueChip =
      (snapshot.poolAgeDays ?? 0) >= 30 &&
      snapshot.poolTvlUsd >= (isTrustedIssuer ? 1_000_000 : 2_000_000) &&
      (isTrustedIssuer ||
        forensicsExtra.gtScore === null ||
        forensicsExtra.gtScore >= 80) &&
      !mintActive &&
      !freezeActive &&
      forensicsExtra.peakDrawdown4hPct < 20 &&
      snapshot.change24hPct > -25;

    const top1 = forensicsExtra.topNonPoolHolderPct;
    const top10 = forensicsExtra.top10DistributionPct;
    let holderStatus: SafetySignal = 'caution';
    let holderMetric = 'Unknown';
    if (top1 !== null || top10 !== null) {
      holderMetric =
        top1 !== null ? `Top1 ${top1.toFixed(1)}%` : `Top10 ${top10!.toFixed(1)}%`;
      if (!isBlueChip && top1 !== null && top1 >= 40) {
        holderStatus = 'danger';
      } else if (
        !isBlueChip &&
        ((top1 !== null && top1 >= 25) || (top10 !== null && top10 >= 65))
      ) {
        holderStatus = 'caution';
      } else {
        holderStatus = 'safe';
      }
    }
    checks.push({
      id: 'holderConcentration',
      status: holderStatus,
      metricValue: holderMetric,
    });

    const dd = forensicsExtra.peakDrawdown4hPct;
    const anom = forensicsExtra.anomalousCount;
    const sellPct = forensicsExtra.sellVolumePct;
    const sampled = forensicsExtra.sampledTradesCount;
    let dumpStatus: SafetySignal = 'safe';
    if (dd >= 45 || anom >= 2) {
      dumpStatus = 'danger';
    } else if (dd >= 20 || (!isBlueChip && sampled >= 10 && sellPct >= 68)) {
      dumpStatus = 'caution';
    }
    checks.push({
      id: 'recentDump',
      status: dumpStatus,
      metricValue: `-${dd.toFixed(1)}% (4h)`,
    });
  }

  let overall: SafetySignal = 'safe';
  if (checks.some((c) => c.status === 'danger')) {
    overall = 'danger';
  } else if (checks.some((c) => c.status === 'caution')) {
    overall = 'caution';
  }

  const avatarMood: AvatarMood =
    overall === 'safe' ? 'happy' : overall === 'caution' ? 'careful' : 'alert';

  return {
    overall,
    avatarMood,
    buyRatioPct,
    gtScore: forensicsExtra?.gtScore ?? null,
    forensicsApplied: Boolean(forensicsExtra),
    checks,
  };
}

export function estimateQuickBuy(
  amountFiat: number,
  fiatPerUsd: number,
  tokenPriceUsd: number,
  poolTvlUsd: number,
): QuickBuyEstimate {
  const safeFiat = Math.max(0, amountFiat);
  const rate = fiatPerUsd > 0 ? fiatPerUsd : 1;
  const usdAmount = safeFiat / rate;
  const estimatedTokens = tokenPriceUsd > 0 ? usdAmount / tokenPriceUsd : 0;
  const poolImpactPct = poolTvlUsd > 0 ? (usdAmount / poolTvlUsd) * 100 : 100;

  let impactLevel: QuickBuyEstimate['impactLevel'] = 'low';
  if (poolImpactPct >= 2) impactLevel = 'high';
  else if (poolImpactPct >= 0.5) impactLevel = 'medium';

  return { usdAmount, estimatedTokens, poolImpactPct, impactLevel };
}
