import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type PanelProps = {
  children: ReactNode;
  className?: string;
};

export function Panel({ children, className }: PanelProps) {
  return (
    <section
      className={cn(
        "rounded-[16px] border border-[var(--color-border)] bg-[var(--color-card-bg)] p-5 shadow-sm",
        className,
      )}
    >
      {children}
    </section>
  );
}

type SectionHeadingProps = {
  title: ReactNode;
  hint?: ReactNode;
  action?: ReactNode;
  className?: string;
};

export function SectionHeading({ title, hint, action, className }: SectionHeadingProps) {
  return (
    <div className={cn("mb-4 flex items-start justify-between gap-3", className)}>
      <div>
        <h2 className="text-sm font-semibold tracking-tight text-[var(--color-ink)]">{title}</h2>
        {hint ? <p className="mt-0.5 text-xs text-[var(--color-muted)]">{hint}</p> : null}
      </div>
      {action}
    </div>
  );
}
