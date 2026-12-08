import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type CardProps = {
  children: ReactNode;
  className?: string;
  padded?: boolean;
};

export function Card({ children, className, padded = true }: CardProps) {
  return (
    <section
      className={cn(
        "rounded-[16px] border border-[var(--color-border)] bg-[var(--color-card-bg)] shadow-sm shadow-black/5",
        padded && "p-5",
        className,
      )}
    >
      {children}
    </section>
  );
}

export type KpiCardProps = {
  label: ReactNode;
  value: ReactNode;
  hint?: ReactNode;
  tone?: "default" | "accent";
  className?: string;
};

export function KpiCard({
  label,
  value,
  hint,
  tone = "default",
  className,
}: KpiCardProps) {
  return (
    <div
      className={cn(
        "rounded-[16px] border p-4",
        tone === "accent"
          ? "border-[var(--color-orange-100)] bg-[var(--color-orange-100)]"
          : "border-[var(--color-border)] bg-[var(--color-card-bg)] shadow-sm",
        className,
      )}
    >
      <p className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
        {label}
      </p>
      <p className="mt-2 text-[32px] font-semibold tracking-[-0.03em] text-[var(--color-ink)]">
        {value}
      </p>
      {hint ? (
        <p className="mt-1 text-xs text-[var(--color-muted)]">{hint}</p>
      ) : null}
    </div>
  );
}
