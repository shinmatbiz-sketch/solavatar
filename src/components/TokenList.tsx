import { formatAmount, formatValue } from '@/lib/format';
import type { TokenPortfolio } from '@/lib/portfolio';
import type { TokenHolding } from '@/lib/tokens';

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

function Row({ h, usdJpy }: { h: TokenHolding; usdJpy: number | null }) {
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
    </div>
  );
}

export function TokenList({ portfolio }: { portfolio: TokenPortfolio }) {
  const { holdings, usdJpy, error } = portfolio;
  const totalUsd = holdings.reduce((s, h) => s + (h.valueUsd ?? 0), 0);

  return (
    <section className="pixel-frame p-6">
      <div className="flex items-baseline justify-between mb-2">
        <h2 className="text-sm text-muted tracking-[0.25em]">
          もちもの（トークン）
        </h2>
        {holdings.length > 0 && (
          <p className="text-accent text-sm">
            ごうけい {formatValue(totalUsd, usdJpy)}
          </p>
        )}
      </div>
      <p className="text-xs text-muted mb-3">
        変動は4時間前比
        {usdJpy !== null && ` ／ 1 USD = ¥${usdJpy.toFixed(1)}`}
      </p>

      {error && <p className="text-danger text-xs">{error}</p>}
      {!error && holdings.length === 0 && (
        <p className="text-muted text-xs">トークンを保有していません</p>
      )}
      <div>
        {holdings.map((h) => (
          <Row key={h.mint} h={h} usdJpy={usdJpy} />
        ))}
      </div>
    </section>
  );
}
