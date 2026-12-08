"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { cn } from "@/lib/utils/cn";

type SegmentValue = string | number;

type SegmentedControlProps = {
  options: { value: SegmentValue; label: ReactNode }[];
  value: SegmentValue;
  onChange: (value: SegmentValue) => void;
  className?: string;
};

export function SegmentedControl({
  options,
  value,
  onChange,
  className,
}: SegmentedControlProps) {
  return (
    <div
      className={cn(
        "inline-flex rounded-[12px] border border-[var(--color-border)] bg-[var(--color-card-bg)] p-[2px]",
        className,
      )}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={String(option.value)}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={active}
            className={cn(
              "relative rounded-[10px] px-3 py-1.5 text-xs font-medium transition-all",
              active
                ? "bg-[var(--color-orange-500)] text-[var(--color-card-bg)] shadow-sm"
                : "text-[var(--color-muted)] hover:text-[var(--color-ink)]",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function AttendanceSegment({
  value,
  onChange,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  const tones: Record<string, string> = {
    PRESENT: "bg-[var(--color-green-bg)] text-[var(--color-green-text)] border-[var(--color-green-bg)]",
    LATE: "bg-[var(--color-amber-bg)] text-[var(--color-amber-text)] border-[var(--color-amber-bg)]",
    ABSENT: "bg-[var(--color-red-bg)] text-[var(--color-red-text)] border-[var(--color-red-bg)]",
    EXCUSED: "bg-[var(--color-slate-bg)] text-[var(--color-slate-text)] border-[var(--color-slate-bg)]",
  };

  return (
    <div
      className={cn(
        "inline-flex rounded-[8px] border border-[var(--color-border)] p-[1px]",
        className,
      )}
    >
      {[
        { value: "PRESENT", label: "Present" },
        { value: "LATE", label: "Late" },
        { value: "ABSENT", label: "Absent" },
        { value: "EXCUSED", label: "Excused" },
      ].map((option) => {
        const active = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={active}
            className={cn(
              "relative rounded-[6px] px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.12em] transition-all",
              active
                ? tones[option.value]
                : "text-[var(--color-muted)] hover:text-[var(--color-ink)]",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
