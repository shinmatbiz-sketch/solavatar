import { cn } from './cn';

export type BitProgressTone = 'success' | 'warning' | 'danger' | 'primary';

const SEGMENT_FILL: Record<BitProgressTone, string> = {
  success: 'bg-accent',
  warning: 'bg-amber',
  danger: 'bg-danger',
  primary: 'bg-primary',
};

export interface BitProgressProps {
  value: number;
  max?: number;
  segments?: number;
  tone?: BitProgressTone;
  heightClass?: string;
  className?: string;
  label?: string;
}

export function BitProgress({
  value,
  max = 100,
  segments = 20,
  tone = 'success',
  heightClass = 'h-4',
  className,
  label,
}: BitProgressProps) {
  const safeMax = max > 0 ? max : 100;
  const pct = Math.max(0, Math.min(100, (value / safeMax) * 100));
  const filledCount = Math.round((pct / 100) * segments);

  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-label={label}
      className={cn('relative mx-1 bg-bg', heightClass, className)}
    >
      <div className="flex h-full w-full items-center gap-[2px] px-[2px] py-[2px]">
        {Array.from({ length: segments }).map((_, idx) => (
          <div
            key={idx}
            className={cn(
              'h-full flex-1',
              idx < filledCount ? SEGMENT_FILL[tone] : 'bg-surface-2/60',
            )}
          />
        ))}
      </div>

      {/* 8-bit notched border overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -my-1 border-y-4 border-line"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -mx-1 border-x-4 border-line"
      />
    </div>
  );
}
