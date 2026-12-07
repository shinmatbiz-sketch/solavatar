import { formatValue } from './format';
import type { TokenPortfolio } from './portfolio';

export interface WalletDigestSummary {
  totalUsd: number;
  holdingCount: number;
  safeCount: number;
  cautionCount: number;
  dangerCount: number;
  topHolding: { symbol: string; name: string; sharePct: number } | null;
  bestMover: { symbol: string; changePct: number } | null;
  worstMover: { symbol: string; changePct: number } | null;
  realizedPnlUsd: number | null;
  unrealizedPnlUsd: number | null;
  headline: string;
  bullets: string[];
  shareText: string;
}

function formatSignedValue(
  usd: number,
  usdJpy: number | null,
): string {
  const prefix = usd >= 0 ? '+' : '-';
  return `${prefix}${formatValue(Math.abs(usd), usdJpy)}`;
}

/**
 * Build a plain-language Weekly Wallet Digest note summarizing portfolio value,
 * top holding share, biggest price movers, PnL, and liquidity safety counts.
 */
export function buildWalletDigest(
  portfolio: TokenPortfolio,
  locale: 'ja' | 'en',
  addressLabel: string,
): WalletDigestSummary {
  const { holdings, usdJpy, walletPnl } = portfolio;
  const effectiveJpy = locale === 'en' ? null : usdJpy;
  const holdingCount = holdings.length;
  const totalUsd = holdings.reduce((s, h) => s + (h.valueUsd ?? 0), 0);
  const safeCount = holdings.filter((h) => h.liquiditySignal === 'safe').length;
  const cautionCount = holdings.filter(
    (h) => h.liquiditySignal === 'caution',
  ).length;
  const dangerCount = holdings.filter(
    (h) => h.liquiditySignal === 'danger',
  ).length;

  const realizedPnlUsd = walletPnl ? walletPnl.totalRealizedPnlUsd : null;
  const unrealizedPnlUsd = walletPnl ? walletPnl.totalUnrealizedPnlUsd : null;

  if (holdingCount === 0) {
    const emptyHeadline =
      locale === 'en'
        ? `No priced Solana holdings found yet for ${addressLabel}.`
        : `${addressLabel} にはまだ保有トークンが見つかりませんでした。`;
    return {
      totalUsd: 0,
      holdingCount: 0,
      safeCount: 0,
      cautionCount: 0,
      dangerCount: 0,
      topHolding: null,
      bestMover: null,
      worstMover: null,
      realizedPnlUsd,
      unrealizedPnlUsd,
      headline: emptyHeadline,
      bullets: [],
      shareText: `${emptyHeadline} — Powered by CoinGecko API (Educational note by Solavatar).`,
    };
  }

  let topHolding: WalletDigestSummary['topHolding'] = null;
  const sortedByValue = [...holdings].sort(
    (a, b) => (b.valueUsd ?? 0) - (a.valueUsd ?? 0),
  );
  const first = sortedByValue[0];
  if (first && totalUsd > 0 && (first.valueUsd ?? 0) > 0) {
    topHolding = {
      symbol: first.symbol,
      name: first.name,
      sharePct: ((first.valueUsd ?? 0) / totalUsd) * 100,
    };
  }

  const withChange = holdings.filter(
    (h) => typeof h.change4hPct === 'number' && Number.isFinite(h.change4hPct),
  );
  let bestMover: WalletDigestSummary['bestMover'] = null;
  let worstMover: WalletDigestSummary['worstMover'] = null;

  if (withChange.length > 0) {
    const sorted = [...withChange].sort(
      (a, b) => (b.change4hPct ?? 0) - (a.change4hPct ?? 0),
    );
    const best = sorted[0];
    const worst = sorted[sorted.length - 1];
    if (best && (best.change4hPct ?? 0) > 0) {
      bestMover = { symbol: best.symbol, changePct: best.change4hPct ?? 0 };
    }
    if (worst && (worst.change4hPct ?? 0) < 0) {
      worstMover = { symbol: worst.symbol, changePct: worst.change4hPct ?? 0 };
    }
  }

  const totalText = formatValue(totalUsd, effectiveJpy);
  const headline =
    locale === 'en'
      ? `${addressLabel} holds ${holdingCount} tokens totaling ${totalText}.`
      : `${addressLabel} の保有資産は ${holdingCount} 銘柄・合計 ${totalText} です。`;

  const bullets: string[] = [];

  if (topHolding) {
    bullets.push(
      locale === 'en'
        ? `Main position: ${topHolding.symbol} (${topHolding.name}) makes up ${topHolding.sharePct.toFixed(0)}% of your wallet.`
        : `主力コイン：${topHolding.symbol}（${topHolding.name}）が資産全体の ${topHolding.sharePct.toFixed(0)}% を占めています。`,
    );
  }

  if (bestMover || worstMover) {
    if (locale === 'en') {
      const parts: string[] = [];
      if (bestMover) {
        parts.push(`${bestMover.symbol} (+${bestMover.changePct.toFixed(1)}%) led gains`);
      }
      if (worstMover) {
        parts.push(`${worstMover.symbol} (${worstMover.changePct.toFixed(1)}%) dipped`);
      }
      bullets.push(`Recent price driver: ${parts.join(', ')}.`);
    } else {
      const parts: string[] = [];
      if (bestMover) {
        parts.push(`${bestMover.symbol} (+${bestMover.changePct.toFixed(1)}%) が好調`);
      }
      if (worstMover) {
        parts.push(`${worstMover.symbol} (${worstMover.changePct.toFixed(1)}%) が軟調`);
      }
      bullets.push(`直近の値動き：${parts.join('、')}。`);
    }
  }

  if (realizedPnlUsd !== null && unrealizedPnlUsd !== null) {
    const rText = formatSignedValue(realizedPnlUsd, effectiveJpy);
    const uText = formatSignedValue(unrealizedPnlUsd, effectiveJpy);
    bullets.push(
      locale === 'en'
        ? `Profit & Loss summary: Realized ${rText} · Unrealized ${uText}.`
        : `損益ノート：確定損益 ${rText} ／ 含み損益 ${uText}。`,
    );
  }

  const checkedCount = safeCount + cautionCount + dangerCount;
  if (checkedCount > 0) {
    bullets.push(
      locale === 'en'
        ? dangerCount > 0
          ? `Safety check: ${safeCount} healthy, ${cautionCount} caution, and ${dangerCount} thin/unvalued token(s) to review.`
          : `Safety check: ${safeCount} healthy token(s) and ${cautionCount} moderate-liquidity token(s) — zero red flags.`
        : dangerCount > 0
          ? `安全チェック：安全 ${safeCount} 件・注意 ${cautionCount} 件、そして流動性極小または未評価の要確認コインが ${dangerCount} 件あります。`
          : `安全チェック：安全 ${safeCount} 件・注意 ${cautionCount} 件で、危険シグナルは見つかりませんでした。`,
    );
  }

  const shareLines = [
    `🐣 Solavatar Wallet Digest (${addressLabel})`,
    headline,
    ...bullets.map((b) => `• ${b}`),
    'Data by CoinGecko API (Educational summary by Solavatar, not financial advice).',
  ];

  return {
    totalUsd,
    holdingCount,
    safeCount,
    cautionCount,
    dangerCount,
    topHolding,
    bestMover,
    worstMover,
    realizedPnlUsd,
    unrealizedPnlUsd,
    headline,
    bullets,
    shareText: shareLines.join('\n'),
  };
}
