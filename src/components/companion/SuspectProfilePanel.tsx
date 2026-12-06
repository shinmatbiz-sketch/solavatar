'use client';

import type { DetectiveDictionary } from '@/lib/detective/messages';
import type { CaseFile } from '@/lib/detective/types';
import { BitAlert, BitBadge, BitCard, BitProgress } from '../ui/8bit';

interface SuspectProfilePanelProps {
  evidence: CaseFile['evidence'];
  dict: DetectiveDictionary;
}

function MeterRow({
  label,
  value,
  warnThreshold = 25,
  dangerThreshold = 40,
  unknownText,
}: {
  label: string;
  value: number | null;
  warnThreshold?: number;
  dangerThreshold?: number;
  unknownText: string;
}) {
  const clamped = value === null ? 0 : Math.min(100, Math.max(0, value));
  const tone =
    value === null
      ? 'primary'
      : value >= dangerThreshold
        ? 'danger'
        : value >= warnThreshold
          ? 'warning'
          : 'success';

  const textColor =
    value === null
      ? 'text-muted'
      : value >= dangerThreshold
        ? 'text-danger'
        : value >= warnThreshold
          ? 'text-amber'
          : 'text-accent';

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs tabular-nums">
        <span className="text-ink">{label}</span>
        <span className={`font-bold ${textColor}`}>
          {value === null ? unknownText : `${value.toFixed(1)}%`}
        </span>
      </div>
      <BitProgress
        value={clamped}
        max={100}
        segments={20}
        tone={tone}
        heightClass="h-3.5"
        label={label}
      />
    </div>
  );
}

export function SuspectProfilePanel({ evidence, dict }: SuspectProfilePanelProps) {
  return (
    <div className="space-y-4">
      <BitAlert tone="info" className="text-xs">
        💡 {dict.clueSuspectTip}
      </BitAlert>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Left: Creator Control Switches */}
        <BitCard className="p-4">
          <div className="flex h-full flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber">
                  ▸ {dict.rpcAuditTitle}
                </h4>
                {!evidence.rpcVerified && (
                  <BitBadge tone="warning">{dict.rpcOfflineBadge}</BitBadge>
                )}
              </div>

              <BitAlert tone={evidence.mintAuthorityActive ? 'danger' : 'success'}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-ink">
                      {dict.mintAuthorityLabel}
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-muted">
                      {dict.mintAuthorityHelp}
                    </p>
                  </div>
                  <BitBadge
                    tone={evidence.mintAuthorityActive ? 'danger' : 'success'}
                    className="shrink-0"
                  >
                    {evidence.mintAuthorityActive
                      ? dict.authorityActive
                      : dict.authorityRevoked}
                  </BitBadge>
                </div>
              </BitAlert>

              <BitAlert tone={evidence.freezeAuthorityActive ? 'danger' : 'success'}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-ink">
                      {dict.freezeAuthorityLabel}
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-muted">
                      {dict.freezeAuthorityHelp}
                    </p>
                  </div>
                  <BitBadge
                    tone={evidence.freezeAuthorityActive ? 'danger' : 'success'}
                    className="shrink-0"
                  >
                    {evidence.freezeAuthorityActive
                      ? dict.authorityActive
                      : dict.authorityRevoked}
                  </BitBadge>
                </div>
              </BitAlert>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-line-dim pt-3 text-xs tabular-nums">
              <div className="text-muted">
                {dict.gtScoreLabel}:{' '}
                <strong className="text-ink">
                  {evidence.gtScore !== null
                    ? `${evidence.gtScore.toFixed(0)} / 100`
                    : dict.unknownValue}
                </strong>
              </div>
              {evidence.isKnownStablecoin && (
                <BitBadge tone="primary">{dict.stablecoinBadge}</BitBadge>
              )}
            </div>
          </div>
        </BitCard>

        {/* Right: Holder Concentration (8bitcn 20-segment meters) */}
        <BitCard className="p-4">
          <div className="flex h-full flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber">
                  ▸ {dict.holderConcTitle}
                </h4>
                <span className="text-[11px] tabular-nums text-muted">
                  {dict.holdersCountLabel}:{' '}
                  <strong className="text-ink">
                    {evidence.holdersCount !== null
                      ? evidence.holdersCount.toLocaleString('en-US')
                      : dict.unknownValue}
                  </strong>
                </span>
              </div>

              <div className="space-y-3 pt-1">
                <MeterRow
                  label={dict.top1NonPoolLabel}
                  value={evidence.topNonPoolHolderPct}
                  warnThreshold={20}
                  dangerThreshold={40}
                  unknownText={dict.unknownValue}
                />
                <MeterRow
                  label={dict.top5NonPoolLabel}
                  value={evidence.top5NonPoolPct}
                  warnThreshold={45}
                  dangerThreshold={65}
                  unknownText={dict.unknownValue}
                />
                <MeterRow
                  label={dict.top10DistLabel}
                  value={evidence.top10DistributionPct}
                  warnThreshold={55}
                  dangerThreshold={75}
                  unknownText={dict.unknownValue}
                />
                <MeterRow
                  label={dict.devHoldingLabel}
                  value={evidence.developerHoldingPct}
                  warnThreshold={5}
                  dangerThreshold={15}
                  unknownText={dict.unknownValue}
                />
              </div>
            </div>

            <div className="border-t-2 border-line-dim pt-3 text-[11px] text-muted">
              {dict.sourceLabel}: {dict.holdersSourceLabels[evidence.holdersSource]}
            </div>
          </div>
        </BitCard>
      </div>
    </div>
  );
}
