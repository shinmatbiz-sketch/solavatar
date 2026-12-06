'use client';

import type { DetectiveDictionary } from '@/lib/detective/messages';
import type { TradeSummary } from '@/lib/detective/types';
import { BitAlert, BitCard, BitProgress } from '../ui/8bit';

interface TradeFlowPanelProps {
  trades: TradeSummary;
  revealed: boolean;
  dict: DetectiveDictionary;
}

function formatUsd(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '$0';
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}K`;
  return `$${value.toFixed(0)}`;
}

function formatUtcTime(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) return '--:--';
  return `${date.toISOString().slice(11, 16)} UTC`;
}

export function TradeFlowPanel({ trades, revealed, dict }: TradeFlowPanelProps) {
  const totalVol = trades.buyVolumeUsd + trades.sellVolumeUsd;
  const sellVolPct =
    totalVol > 0 ? Math.min(100, Math.max(0, trades.sellVolumePct)) : 50;
  const buyVolPct = Math.max(0, 100 - sellVolPct);
  const topTrades = trades.notableTrades.slice(0, 5);

  return (
    <div className="space-y-4">
      <BitAlert tone="info" className="text-xs">
        💡 {dict.clueTradesTip}
      </BitAlert>

      {/* Buy vs Sell 20-segment 8bitcn RPG Gauge */}
      <BitCard className="p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-amber">
            ▸ {dict.tradesTitle}
          </span>
          <span className="text-xs tabular-nums text-muted">
            {dict.tradesSampledPrefix} {trades.totalSampled} {dict.tradesSampledSuffix}
          </span>
        </div>

        <div className="mb-2 flex justify-between text-xs tabular-nums">
          <span className="font-bold text-accent">
            {dict.buyVolumeLabel}: {formatUsd(trades.buyVolumeUsd)} ({buyVolPct.toFixed(0)}%)
          </span>
          <span className="font-bold text-danger">
            {dict.sellVolumeLabel}: {formatUsd(trades.sellVolumeUsd)} ({sellVolPct.toFixed(0)}%)
          </span>
        </div>

        <BitProgress
          value={buyVolPct}
          max={100}
          segments={20}
          tone={buyVolPct >= 40 ? 'success' : 'danger'}
          heightClass="h-5"
          label={dict.tradesTitle}
        />

        <div className="mt-2.5 flex justify-between text-[11px] tabular-nums text-muted">
          <span>
            {dict.buysCountLabel}: <strong className="text-ink">{trades.buyCount}</strong>
          </span>
          <span>
            {dict.sellsCountLabel}: <strong className="text-ink">{trades.sellCount}</strong>
          </span>
        </div>
      </BitCard>

      {/* KPI Boxes */}
      <div className="grid gap-3 sm:grid-cols-2">
        <BitCard className="p-3">
          <div className="text-[11px] text-muted">{dict.largestSellLabel}</div>
          <div className="mt-1 text-lg font-bold tabular-nums text-ink">
            {formatUsd(trades.largestSellUsd)}
          </div>
        </BitCard>

        <BitCard tone={trades.anomalousCount > 0 ? 'warning' : 'default'} className="p-3">
          <div className="text-[11px] text-muted">{dict.anomalousSwapsLabel}</div>
          <div
            className={`mt-1 text-lg font-bold tabular-nums ${
              trades.anomalousCount > 0 ? 'text-amber' : 'text-ink'
            }`}
          >
            {trades.anomalousCount}
          </div>
        </BitCard>
      </div>

      {/* Notable Swaps Table (NES.css bordered dark table) */}
      <BitCard className="p-4">
        <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-ink">
          ▸ {dict.notableSwapsHeading}
        </h4>

        {topTrades.length === 0 ? (
          <p className="text-sm text-muted">{dict.tradesNoData}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="nes-table is-bordered is-dark w-full text-left text-xs tabular-nums">
              <thead>
                <tr className="text-[11px] text-muted">
                  <th>{dict.colTrader}</th>
                  <th>{dict.colSide}</th>
                  <th className="text-right">{dict.colUsd}</th>
                  <th className="text-right">{dict.colTime}</th>
                </tr>
              </thead>
              <tbody>
                {topTrades.map((trade, index) => {
                  const isBuy = trade.kind === 'buy';
                  const isLargeSell =
                    !isBuy &&
                    trades.anomalousCount > 0 &&
                    trade.volumeUsd >= trades.largestSellUsd * 0.5;
                  return (
                    <tr key={`${trade.txHash}-${index}`}>
                      <td className="text-ink">
                        {isLargeSell && <span className="mr-1 text-amber">★</span>}
                        {dict.suspectPrefix} #{index + 1}
                        {revealed ? ` (${trade.traderShort})` : ''}
                      </td>
                      <td>
                        <span
                          className={`font-bold ${
                            isBuy ? 'text-accent' : 'text-danger'
                          }`}
                        >
                          {isBuy ? dict.sideBuy : dict.sideSell}
                        </span>
                      </td>
                      <td className="text-right font-bold text-ink">
                        {formatUsd(trade.volumeUsd)}
                      </td>
                      <td className="text-right text-muted">
                        {formatUtcTime(trade.timestamp)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </BitCard>
    </div>
  );
}
