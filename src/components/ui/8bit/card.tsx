import type { ReactNode } from 'react';
import { cn } from './cn';

export type BitTone = 'default' | 'accent' | 'primary' | 'warning' | 'danger';

const TONE_BORDER: Record<BitTone, string> = {
  default: 'border-line-dim',
  accent: 'border-accent',
  primary: 'border-primary',
  warning: 'border-amber',
  danger: 'border-danger',
};

const TONE_TITLE: Record<BitTone, string> = {
  default: 'text-amber',
  accent: 'text-accent',
  primary: 'text-primary',
  warning: 'text-amber',
  danger: 'text-danger',
};

export interface BitCardProps {
  children: ReactNode;
  title?: string;
  tone?: BitTone;
  className?: string;
  innerClassName?: string;
}

export function BitCard({
  children,
  title,
  tone = 'default',
  className,
  innerClassName,
}: BitCardProps) {
  return (
    <div
      className={cn(
        'relative mx-1 border-y-4 bg-surface text-ink shadow-[4px_4px_0_#000]',
        TONE_BORDER[tone],
        className,
      )}
    >
      {title && (
        <div
          className={cn(
            'absolute -top-3.5 left-3 z-10 bg-surface px-2 font-arcade text-[10px] sm:text-xs tracking-wider',
            TONE_TITLE[tone],
          )}
        >
          {title}
        </div>
      )}

      <div className={cn('relative z-[1] w-full h-full', title ? 'pt-2' : '', innerClassName)}>
        {children}
      </div>

      {/* Notched 8-bit side frame (leaves 4px corners cut cleanly) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -mx-1 border-x-4 border-inherit"
      />
    </div>
  );
}
