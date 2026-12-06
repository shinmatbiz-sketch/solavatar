import type { ReactNode } from 'react';
import { cn } from './cn';

export type BitBadgeTone = 'default' | 'primary' | 'success' | 'warning' | 'danger';

const TONE_CLASSES: Record<BitBadgeTone, string> = {
  default: 'bg-surface-2 text-ink border-line-dim',
  primary: 'bg-primary/20 text-primary border-primary',
  success: 'bg-accent/20 text-accent border-accent',
  warning: 'bg-amber/20 text-amber border-amber',
  danger: 'bg-danger/20 text-danger border-danger',
};

const SIDE_BAR_COLOR: Record<BitBadgeTone, string> = {
  default: 'bg-line-dim',
  primary: 'bg-primary',
  success: 'bg-accent',
  warning: 'bg-amber',
  danger: 'bg-danger',
};

export interface BitBadgeProps {
  children: ReactNode;
  tone?: BitBadgeTone;
  className?: string;
}

export function BitBadge({
  children,
  tone = 'default',
  className,
}: BitBadgeProps) {
  return (
    <span className={cn('relative mx-1 inline-flex items-stretch', className)}>
      <span
        className={cn(
          'inline-flex items-center gap-1 border-y-2 px-2 py-0.5 text-[11px] font-bold leading-tight',
          TONE_CLASSES[tone],
        )}
      >
        {children}
      </span>
      <span
        aria-hidden="true"
        className={cn('absolute inset-y-[2px] -left-1 w-1', SIDE_BAR_COLOR[tone])}
      />
      <span
        aria-hidden="true"
        className={cn('absolute inset-y-[2px] -right-1 w-1', SIDE_BAR_COLOR[tone])}
      />
    </span>
  );
}
