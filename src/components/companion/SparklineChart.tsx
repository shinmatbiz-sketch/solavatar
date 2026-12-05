'use client';

import type { SparklinePoint } from '@/lib/coingecko';

interface SparklineChartProps {
  points: SparklinePoint[];
  positive: boolean;
  emptyLabel: string;
}

export function SparklineChart({
  points,
  positive,
  emptyLabel,
}: SparklineChartProps) {
  if (points.length < 2) {
    return (
      <div className="flex h-28 items-center justify-center border border-line/60 bg-bg/60 text-xs text-muted">
        {emptyLabel}
      </div>
    );
  }

  const width = 420;
  const height = 112;
  const padX = 8;
  const padY = 12;

  const prices = points.map((p) => p.priceUsd);
  const minP = Math.min(...prices);
  const maxP = Math.max(...prices);
  const span = Math.max(1e-12, maxP - minP);

  const coords = points.map((p, i) => {
    const x = padX + (i / Math.max(1, points.length - 1)) * (width - padX * 2);
    const y = padY + (1 - (p.priceUsd - minP) / span) * (height - padY * 2);
    return { x, y };
  });

  const lineD = coords
    .map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)},${c.y.toFixed(1)}`)
    .join(' ');
  const areaD = `${lineD} L${coords[coords.length - 1].x.toFixed(1)},${height - 2} L${coords[0].x.toFixed(1)},${height - 2} Z`;

  const strokeColor = positive ? '#62e6a8' : '#ff7d92';

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-28 w-full border border-line/60 bg-bg/60"
      role="img"
      aria-label="24-hour price trend sparkline"
    >
      <path d={areaD} fill={strokeColor} fillOpacity={0.14} />
      <path d={lineD} fill="none" stroke={strokeColor} strokeWidth={2.5} />
      <circle
        cx={coords[coords.length - 1].x}
        cy={coords[coords.length - 1].y}
        r={4}
        fill={strokeColor}
      />
    </svg>
  );
}
