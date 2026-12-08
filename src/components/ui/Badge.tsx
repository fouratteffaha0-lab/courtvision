import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type Tone =
  | "neutral"
  | "accent"
  | "success"
  | "warn"
  | "danger"
  | "muted"
  | "green"
  | "red"
  | "amber"
  | "slate";

const tones: Record<Tone, string> = {
  neutral:
    "border-[var(--color-border)] bg-[var(--color-chip-bg)] text-[var(--color-ink)]",
  accent: "border-[var(--color-orange-100)] bg-[var(--color-orange-100)] text-[var(--color-orange-700)]",
  success:
    "border-[var(--color-green-bg)] bg-[var(--color-green-bg)] text-[var(--color-green-text)]",
  warn: "border-[var(--color-amber-bg)] bg-[var(--color-amber-bg)] text-[var(--color-amber-text)]",
  danger:
    "border-[var(--color-red-bg)] bg-[var(--color-red-bg)] text-[var(--color-red-text)]",
  muted: "border-[var(--color-border)] bg-transparent text-[var(--color-muted)]",
  green:
    "border-[var(--color-green-bg)] bg-[var(--color-green-bg)] text-[var(--color-green-text)]",
  red: "border-[var(--color-red-bg)] bg-[var(--color-red-bg)] text-[var(--color-red-text)]",
  amber:
    "border-[var(--color-amber-bg)] bg-[var(--color-amber-bg)] text-[var(--color-amber-text)]",
  slate:
    "border-[var(--color-slate-bg)] bg-[var(--color-slate-bg)] text-[var(--color-slate-text)]",
};

type BadgeProps = {
  children: ReactNode;
  tone?: Tone;
  className?: string;
};

export function Badge({ children, tone = "neutral", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-[8px] border px-2.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.12em]",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
