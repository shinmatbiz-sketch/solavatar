'use client';

import { useState } from 'react';
import type { DetectiveDictionary } from '@/lib/detective/messages';
import type { OhlcvCandle } from '@/lib/detective/types';
import { BitAlert, BitBadge, BitCard } from '../ui/8bit';

interface EvidenceChartProps {
  candles: OhlcvCandle[];
  peakDrawdownPct: number;
  revealed: boolean;
  dict: DetectiveDictionary;
}

function formatUsdPrice(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '$0.00';
  if (value >= 1000) return `$${value.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
  if (value >= 1) return `$${value.toFixed(3)}`;
  if (value >= 0.01) return `$${value.toFixed(4)}`;
  if (value >= 0.0001) return `$${value.toFixed(6)}`;
  return `$${value.toExponential(2)}`;
}

function formatCompactUsd(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '$0';
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}K`;
  return `$${value.toFixed(0)}`;
}

function formatUtcTime(unixSec: number): string {
  const date = new Date(unixSec * 1000);
  if (Number.isNaN(date.getTime())) return '--:--';
  return `${date.toISOString().slice(11, 16)} UTC`;
}

export function EvidenceChart({
  candles,
  peakDrawdownPct,
  revealed,
  dict,
}: EvidenceChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (candles.length < 2) {
    return (
      <div className="space-y-3">
        <BitAlert tone="info" className="text-xs">
          💡 {dict.clueChartTip}
        </BitAlert>
        <BitCard className="flex h-64 flex-col items-center justify-center p-6 text-center">
          <p className="text-sm text-muted">{dict.chartNoData}</p>
        </BitCard>
      </div>
    );
  }

  const basePrice =
    candles[0].close > 0 ? candles[0].close : candles[0].open > 0 ? candles[0].open : 1;

  const normalize = (price: number): number =>
    revealed ? price : (price / basePrice) * 100;

  const formatY = (val: number): string =>
    revealed ? formatUsdPrice(val) : val.toFixed(1);

  const series = candles.map((c) => ({
    timestamp: c.timestamp,
    open: normalize(c.open),
    high: normalize(c.high),
    low: normalize(c.low),
    close: normalize(c.close),
    volumeUsd: c.volumeUsd,
  }));

  let minVal = Infinity;
  let maxVal = -Infinity;
  let peakIdx = 0;
  let peakClose = -Infinity;
  let maxVol = 1;

  series.forEach((point, idx) => {
    if (point.low < minVal) minVal = point.low;
    if (point.high > maxVal) maxVal = point.high;
    if (point.close > peakClose) {
      peakClose = point.close;
      peakIdx = idx;
    }
    if (point.volumeUsd > maxVol) maxVol = point.volumeUsd;
  });

  if (!Number.isFinite(minVal) || !Number.isFinite(maxVal) || maxVal <= minVal) {
    const mid = Number.isFinite(minVal) ? minVal : 100;
    minVal = mid * 0.98;
    maxVal = mid * 1.02;
  }

  const padding = (maxVal - minVal) * 0.08;
  const domainMin = Math.max(0, minVal - padding);
  const domainMax = maxVal + padding;
  const domainSpan = domainMax - domainMin || 1;

  const svgW = 640;
  const svgH = 220;
  const padX = 10;
  const padTop = 14;
  const priceHeight = 160;
  const volTop = 180;
  const volHeight = 32;

  const toX = (idx: number) =>
    padX + (idx / Math.max(1, series.length - 1)) * (svgW - padX * 2);
  const toY = (val: number) =>
    padTop + (1 - (val - domainMin) / domainSpan) * priceHeight;

  const linePath = series
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'}${toX(idx).toFixed(1)},${toY(pt.close).toFixed(1)}`)
    .join(' ');

  const latest = series[series.length - 1];
  const isUpOverall = latest.close >= series[0].close;
  const strokeColor = isUpOverall ? '#92cc41' : '#e76e55';
  const bandStep = (svgW - padX * 2) / Math.max(1, series.length - 1);
  const candleWidth = Math.max(4, Math.min(10, bandStep * 0.6));

  const activeIdx =
    hoveredIdx !== null && hoveredIdx >= 0 && hoveredIdx < series.length
      ? hoveredIdx
      : series.length - 1;
  const activeCandle = series[activeIdx];
  const yTicks = [domainMax, (domainMax + domainMin) / 2, domainMin];

  return (
    <div className="space-y-3">
      {/* Beginner tip */}
      <BitAlert tone="info" className="text-xs">
        💡 {dict.clueChartTip}
      </BitAlert>

      {/* Header stats */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-amber">
          ▸ {revealed ? dict.chartTitleRevealed : dict.chartTitleMasked}
        </span>

        <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
          <BitBadge tone="default">
            {dict.chartPeakLabel}: {formatY(peakClose)}
          </BitBadge>
          <BitBadge tone={isUpOverall ? 'success' : 'danger'}>
            {dict.chartLatestLabel}: {formatY(latest.close)}
          </BitBadge>
          <BitBadge
            tone={
              peakDrawdownPct >= 45
                ? 'danger'
                : peakDrawdownPct >= 20
                  ? 'warning'
                  : 'default'
            }
          >
            {dict.chartDrawdownBadge}: -{peakDrawdownPct.toFixed(1)}%
          </BitBadge>
        </div>
      </div>

      {/* Live readout bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-2 border-line-dim bg-bg px-3 py-1.5 text-xs tabular-nums text-muted">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-ink font-bold">{formatUtcTime(activeCandle.timestamp)}</span>
          <span>{dict.chartOpenLabel} {formatY(activeCandle.open)}</span>
          <span>{dict.chartHighLabel} {formatY(activeCandle.high)}</span>
          <span>{dict.chartLowLabel} {formatY(activeCandle.low)}</span>
          <span className="font-bold text-ink">
            {dict.chartCloseLabel} {formatY(activeCandle.close)}
          </span>
          <span>{dict.chartVolLabel} {formatCompactUsd(activeCandle.volumeUsd)}</span>
        </div>
        {hoveredIdx === null && (
          <span className="text-[11px] text-muted">{dict.chartHoverHint}</span>
        )}
      </div>

      {/* 8-bit Crisp SVG Chart */}
      <div className="border-4 border-line-dim bg-bg p-3">
        <div className="flex gap-2">
          <div className="flex w-16 shrink-0 flex-col justify-between py-1 text-right text-[11px] tabular-nums text-muted">
            {yTicks.map((tick, idx) => (
              <span key={idx}>{formatY(tick)}</span>
            ))}
          </div>

          <div className="relative min-w-0 flex-1">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              shapeRendering="crispEdges"
              className="h-52 w-full overflow-visible"
              role="img"
              aria-label={revealed ? dict.chartTitleRevealed : dict.chartTitleMasked}
            >
              {[0, 0.5, 1].map((ratio, idx) => {
                const y = padTop + ratio * priceHeight;
                return (
                  <line
                    key={idx}
                    x1={padX}
                    x2={svgW - padX}
                    y1={y}
                    y2={y}
                    stroke="#343a46"
                    strokeDasharray="4 4"
                    strokeWidth="1"
                  />
                );
              })}

              <line
                x1={padX}
                x2={svgW - padX}
                y1={toY(series[0].close)}
                y2={toY(series[0].close)}
                stroke="#6f778a"
                strokeDasharray="2 3"
                strokeWidth="1"
              />

              <path
                d={linePath}
                fill="none"
                stroke={strokeColor}
                strokeWidth="2"
              />

              {series.map((pt, idx) => {
                const x = toX(idx);
                const bullish = pt.close >= pt.open;
                const color = bullish ? '#92cc41' : '#e76e55';
                const yHigh = toY(pt.high);
                const yLow = toY(pt.low);
                const yOpen = toY(pt.open);
                const yClose = toY(pt.close);
                const bodyTop = Math.min(yOpen, yClose);
                const bodyH = Math.max(2, Math.abs(yClose - yOpen));
                const barH = Math.max(2, (pt.volumeUsd / maxVol) * volHeight);

                return (
                  <g key={pt.timestamp}>
                    <rect
                      x={x - candleWidth / 2}
                      y={volTop + (volHeight - barH)}
                      width={candleWidth}
                      height={barH}
                      fill={color}
                      fillOpacity={hoveredIdx === idx ? 0.9 : 0.45}
                    />
                    <line
                      x1={x}
                      x2={x}
                      y1={yHigh}
                      y2={yLow}
                      stroke={color}
                      strokeWidth="2"
                    />
                    <rect
                      x={x - candleWidth / 2}
                      y={bodyTop}
                      width={candleWidth}
                      height={bodyH}
                      fill={color}
                    />
                    {hoveredIdx === idx && (
                      <line
                        x1={x}
                        x2={x}
                        y1={padTop}
                        y2={volTop + volHeight}
                        stroke="#f7d51d"
                        strokeDasharray="2 2"
                      />
                    )}
                    <rect
                      x={x - bandStep / 2}
                      y={0}
                      width={Math.max(8, bandStep)}
                      height={svgH}
                      fill="transparent"
                      className="cursor-crosshair"
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onMouseLeave={() => setHoveredIdx(null)}
                    />
                  </g>
                );
              })}

              {/* 8-bit square markers */}
              <rect
                x={toX(peakIdx) - 4}
                y={toY(peakClose) - 4}
                width="8"
                height="8"
                fill="#f7d51d"
                stroke="#111318"
                strokeWidth="2"
              />
              <rect
                x={toX(series.length - 1) - 4}
                y={toY(latest.close) - 4}
                width="8"
                height="8"
                fill={strokeColor}
                stroke="#111318"
                strokeWidth="2"
              />
            </svg>

            <div className="mt-1 flex justify-between text-[11px] tabular-nums text-muted">
              <span>{formatUtcTime(series[0].timestamp)}</span>
              <span>{formatUtcTime(series[Math.floor(series.length / 2)].timestamp)}</span>
              <span>{formatUtcTime(latest.timestamp)}</span>
            </div>
          </div>
        </div>
      </div>

      {!revealed && (
        <p className="text-[11px] text-muted">{dict.chartAnonymizedNote}</p>
      )}
    </div>
  );
}
