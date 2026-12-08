import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type PageHeaderProps = {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
};

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        "mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className="min-w-0">
        {eyebrow ? (
          <p className="text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-[var(--color-muted)]">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="mt-2 text-balance text-[28px] font-bold tracking-[-0.03em] sm:text-[32px] text-[var(--color-ink)]">
          {title}
        </h1>
        {description ? (
          <p className="mt-1.5 text-sm leading-5 text-[var(--color-muted)]">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}
