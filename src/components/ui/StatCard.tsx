import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type StatCardProps = {
  label: ReactNode;
  value: ReactNode;
  hint?: ReactNode;
  tone?: "default" | "accent";
  className?: string;
};

export function StatCard({ label, value, hint, tone = "default", className }: StatCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border p-4",
        tone === "accent"
          ? "border-accent/25 bg-accent/10"
          : "border-line bg-surface/60",
        className,
      )}
    >
      <p className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-muted">
        {label}
      </p>
      <p
        className={cn(
          "mt-2 text-2xl font-semibold tracking-[-0.03em]",
          tone === "accent" && "text-accent",
        )}
      >
        {value}
      </p>
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}
