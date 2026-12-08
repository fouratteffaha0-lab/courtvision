"use client";

import Link from "next/link";
import { useActionState } from "react";
import { createMatchAction, type FormState } from "@/lib/actions/matches";
import { Card } from "@/components/ui/Card";
import { FormField, FormInput } from "@/components/ui/FormField";

const initialState: FormState = {};

export function NewMatchForm() {
  const [state, formAction, pending] = useActionState(createMatchAction, initialState);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
      {state.error ? (
        <div className="lg:col-span-2 rounded-[12px] border border-[var(--color-red-bg)] bg-[var(--color-red-bg)]/50 p-4">
          <p className="text-sm text-[var(--color-red-text)]">{state.error}</p>
        </div>
      ) : null}

      <Card>
        <div className="space-y-4">
          <FormField label="Opponent *" required error={errors.opponentName}>
            <input
              id="opponentName"
              name="opponentName"
              placeholder="e.g. Lycée Montaigne"
              defaultValue=""
              className="w-full rounded-[12px] border border-[var(--color-border)] bg-[var(--color-card-bg)] px-3.5 py-2.5 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)]/60 focus:border-[var(--color-orange-500)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--color-orange-100)]"
            />
            {errors.opponentName ? (
              <p className="mt-1 text-xs text-[var(--color-red-text)]">{errors.opponentName}</p>
            ) : null}
          </FormField>

          <div className="grid gap-4 sm:grid-cols-3">
            <FormField label="Date *" required error={errors.date}>
              <input
                id="date"
                name="date"
                type="date"
                defaultValue="2025-11-12"
                className="w-full rounded-[12px] border border-[var(--color-border)] bg-[var(--color-card-bg)] px-3.5 py-2.5 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)]/60 focus:border-[var(--color-orange-500)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--color-orange-100)]"
              />
              {errors.date ? (
                <p className="mt-1 text-xs text-[var(--color-red-text)]">{errors.date}</p>
              ) : null}
            </FormField>
            <FormField label="Start time *" required error={errors.startTime}>
              <input
                id="startTime"
                name="startTime"
                type="time"
                defaultValue="15:00"
                className="w-full rounded-[12px] border border-[var(--color-border)] bg-[var(--color-card-bg)] px-3.5 py-2.5 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)]/60 focus:border-[var(--color-orange-500)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--color-orange-100)]"
              />
              {errors.startTime ? (
                <p className="mt-1 text-xs text-[var(--color-red-text)]">{errors.startTime}</p>
              ) : null}
            </FormField>
            <FormField label="Venue type *" required>
              <select
                id="homeAway"
                name="homeAway"
                defaultValue="HOME"
                className="w-full rounded-[12px] border border-[var(--color-border)] bg-[var(--color-card-bg)] px-3.5 py-2.5 text-sm text-[var(--color-ink)] focus:border-[var(--color-orange-500)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--color-orange-100)]"
              >
                <option value="HOME">Home</option>
                <option value="AWAY">Away</option>
                <option value="NEUTRAL">Neutral</option>
              </select>
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Place">
              <input
                id="venue"
                name="venue"
                placeholder="e.g. Gymnase Carnot"
                className="w-full rounded-[12px] border border-[var(--color-border)] bg-[var(--color-card-bg)] px-3.5 py-2.5 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)]/60 focus:border-[var(--color-orange-500)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--color-orange-100)]"
              />
            </FormField>
            <FormField label="Round">
              <input
                id="round"
                name="round"
                placeholder="e.g. Round 10"
                className="w-full rounded-[12px] border border-[var(--color-border)] bg-[var(--color-card-bg)] px-3.5 py-2.5 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)]/60 focus:border-[var(--color-orange-500)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--color-orange-100)]"
              />
            </FormField>
          </div>

          <FormField label="Competition">
            <input
              id="competition"
              name="competition"
              defaultValue="League"
              className="w-full rounded-[12px] border border-[var(--color-border)] bg-[var(--color-card-bg)] px-3.5 py-2.5 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)]/60 focus:border-[var(--color-orange-500)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--color-orange-100)]"
            />
          </FormField>
        </div>
      </Card>

      <Card className="lg:col-span-1">
        <h2 className="mb-3 text-sm font-semibold text-[var(--color-ink)]">Fixture details</h2>
        <p className="text-xs text-[var(--color-muted)] leading-5">
          Add an upcoming fixture. Once it is played, open the match sheet to record set
          scores and player statistics.
        </p>
      </Card>

      <div className="flex items-center justify-end gap-2 lg:col-span-2">
        <Link
          href="/matches"
          className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-card-bg)] px-4 py-2.5 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-chip-bg)]"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={pending}
          className="rounded-[12px] bg-[var(--color-orange-500)] px-4 py-2.5 text-sm font-semibold text-[var(--color-navy-900)] transition hover:bg-[var(--color-orange-700)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Adding…" : "Add match"}
        </button>
      </div>
    </form>
  );
}
