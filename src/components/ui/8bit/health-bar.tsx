import { BitProgress, type BitProgressTone } from './progress';

export interface BitHealthBarProps {
  value: number;
  max?: number;
  segments?: number;
  tone?: BitProgressTone;
  autoColor?: boolean;
  heightClass?: string;
  className?: string;
  label?: string;
}

export function BitHealthBar({
  value,
  max = 100,
  segments = 20,
  tone,
  autoColor = true,
  heightClass = 'h-4',
  className,
  label,
}: BitHealthBarProps) {
  const ratio = max > 0 ? (value / max) * 100 : 0;
  const resolvedTone: BitProgressTone =
    tone ??
    (autoColor
      ? ratio > 50
        ? 'success'
        : ratio > 25
          ? 'warning'
          : 'danger'
      : 'danger');

  return (
    <BitProgress
      value={value}
      max={max}
      segments={segments}
      tone={resolvedTone}
      heightClass={heightClass}
      className={className}
      label={label}
    />
  );
}
