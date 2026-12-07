import type {
  CaseFile,
  CaseVerdictEvaluation,
  ClueHighlight,
  ForensicsEvidence,
  OhlcvCandle,
  VerdictType,
} from './types';

const CODENAMES = [
  'OPERATION BLACKOUT',
  'CASE SILENT EXIT',
  'FILE NEON MIRAGE',
  'DOSSIER PHANTOM DRAIN',
  'PROTOCOL GLASS FLOOR',
  'SIGNAL CRIMSON TIDE',
];

function fmtUsd(v: number): string {
  if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(2)}M`;
  if (v >= 1_000) return `$${Math.round(v).toLocaleString('en-US')}`;
  return `$${v.toFixed(2)}`;
}

export function computeDrawdownFromPeak(candles: OhlcvCandle[]): number {
  if (candles.length < 2) return 0;
  let peak = candles[0].high > 0 ? candles[0].high : candles[0].close;
  let maxDd = 0;
  for (const c of candles) {
    const high = c.high > 0 ? c.high : c.close;
    if (high > peak) peak = high;
    if (peak > 0 && c.close > 0) {
      const dd = ((peak - c.close) / peak) * 100;
      if (dd > maxDd) maxDd = dd;
    }
  }
  return Math.max(0, maxDd);
}

export function classifyCase(evidence: ForensicsEvidence): CaseVerdictEvaluation {
  const { pool, candles5m, trades, tokenInfo, holders, rpcAudit } = evidence;
  const peakDrawdownPct = computeDrawdownFromPeak(candles5m);

  const isTrustedIssuer =
    rpcAudit.isKnownStablecoin ||
    Boolean(rpcAudit.isKnownWrappedAsset) ||
    Boolean(rpcAudit.isKnownTokenizedStock);
  const mintActive =
    !isTrustedIssuer &&
    Boolean(rpcAudit.mintAuthority || tokenInfo.cgMintAuthority);
  const freezeActive =
    !isTrustedIssuer &&
    Boolean(rpcAudit.freezeAuthority || tokenInfo.cgFreezeAuthority);
  const isHoneypot = tokenInfo.isHoneypot === true;
  const lowGtScore = tokenInfo.gtScore !== null && tokenInfo.gtScore < 45;

  const isFresh = pool.poolAgeHours !== null && pool.poolAgeHours <= 72;
  const isMature = pool.poolAgeHours !== null && pool.poolAgeHours >= 24 * 30;
  const isThinTvl = pool.tvlUsd < 50_000;
  const isSevereCrash = peakDrawdownPct >= 45 || pool.priceChange24hPct <= -45;
  const isBlueChipHealthy =
    isMature &&
    pool.tvlUsd >= (isTrustedIssuer ? 1_000_000 : 2_000_000) &&
    (isTrustedIssuer ||
      tokenInfo.gtScore === null ||
      tokenInfo.gtScore >= 80) &&
    !mintActive &&
    !freezeActive &&
    !isHoneypot &&
    peakDrawdownPct < 20 &&
    pool.priceChange24hPct > -25;

  const top1NonPool = holders.topNonPoolHolderPct;
  const top10Pct = tokenInfo.top10DistributionPct;
  const isWhaleConcentrated =
    (top1NonPool !== null && top1NonPool >= 25) ||
    (top10Pct !== null && top10Pct >= 50) ||
    (tokenInfo.developerHoldingPct !== null && tokenInfo.developerHoldingPct >= 15);
  const isSellHeavy =
    trades.totalSampled >= 10 &&
    (trades.sellCountPct >= 62 || trades.sellVolumePct >= 68);

  const secondarySignals: string[] = [];
  if (mintActive) {
    secondarySignals.push(
      'Print More Coins switch is still ON (creator can print unlimited supply).',
    );
  }
  if (freezeActive) {
    secondarySignals.push(
      'Freeze Wallets switch is still ON (creator can block holders from selling).',
    );
  }
  if (isHoneypot) {
    secondarySignals.push(
      'Coin flagged as a selling trap where normal buyers cannot cash out.',
    );
  }
  if (isFresh && pool.poolAgeHours !== null) {
    secondarySignals.push(
      `Brand-new coin pool (only ${pool.poolAgeHours.toFixed(1)} hours old).`,
    );
  }
  if (isThinTvl) {
    secondarySignals.push(`Very little cash in the pool (${fmtUsd(pool.tvlUsd)}).`);
  }
  if (isSevereCrash) {
    secondarySignals.push(
      `Sudden price crash (-${peakDrawdownPct.toFixed(1)}% in the last 4 hours).`,
    );
  }
  if (top1NonPool !== null && top1NonPool >= 25) {
    secondarySignals.push(`One single wallet owns ${top1NonPool.toFixed(1)}% of all coins.`);
  } else if (top10Pct !== null && top10Pct >= 50) {
    secondarySignals.push(`Just 10 wallets own ${top10Pct.toFixed(1)}% of all coins.`);
  }
  if (isSellHeavy) {
    secondarySignals.push(
      `Most recent trades are cash-outs (${trades.sellCountPct.toFixed(0)}% sell trades / ${trades.sellVolumePct.toFixed(0)}% sell money).`,
    );
  }
  if (lowGtScore && tokenInfo.gtScore !== null) {
    secondarySignals.push(`Low coin safety score (${tokenInfo.gtScore.toFixed(1)} / 100).`);
  }

  let verdict: VerdictType;
  let primaryReason: string;
  let lesson: string;

  if (mintActive || freezeActive || isHoneypot) {
    verdict = 'AUTHORITY_TRAP';
    primaryReason = isHoneypot
      ? 'Safety checks flagged a trap that stops normal buyers from selling.'
      : `The creator left a risky switch ON (${mintActive ? 'Print More Coins' : ''}${mintActive && freezeActive ? ' & ' : ''}${freezeActive ? 'Freeze Wallets' : ''}).`;
    lesson =
      "Always check that both 'Print Coins' and 'Freeze Wallets' switches are OFF before buying a coin.";
  } else if (isFresh && (isSevereCrash || isThinTvl)) {
    verdict = 'FRESH_POOL_RUG';
    primaryReason = `This coin is only ${pool.poolAgeHours?.toFixed(1)} hours old and has ${
      isSevereCrash
        ? `already crashed -${peakDrawdownPct.toFixed(1)}%`
        : `only ${fmtUsd(pool.tvlUsd)} of cash in the pool`
    }.`;
    lesson =
      'Coins younger than 3 days (72h) with big drops or tiny pool cash are common traps—wait for them to prove themselves.';
  } else if (
    !isBlueChipHealthy &&
    isWhaleConcentrated &&
    (isSellHeavy || peakDrawdownPct >= 15 || pool.priceChange24hPct < 0)
  ) {
    verdict = 'WHALE_DUMP';
    primaryReason =
      top1NonPool !== null && top1NonPool >= 25
        ? `One big wallet owns ${top1NonPool.toFixed(1)}% of coins while ${trades.sellVolumePct.toFixed(0)}% of recent trade money is people selling.`
        : `A few wallets own most of the coins (${top10Pct?.toFixed(1) ?? 'high'}% in top 10) while sellers are rushing out.`;
    lesson =
      'Check how much the biggest wallet owns—if one holder owns 25%+ and sells, the price crashes fast.';
  } else if (isSellHeavy && !isMature) {
    verdict = 'WHALE_DUMP';
    primaryReason = `Almost everyone is cashing out (${trades.sellVolumePct.toFixed(0)}% sell money) on a young, unproven coin.`;
    lesson =
      'Look at Buying vs. Selling before jumping in—one-sided selling on a new coin often means insiders are dumping.';
  } else if (!isBlueChipHealthy && top1NonPool !== null && top1NonPool >= 40) {
    verdict = 'WHALE_DUMP';
    primaryReason = `One single wallet controls ${top1NonPool.toFixed(1)}% of all coins, so one sell order could wipe out buyers.`;
    lesson =
      'Check the Biggest Single Wallet bar—when one person holds 40%+, they can crash the price anytime.';
  } else if (isFresh) {
    verdict = 'FRESH_POOL_RUG';
    primaryReason = `Brand-new coin (${pool.poolAgeHours?.toFixed(1)}h old) with no long-term safety track record yet.`;
    lesson =
      'Brand-new coins carry high surprise-rug risk even before a crash starts—always check coin age first.';
  } else if (lowGtScore && !isMature) {
    verdict = 'AUTHORITY_TRAP';
    primaryReason = `Low safety score (${tokenInfo.gtScore?.toFixed(1)}/100) on an unproven coin.`;
    lesson =
      'Combine coin age, safety score, and creator switches instead of only looking at the price chart.';
  } else {
    verdict = 'INNOCENT_DIP';
    primaryReason = `Well-established coin (${pool.poolAgeHours ? `${Math.floor(pool.poolAgeHours / 24)}d old` : 'mature'}) with ${fmtUsd(pool.tvlUsd)} in pool cash and all creator switches turned OFF.`;
    lesson =
      'Not every red drop is a scam! Older coins with lots of pool cash and switches turned OFF often just have normal price dips.';
    if (secondarySignals.length === 0) {
      secondarySignals.push(
        'Deep pool cash, long track record, and safe creator switch settings.',
      );
    }
  }

  const chartSeverity =
    isFresh || isSevereCrash ? 'danger' : peakDrawdownPct >= 20 ? 'caution' : 'safe';
  const chartClue: ClueHighlight = {
    clueId: 'chart',
    severity: chartSeverity,
    headline: isFresh
      ? `Pool created ${pool.poolAgeHours?.toFixed(1)}h ago · -${peakDrawdownPct.toFixed(1)}% 4h drop`
      : `Coin age ${pool.poolAgeHours ? `${Math.floor(pool.poolAgeHours / 24)}d` : 'Mature'} · Pool cash ${fmtUsd(pool.tvlUsd)}`,
    bullets: [
      `4h biggest drop: -${peakDrawdownPct.toFixed(1)}%`,
      `24h change: ${pool.priceChange24hPct >= 0 ? '+' : ''}${pool.priceChange24hPct.toFixed(1)}%`,
      `Pool cash: ${fmtUsd(pool.tvlUsd)}`,
    ],
  };

  const tradesSeverity =
    isSellHeavy || trades.anomalousCount > 0
      ? 'danger'
      : trades.sellCountPct >= 55
        ? 'caution'
        : 'safe';
  const tradesClue: ClueHighlight = {
    clueId: 'trades',
    severity: tradesSeverity,
    headline:
      trades.totalSampled > 0
        ? `${trades.sellCountPct.toFixed(0)}% sell trades (${trades.sellVolumePct.toFixed(0)}% sell money)`
        : 'Limited recent trade flow',
    bullets: [
      `Recent swaps: ${trades.buyCount} buys vs ${trades.sellCount} sells`,
      `Biggest single cash-out: ${fmtUsd(trades.largestSellUsd)}`,
      `Extra-large trades flagged: ${trades.anomalousCount}`,
    ],
  };

  const suspectSeverity =
    mintActive || freezeActive || (top1NonPool !== null && top1NonPool >= 25)
      ? 'danger'
      : (top10Pct !== null && top10Pct >= 50) || lowGtScore
        ? 'caution'
        : 'safe';
  const suspectClue: ClueHighlight = {
    clueId: 'suspect',
    severity: suspectSeverity,
    headline:
      mintActive || freezeActive
        ? `Risky creator switch ON (${mintActive ? 'Print Coins' : 'Freeze Wallets'})`
        : top1NonPool !== null
          ? `Biggest wallet: ${top1NonPool.toFixed(1)}% of coins`
          : `Safety score: ${tokenInfo.gtScore !== null ? tokenInfo.gtScore.toFixed(0) : 'N/A'}/100`,
    bullets: [
      `Print More Coins: ${mintActive ? 'ON (DANGER)' : 'OFF (SAFE)'}`,
      `Freeze Wallets: ${freezeActive ? 'ON (DANGER)' : 'OFF (SAFE)'}`,
      `Top 10 wallets share: ${top10Pct !== null ? `${top10Pct.toFixed(1)}%` : 'N/A'}`,
    ],
  };

  return {
    verdict,
    primaryReason,
    secondarySignals,
    lesson,
    peakDrawdownPct,
    clueHighlights: {
      chart: chartClue,
      trades: tradesClue,
      suspect: suspectClue,
    },
  };
}

function hashDateKey(dateKey: string): number {
  let h = 2166136261;
  for (let i = 0; i < dateKey.length; i++) {
    h ^= dateKey.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function selectBalancedDailyCases(
  suspectCases: CaseFile[],
  healthyCases: CaseFile[],
  utcDateKey: string,
): CaseFile[] {
  const seed = hashDateKey(utcDateKey);
  const anomalies = suspectCases.filter((c) => c.reveal.verdict !== 'INNOCENT_DIP');
  const innocents = healthyCases.filter((c) => c.reveal.verdict === 'INNOCENT_DIP');

  const pickedSuspects: CaseFile[] = [];
  if (anomalies.length > 0) {
    const first = anomalies[seed % anomalies.length];
    pickedSuspects.push(first);

    const differentVerdict = anomalies.filter(
      (c) =>
        c.reveal.tokenMint !== first.reveal.tokenMint &&
        c.reveal.tokenSymbol.toUpperCase() !== first.reveal.tokenSymbol.toUpperCase() &&
        c.reveal.verdict !== first.reveal.verdict,
    );
    const fallbackDifferentToken = anomalies.filter(
      (c) =>
        c.reveal.tokenMint !== first.reveal.tokenMint &&
        c.reveal.tokenSymbol.toUpperCase() !== first.reveal.tokenSymbol.toUpperCase(),
    );
    const fallbackDifferentMint = anomalies.filter(
      (c) => c.reveal.tokenMint !== first.reveal.tokenMint,
    );
    const pool2 =
      differentVerdict.length > 0
        ? differentVerdict
        : fallbackDifferentToken.length > 0
          ? fallbackDifferentToken
          : fallbackDifferentMint;
    if (pool2.length > 0) {
      pickedSuspects.push(pool2[seed % pool2.length]);
    }
  }

  const pickedHealthy =
    innocents.length > 0 ? innocents[seed % innocents.length] : null;

  const combined = [
    ...(pickedSuspects[0] ? [pickedSuspects[0]] : []),
    ...(pickedHealthy ? [pickedHealthy] : []),
    ...(pickedSuspects[1] ? [pickedSuspects[1]] : []),
  ];

  if (combined.length < 3) {
    const usedMints = new Set(combined.map((c) => c.reveal.tokenMint));
    const backfillPool = [...healthyCases, ...suspectCases];
    for (const candidate of backfillPool) {
      if (combined.length >= 3) break;
      if (!candidate.reveal.tokenMint || usedMints.has(candidate.reveal.tokenMint)) {
        continue;
      }
      usedMints.add(candidate.reveal.tokenMint);
      combined.push(candidate);
    }
  }

  return combined.map((c, idx) => ({
    ...c,
    caseNumber: idx + 1,
    codename: CODENAMES[idx % CODENAMES.length],
  }));
}

export function buildCaseFile(
  caseNumber: number,
  evidence: ForensicsEvidence,
): CaseFile {
  const evaluation = classifyCase(evidence);
  const { pool, candles5m, trades, tokenInfo, holders, rpcAudit } = evidence;

  const isTrustedIssuer =
    rpcAudit.isKnownStablecoin ||
    Boolean(rpcAudit.isKnownWrappedAsset) ||
    Boolean(rpcAudit.isKnownTokenizedStock);
  const mintActive =
    !isTrustedIssuer &&
    Boolean(rpcAudit.mintAuthority || tokenInfo.cgMintAuthority);
  const freezeActive =
    !isTrustedIssuer &&
    Boolean(rpcAudit.freezeAuthority || tokenInfo.cgFreezeAuthority);

  const codename = CODENAMES[(caseNumber - 1) % CODENAMES.length];
  const difficulty: CaseFile['difficulty'] =
    evaluation.verdict === 'INNOCENT_DIP'
      ? 'DETECTIVE'
      : evaluation.verdict === 'FRESH_POOL_RUG'
        ? 'ROOKIE'
        : 'VETERAN';

  return {
    caseId: pool.poolAddress,
    caseNumber,
    codename,
    difficulty,
    evidence: {
      dexLabel: pool.dex,
      tvlUsd: pool.tvlUsd,
      volume24hUsd: pool.volume24hUsd,
      poolAgeHours: pool.poolAgeHours,
      priceChange24hPct: pool.priceChange24hPct,
      peakDrawdown4hPct: evaluation.peakDrawdownPct,
      candles5m,
      trades,
      gtScore: tokenInfo.gtScore,
      holdersCount: tokenInfo.holdersCount,
      top10DistributionPct: tokenInfo.top10DistributionPct,
      topNonPoolHolderPct: holders.topNonPoolHolderPct,
      top5NonPoolPct: holders.top5NonPoolPct,
      developerHoldingPct: tokenInfo.developerHoldingPct,
      holdersSource: holders.source,
      mintAuthorityActive: mintActive,
      freezeAuthorityActive: freezeActive,
      isKnownStablecoin: rpcAudit.isKnownStablecoin,
      rpcVerified: rpcAudit.rpcReachable,
      clueHighlights: evaluation.clueHighlights,
    },
    reveal: {
      verdict: evaluation.verdict,
      tokenName: tokenInfo.name || pool.baseSymbol,
      tokenSymbol: tokenInfo.symbol || pool.baseSymbol,
      tokenMint: pool.baseMint,
      tokenImageUrl: tokenInfo.imageUrl,
      poolAddress: pool.poolAddress,
      poolName: pool.poolName,
      dex: pool.dex,
      priceUsd: pool.priceUsd,
      primaryReason: evaluation.primaryReason,
      secondarySignals: evaluation.secondarySignals,
      lesson: evaluation.lesson,
      geckoTerminalUrl: `https://www.geckoterminal.com/solana/pools/${pool.poolAddress}?utm_source=solavatar&utm_medium=referral`,
      solscanTokenUrl: `https://solscan.io/token/${pool.baseMint}`,
    },
  };
}

export function scoreInvestigation(
  isCorrect: boolean,
  secondsRemaining: number,
): { points: number; rank: 'Senior Detective' | 'Field Investigator' | 'Rookie' } {
  if (!isCorrect) {
    return { points: 0, rank: 'Rookie' };
  }
  const speedBonus = Math.max(0, Math.min(60, Math.round(secondsRemaining))) * 2;
  const points = 100 + speedBonus;
  const rank =
    points >= 180
      ? 'Senior Detective'
      : points >= 130
        ? 'Field Investigator'
        : 'Rookie';
  return { points, rank };
}
