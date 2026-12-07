'use client';

import { useState } from 'react';
import { BitBadge, BitButton, BitCard } from '@/components/ui/8bit';
import type { Locale } from '@/lib/i18n/types';
import type { TokenPortfolio } from '@/lib/portfolio';
import { buildWalletDigest } from '@/lib/walletDigest';

export function WeeklyWalletDigestCard({
  portfolio,
  locale,
  addressLabel,
}: {
  portfolio: TokenPortfolio;
  locale: Locale;
  addressLabel: string;
}) {
  const [copied, setCopied] = useState(false);
  const digest = buildWalletDigest(portfolio, locale, addressLabel);

  if (digest.holdingCount === 0) {
    return null;
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(digest.shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const title =
    locale === 'en' ? 'Weekly Wallet Digest' : 'ウォレットまとめノート';

  return (
    <div id="weekly-wallet-digest">
      <BitCard title={`📓 ${title}`} tone="accent" className="p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-bold text-ink">{digest.headline}</p>
        <div className="flex flex-wrap items-center gap-1.5">
          {digest.bestMover && (
            <BitBadge tone="success">
              ▲ {digest.bestMover.symbol} +{digest.bestMover.changePct.toFixed(1)}%
            </BitBadge>
          )}
          {digest.worstMover && (
            <BitBadge tone="danger">
              ▼ {digest.worstMover.symbol} {digest.worstMover.changePct.toFixed(1)}%
            </BitBadge>
          )}
        </div>
      </div>

      {digest.bullets.length > 0 && (
        <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-muted">
          {digest.bullets.map((line) => (
            <li key={line}>• {line}</li>
          ))}
        </ul>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line-dim/60 pt-3">
        <span className="text-[11px] text-muted">
          {locale === 'en'
            ? 'Plain-language summary · Powered by CoinGecko API'
            : '初心者向けまとめ · Powered by CoinGecko API'}
        </span>
        <BitButton type="button" size="sm" variant="default" onClick={handleCopy}>
          {copied
            ? locale === 'en'
              ? 'Copied Digest!'
              : 'ノートをコピーしたよ！'
            : locale === 'en'
              ? '📋 Copy Digest Note'
              : '📋 まとめノートをコピー'}
        </BitButton>
      </div>
      </BitCard>
    </div>
  );
}
