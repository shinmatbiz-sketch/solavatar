import type { Locale } from '@/lib/i18n/types';
import { getMessages } from '@/lib/i18n/messages';

interface Bucket {
  month: string;
  count: number;
}

const W = 360;
const H = 130;
const PLOT_H = 96;
const TOP = 14;

/** Trailing-12-months activity bars (single series). */
export function MonthlyChart({
  series,
  locale = 'ja',
}: {
  series: Bucket[];
  locale?: Locale;
}) {
  const t = getMessages(locale).wallet;
  const max = Math.max(1, ...series.map((s) => s.count));
  const slot = W / series.length;
  const barW = Math.floor(slot) - 4;
  const maxIndex = series.findIndex((s) => s.count === max);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t.monthlyChartAria}>
      <line
        x1={0}
        y1={TOP + PLOT_H}
        x2={W}
        y2={TOP + PLOT_H}
        stroke="var(--line)"
        strokeWidth={1.5}
      />
      {series.map((s, i) => {
        const h = Math.round((s.count / max) * PLOT_H);
        const x = i * slot + 2;
        const y = TOP + PLOT_H - h;
        const label = t.monthlyTooltip(s.month, s.count);
        return (
          <g key={s.month}>
            <title>{label}</title>
            {s.count > 0 && (
              <rect
                x={x}
                y={y}
                width={barW}
                height={h}
                rx={2}
                fill="var(--accent)"
                fillOpacity={i === maxIndex ? 1 : 0.72}
              />
            )}
            {i === maxIndex && s.count > 0 && (
              <text
                x={x + barW / 2}
                y={y - 4}
                textAnchor="middle"
                fontSize={10}
                fill="var(--ink)"
                fontFamily="var(--font-pixel)"
              >
                {s.count >= 10_000
                  ? new Intl.NumberFormat('en-US', {
                      notation: 'compact',
                      maximumFractionDigits: 1,
                    }).format(s.count)
                  : s.count}
              </text>
            )}
            {i % 3 === 0 && (
              <text
                x={x + barW / 2}
                y={H - 4}
                textAnchor="middle"
                fontSize={9}
                fill="var(--muted)"
                fontFamily="var(--font-pixel)"
              >
                {s.month.slice(2).replace('-', '/')}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
