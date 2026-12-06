import type { ReactNode } from 'react';
import { BitAlert, type BitAlertTone } from './alert';
import { cn } from './cn';

export interface BitDialogueProps {
  portrait: ReactNode;
  speaker: string;
  meta?: ReactNode;
  tone?: BitAlertTone;
  className?: string;
  children: ReactNode;
}

export function BitDialogue({
  portrait,
  speaker,
  meta,
  tone = 'info',
  className,
  children,
}: BitDialogueProps) {
  return (
    <div className={cn('flex flex-col gap-3 sm:flex-row sm:items-start', className)}>
      <div className="pet-screen flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden border-4 border-line text-2xl shadow-[3px_3px_0_#000]">
        {portrait}
      </div>

      <BitAlert tone={tone} className="flex-1">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-arcade text-[10px] text-amber">▸ {speaker}</span>
          {meta && <span className="text-ink">{meta}</span>}
        </div>
        <div className="mt-1.5 text-xs leading-relaxed text-muted">{children}</div>
      </BitAlert>
    </div>
  );
}
