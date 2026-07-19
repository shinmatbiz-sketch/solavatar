import type { ReactNode } from 'react';

interface StatBarProps {
  /** Left side of the label row. */
  label: ReactNode;
  /** Right side of the label row (numeric value, optionally with ★). */
  value: ReactNode;
  /** Foreground stripe color of the fill. */
  barColor: string;
  /** Background stripe color of the fill (usually charData.colors.primary). */
  baseColor: string;
  /** Fill width, 0-100. */
  widthPct: number;
}

/** Shared stat bar: label row + striped progress fill. */
export function StatBar({ label, value, barColor, baseColor, widthPct }: StatBarProps) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span>{label}</span>
        {value}
      </div>
      <div className="stat-bar-track">
        <div
          className="stat-bar-fill"
          style={{
            width: `${widthPct}%`,
            background: `repeating-linear-gradient(90deg, ${barColor} 0px, ${barColor} 6px, ${baseColor} 6px, ${baseColor} 8px)`,
          }}
        />
      </div>
    </div>
  );
}
