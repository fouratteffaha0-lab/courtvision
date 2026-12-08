import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type ProgressBarTone = "accent" | "green" | "red" | "amber" | "slate";

type ProgressBarProps = {
  value: number;
  max?: number;
  tone?: ProgressBarTone;
  className?: string;
  label?: ReactNode;
  valueLabel?: ReactNode;
};

const fills: Record<ProgressBarTone, string> = {
  accent: "bg-[var(--color-orange-500)]",
  green: "bg-[var(--color-green-text)]",
  red: "bg-[var(--color-red-text)]",
  amber: "bg-[var(--color-amber-text)]",
  slate: "bg-[var(--color-slate-text)]",
};

export function ProgressBar({
  value,
  max = 100,
  tone = "accent",
  className,
  label,
  valueLabel,
}: ProgressBarProps) {
  const pct = max === 0 ? 0 : Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className={cn(className)}>
      {label ? (
        <div className="mb-1 flex items-center justify-between text-xs">
          <span className="text-[var(--color-muted)]">{label}</span>
          {valueLabel ? <span className="font-medium">{valueLabel}</span> : null}
        </div>
      ) : null}
      <div className="h-[8px] w-full overflow-hidden rounded-full bg-[var(--color-chip-bg)]">
        <div
          className={cn("h-full rounded-full transition-all duration-300", fills[tone])}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
