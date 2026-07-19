import { STAT_AXES } from '@/lib/labels';
import type { WalletStats } from '@/lib/types';

const CX = 110;
const CY = 108;
const R = 72;

function point(axis: number, value: number): [number, number] {
  const angle = -Math.PI / 2 + (axis * 2 * Math.PI) / STAT_AXES.length;
  const r = (value / 100) * R;
  return [CX + r * Math.cos(angle), CY + r * Math.sin(angle)];
}

function ring(value: number): string {
  return STAT_AXES.map((_, i) => point(i, value).join(',')).join(' ');
}

/** Single-series pentagon radar of the five pet stats (clamped at 100). */
export function RadarChart({ stats }: { stats: WalletStats }) {
  const data = STAT_AXES.map((a, i) =>
    point(i, Math.min(100, stats[a.key] as number)),
  );

  return (
    <svg viewBox="-16 0 252 216" role="img" aria-label="ステータスレーダーチャート">
      {[25, 50, 75, 100].map((v) => (
        <polygon
          key={v}
          points={ring(v)}
          fill="none"
          stroke="var(--line)"
          strokeWidth={v === 100 ? 1.5 : 0.75}
        />
      ))}
      {STAT_AXES.map((_, i) => {
        const [x, y] = point(i, 100);
        return (
          <line
            key={i}
            x1={CX}
            y1={CY}
            x2={x}
            y2={y}
            stroke="var(--line)"
            strokeWidth={0.75}
          />
        );
      })}
      <polygon
        points={data.map((p) => p.join(',')).join(' ')}
        fill="var(--accent)"
        fillOpacity={0.22}
        stroke="var(--accent)"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      {data.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={3} fill="var(--accent)" stroke="var(--surface)" strokeWidth={1.5} />
      ))}
      {STAT_AXES.map((a, i) => {
        const [x, y] = point(i, 128);
        return (
          <text
            key={a.key}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={11}
            fill="var(--muted)"
            fontFamily="var(--font-pixel)"
          >
            {a.label}
          </text>
        );
      })}
    </svg>
  );
}
