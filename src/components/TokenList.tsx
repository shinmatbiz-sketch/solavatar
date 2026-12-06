import Link from 'next/link';
import { formatAmount, formatValue } from '@/lib/format';
import type { TokenPortfolio } from '@/lib/portfolio';
import { WRAPPED_SOL_MINT, type TokenHolding } from '@/lib/tokens';
import type { Locale } from '@/lib/i18n/types';
import { getMessages } from '@/lib/i18n/messages';

function iconHue(symbol: string): number {
  let h = 0;
  for (const c of symbol) h = (h * 31 + c.charCodeAt(0)) % 360;
  return h;
}

function Change({ pct }: { pct: number | null }) {
  if (pct === null) return <span className="text-muted">—</span>;
  const cls = pct > 0 ? 'text-accent' : pct < 0 ? 'text-danger' : 'text-muted';
  return (
    <span className={cls}>
      {pct > 0 ? '▲' : pct < 0 ? '▼' : '－'}
      {Math.abs(pct).toFixed(1)}%
    </span>
  );
}

function Row({
  h,
  usdJpy,
  checkLabel,
}: {
  h: TokenHolding;
  usdJpy: number | null;
  checkLabel: string;
}) {
  return (
    <div className="flex items-center gap-4 py-3 border-b-2 border-line/50 last:border-b-0">
      {h.logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={h.logo}
          alt=""
          className="w-9 h-9 shrink-0 border-2 border-line object-cover"
        />
      ) : (
        <div
          className="w-9 h-9 shrink-0 border-2 border-line flex items-center justify-center text-sm"
          style={{
            background: `hsl(${iconHue(h.symbol)} 55% 30%)`,
            color: `hsl(${iconHue(h.symbol)} 70% 80%)`,
          }}
        >
          {h.symbol.slice(0, 1)}
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="text-sm truncate">{h.name}</p>
        <p className="text-xs text-muted">
          {formatAmount(h.amount)} {h.symbol}
          {h.priceUsd !== null && (
            <span className="ml-2">＠{formatValue(h.priceUsd, usdJpy)}</span>
          )}
        </p>
      </div>
      <div className="text-right">
        <p className="text-sm">{formatValue(h.valueUsd, usdJpy)}</p>
        <p className="text-xs">
          <Change pct={h.change4hPct} />
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <a
          href={`https://www.geckoterminal.com/solana/tokens/${encodeURIComponent(
            h.mint === 'native' ? WRAPPED_SOL_MINT : h.mint,
          )}?utm_source=solavatar&utm_medium=referral`}
          target="_blank"
          rel="noopener noreferrer"
          className="border border-line-dim bg-bg/70 px-2 py-1 text-[10px] text-muted hover:border-ink hover:text-ink"
          title="Open on GeckoTerminal"
        >
          GT ↗
        </a>
        <Link
          href={`/companion?mint=${encodeURIComponent(
            h.mint === 'native' ? WRAPPED_SOL_MINT : h.mint,
          )}`}
          className="border border-line bg-bg/70 px-2 py-1 text-[11px] text-accent hover:border-accent"
        >
          {checkLabel}
        </Link>
      </div>
    </div>
  );
}

export function TokenList({
  portfolio,
  locale = 'ja',
}: {
  portfolio: TokenPortfolio;
  locale?: Locale;
}) {
  const t = getMessages(locale).tokens;
  const { holdings, usdJpy, error, livePriceUpdated } = portfolio;
  const effectiveUsdJpy = locale === 'en' ? null : usdJpy;
  const totalUsd = holdings.reduce((s, h) => s + (h.valueUsd ?? 0), 0);

  return (
    <section className="pixel-frame p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <h2 className="text-sm text-muted tracking-[0.25em]">
            {t.title}
          </h2>
          {livePriceUpdated && (
            <span className="border border-accent bg-bg px-1.5 py-0.5 text-[10px] font-arcade text-accent">
              LIVE 24H
            </span>
          )}
        </div>
        {holdings.length > 0 && (
          <p className="text-accent text-sm">
            {t.totalLabel} {formatValue(totalUsd, effectiveUsdJpy)}
          </p>
        )}
      </div>
      <p className="text-xs text-muted mb-3">
        {livePriceUpdated
          ? locale === 'en'
            ? 'Live prices & 24h change synced via CoinGecko / GeckoTerminal'
            : '現在価格と24時間変動率を CoinGecko / GeckoTerminal からリアルタイム取得中'
          : t.deltaNote}
        {effectiveUsdJpy !== null && ` (${t.ratePrefix}${effectiveUsdJpy.toFixed(1)})`}
      </p>

      {error && <p className="text-danger text-xs">{error}</p>}
      {!error && holdings.length === 0 && (
        <p className="text-muted text-xs">{t.empty}</p>
      )}
      <div>
        {holdings.map((h) => (
          <Row key={h.mint} h={h} usdJpy={effectiveUsdJpy} checkLabel={t.checkBtn} />
        ))}
      </div>
      <p className="mt-3 pt-2 border-t border-line/40 text-[11px] text-muted">
        On-chain token data powered by{' '}
        <a
          href="https://www.geckoterminal.com?utm_source=solavatar&utm_medium=referral"
          target="_blank"
          rel="noreferrer"
          className="text-accent underline"
        >
          GeckoTerminal
        </a>{' '}
        &amp;{' '}
        <a
          href="https://www.coingecko.com/en/api?utm_source=solavatar&utm_medium=referral"
          target="_blank"
          rel="noreferrer"
          className="text-accent underline"
        >
          Powered by CoinGecko API
        </a>
      </p>
    </section>
  );
}
