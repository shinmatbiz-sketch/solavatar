import type { ReactNode } from 'react';
import { cn } from './cn';

export type BitAlertTone = 'default' | 'info' | 'success' | 'warning' | 'danger';

const BORDER_COLOR: Record<BitAlertTone, string> = {
  default: 'bg-line-dim',
  info: 'bg-primary',
  success: 'bg-accent',
  warning: 'bg-amber',
  danger: 'bg-danger',
};

const BG_COLOR: Record<BitAlertTone, string> = {
  default: 'bg-bg text-ink',
  info: 'bg-bg text-ink',
  success: 'bg-bg text-ink',
  warning: 'bg-bg text-ink',
  danger: 'bg-bg text-danger',
};

export interface BitAlertProps {
  children: ReactNode;
  tone?: BitAlertTone;
  className?: string;
}

export function BitAlert({
  children,
  tone = 'default',
  className,
}: BitAlertProps) {
  const border = BORDER_COLOR[tone];

  return (
    <div className={cn('relative mx-1 my-1', BG_COLOR[tone], className)}>
      <div className="relative z-[1] px-3.5 py-2.5">{children}</div>

      {/* 8-bit notched border bars (based on 8bitcn/ui alert) */}
      <span aria-hidden="true" className={cn('pointer-events-none absolute -top-1 left-1 right-1 h-1', border)} />
      <span aria-hidden="true" className={cn('pointer-events-none absolute -bottom-1 left-1 right-1 h-1', border)} />
      <span aria-hidden="true" className={cn('pointer-events-none absolute top-0 left-0 size-1', border)} />
      <span aria-hidden="true" className={cn('pointer-events-none absolute top-0 right-0 size-1', border)} />
      <span aria-hidden="true" className={cn('pointer-events-none absolute bottom-0 left-0 size-1', border)} />
      <span aria-hidden="true" className={cn('pointer-events-none absolute right-0 bottom-0 size-1', border)} />
      <span aria-hidden="true" className={cn('pointer-events-none absolute top-1 bottom-1 -left-1 w-1', border)} />
      <span aria-hidden="true" className={cn('pointer-events-none absolute top-1 bottom-1 -right-1 w-1', border)} />
    </div>
  );
}
