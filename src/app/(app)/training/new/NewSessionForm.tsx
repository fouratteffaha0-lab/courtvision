"use client";

import Link from "next/link";
import { useActionState, useMemo, useState } from "react";
import { createSessionAction, type FormState } from "@/lib/actions/training";
import { Card } from "@/components/ui/Card";
import { FormField, FormInput } from "@/components/ui/FormField";
import { cn } from "@/lib/utils/cn";

const initialState: FormState = {};

const labelClass = "mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-muted)]";

const THEME_SUGGESTIONS = [
  "Serve & receive",
  "Team defense",
  "Blocking footwork",
  "Serve consistency",
  "Match preparation",
  "Defensive systems",
  "Attack transitions",
  "Attack patterns",
];

export function NewSessionForm() {
  const [state, formAction, pending] = useActionState(createSessionAction, initialState);
  const errors = state.fieldErrors ?? {};

  const [startTime, setStartTime] = useState("17:00");
  const [duration, setDuration] = useState("90");

  const endsAt = useMemo(() => {
    const match = /^(\d{2}):(\d{2})$/.exec(startTime);
    const minutes = Number(duration);
    if (!match || Number.isNaN(minutes)) return "—";
    const total = Number(match[1]) * 60 + Number(match[2]) + minutes;
    const hours = Math.floor((total % (24 * 60)) / 60);
    const mins = total % 60;
    return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
  }, [startTime, duration]);

  return (
    <form action={formAction} className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
      {state.error ? (
        <div className="lg:col-span-2 rounded-[12px] border border-[var(--color-red-bg)] bg-[var(--color-red-bg)]/50 p-4">
          <p className="text-sm text-[var(--color-red-text)]">{state.error}</p>
        </div>
      ) : null}

      <Card>
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Date" required error={errors.date}>
              <input
                id="date"
                name="date"
                type="date"
                defaultValue="2025-11-03"
                className="w-full rounded-[12px] border border-[var(--color-border)] bg-[var(--color-card-bg)] px-3.5 py-2.5 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)]/60 focus:border-[var(--color-orange-500)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--color-orange-100)]"
              />
              {errors.date ? <p className="mt-1 text-xs text-[var(--color-red-text)]">{errors.date}</p> : null}
            </FormField>
            <FormField label="Duration (minutes)" required error={errors.durationMinutes}>
              <input
                id="durationMinutes"
                name="durationMinutes"
                type="number"
                min={15}
                max={300}
                value={duration}
                onChange={(event) => setDuration(event.target.value)}
                className="w-full rounded-[12px] border border-[var(--color-border)] bg-[var(--color-card-bg)] px-3.5 py-2.5 text-sm text-[var(--color-ink)] focus:border-[var(--color-orange-500)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--color-orange-100)]"
              />
              {errors.durationMinutes ? (
                <p className="mt-1 text-xs text-[var(--color-red-text)]">{errors.durationMinutes}</p>
              ) : null}
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Start time" required error={errors.startTime}>
              <input
                id="startTime"
                name="startTime"
                type="time"
                value={startTime}
                onChange={(event) => setStartTime(event.target.value)}
                className="w-full rounded-[12px] border border-[var(--color-border)] bg-[var(--color-card-bg)] px-3.5 py-2.5 text-sm text-[var(--color-ink)] focus:border-[var(--color-orange-500)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--color-orange-100)]"
              />
              {errors.startTime ? (
                <p className="mt-1 text-xs text-[var(--color-red-text)]">{errors.startTime}</p>
              ) : null}
            </FormField>
            <FormField label="Ends at">
              <div className="w-full rounded-[12px] border border-[var(--color-border)] bg-[var(--color-chip-bg)] px-3.5 py-2.5 text-sm text-[var(--color-muted)]">
                {endsAt}
              </div>
            </FormField>
          </div>

          <FormField label="Theme" required error={errors.theme}>
            <input
              id="theme"
              name="theme"
              list="theme-suggestions"
              placeholder="e.g. Serve & receive"
              className="w-full rounded-[12px] border border-[var(--color-border)] bg-[var(--color-card-bg)] px-3.5 py-2.5 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)]/60 focus:border-[var(--color-orange-500)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--color-orange-100)]"
            />
            <datalist id="theme-suggestions">
              {THEME_SUGGESTIONS.map((theme) => (
                <option key={theme} value={theme} />
              ))}
            </datalist>
            {errors.theme ? <p className="mt-1 text-xs text-[var(--color-red-text)]">{errors.theme}</p> : null}
          </FormField>

          <FormField label="Place" required error={errors.venue}>
            <input
              id="venue"
              name="venue"
              defaultValue="Gymnase Carnot"
              className="w-full rounded-[12px] border border-[var(--color-border)] bg-[var(--color-card-bg)] px-3.5 py-2.5 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)]/60 focus:border-[var(--color-orange-500)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--color-orange-100)]"
            />
            {errors.venue ? <p className="mt-1 text-xs text-[var(--color-red-text)]">{errors.venue}</p> : null}
          </FormField>
        </div>
      </Card>

      <Card className="lg:col-span-1">
        <h2 className="mb-3 text-sm font-semibold text-[var(--color-ink)]">Good to know</h2>
        <p className="mb-4 text-xs text-[var(--color-muted)] leading-5">
          All 12 roster players will appear on the attendance sheet. Only a coach can
          schedule sessions. Attendance can be recorded by coaches and assistants.
        </p>
        <div className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-chip-bg)] p-4 text-xs text-[var(--color-muted)]">
          <p className="font-medium text-[var(--color-ink)]">New session</p>
          <p className="mt-0.5">Lycée Carnot U18 · 2025–26</p>
        </div>
      </Card>

      <div className="flex items-center justify-end gap-2 lg:col-span-2">
        <Link
          href="/training"
          className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-card-bg)] px-4 py-2.5 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-chip-bg)]"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={pending}
          className="rounded-[12px] bg-[var(--color-orange-500)] px-4 py-2.5 text-sm font-semibold text-[var(--color-navy-900)] transition hover:bg-[var(--color-orange-700)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Creating…" : "Create session"}
        </button>
      </div>
    </form>
  );
}
