"use client";

import Link from "next/link";
import { useActionState } from "react";
import { createPlayerAction, updatePlayerAction, type PlayerFormState } from "@/lib/actions/players";
import { POSITION_OPTIONS } from "@/lib/positions";
import { positionLabel } from "@/lib/positions";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { FormField, FormInput, FormSelect } from "@/components/ui/FormField";
import { cn } from "@/lib/utils/cn";

type PlayerFormValues = {
  playerId?: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  jerseyNumber: string;
  positionCode: string;
  heightCm: string;
  weightKg: string;
  isCaptain: boolean;
};

type PlayerFormProps = {
  mode: "create" | "edit";
  teamName: string;
  defaultValues: PlayerFormValues;
  statusLabel?: string;
};

const initialState: PlayerFormState = {};

export function PlayerForm({ mode, teamName, defaultValues, statusLabel }: PlayerFormProps) {
  const action = mode === "create" ? createPlayerAction : updatePlayerAction;
  const [state, formAction, pending] = useActionState(action, initialState);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
      {defaultValues.playerId ? (
        <input type="hidden" name="playerId" value={defaultValues.playerId} />
      ) : null}

      {state.error ? (
        <div className="lg:col-span-2 rounded-[12px] border border-[var(--color-red-bg)] bg-[var(--color-red-bg)]/50 p-4">
          <p className="text-sm text-[var(--color-red-text)]">{state.error}</p>
        </div>
      ) : null}

      <Card>
        <div className="space-y-4">
          <div>
            <h2 className="mb-4 text-sm font-semibold text-[var(--color-ink)]">Personal information</h2>
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <FormInput
                  label="First name"
                  required
                  error={errors.firstName}
                  id="firstName"
                  name="firstName"
                  defaultValue={defaultValues.firstName}
                  placeholder="e.g. Lucas"
                />
                <FormInput
                  label="Last name"
                  required
                  error={errors.lastName}
                  id="lastName"
                  name="lastName"
                  defaultValue={defaultValues.lastName}
                  placeholder="e.g. Moreau"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormInput
                  label="Birth date"
                  required
                  error={errors.birthDate}
                  id="birthDate"
                  name="birthDate"
                  type="date"
                  defaultValue={defaultValues.birthDate}
                />
                <FormInput
                  label="Team"
                  error={null}
                  id="team"
                  name="team"
                  value={teamName}
                  readOnly
                  className="text-[var(--color-muted)]"
                />
              </div>
            </div>
          </div>

          <div>
            <h2 className="mb-4 text-sm font-semibold text-[var(--color-ink)]">On the court</h2>
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <FormInput
                  label="Jersey number"
                  required
                  error={errors.jerseyNumber}
                  id="jerseyNumber"
                  name="jerseyNumber"
                  type="number"
                  min={1}
                  max={99}
                  defaultValue={defaultValues.jerseyNumber}
                  placeholder="01–99"
                />
                <FormSelect
                  label="Position"
                  required
                  error={errors.positionCode}
                  id="positionCode"
                  name="positionCode"
                  defaultValue={defaultValues.positionCode}
                >
                  <option value="">Select a position</option>
                  {POSITION_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </FormSelect>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormInput
                  label="Height (cm)"
                  id="heightCm"
                  name="heightCm"
                  type="number"
                  defaultValue={defaultValues.heightCm}
                  placeholder="e.g. 186"
                />
                <FormInput
                  label="Weight (kg)"
                  id="weightKg"
                  name="weightKg"
                  type="number"
                  defaultValue={defaultValues.weightKg}
                  placeholder="e.g. 75"
                />
              </div>
              <p className="text-[0.7rem] text-[var(--color-muted)]">
                Positions: Setter · Libero · Outside hitter · Middle blocker · Opposite
              </p>
              {statusLabel ? (
                <div className="flex items-center justify-between rounded-[12px] border border-[var(--color-border)] bg-[var(--color-chip-bg)] px-3.5 py-2.5 text-sm">
                  <span className="text-[var(--color-muted)]">Player status</span>
                  <span className="font-medium text-[var(--color-ink)]">{statusLabel}</span>
                </div>
              ) : null}
              <label className="flex items-center gap-2 text-sm text-[var(--color-muted)]">
                <input
                  type="checkbox"
                  name="isCaptain"
                  defaultChecked={defaultValues.isCaptain}
                  className="h-4 w-4 rounded border-[var(--color-border)] bg-[var(--color-card-bg)] text-[var(--color-orange-500)] focus:ring-[var(--color-orange-500)]/30"
                />
                Team captain
              </label>
            </div>
          </div>
        </div>
      </Card>

      <Card className="lg:col-span-1">
        <div className="space-y-4">
          <div className="border-2 border-dashed border-[var(--color-border)] rounded-[16px] bg-[var(--color-chip-bg)] p-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-card-bg)] mx-auto mb-3 text-[var(--color-muted)]">
              <Icon name="image" className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium text-[var(--color-ink)]">Add player photo</p>
            <p className="mt-1 text-xs text-[var(--color-muted)]">
              Drag and drop or click to upload
            </p>
          </div>

          <div className="rounded-[16px] border border-[var(--color-border)] bg-[var(--color-card-bg)] p-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
              Snapshot
            </p>
            <div className="flex items-center gap-3">
              <Avatar firstName={defaultValues.firstName} lastName={defaultValues.lastName} size="lg" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-[var(--color-ink)]">
                  {defaultValues.firstName || "—"} {defaultValues.lastName || "—"}
                </p>
                <p className="text-xs text-[var(--color-muted)]">
                  {defaultValues.positionCode ? positionLabel(defaultValues.positionCode) : "—"} · #{defaultValues.jerseyNumber ?? "—"}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-[16px] border border-[var(--color-border)] bg-[var(--color-card-bg)] p-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
              Status
            </p>
            <div className="flex items-center justify-between">
              <span className="text-sm text-[var(--color-muted)]">Player status</span>
              <Badge tone={statusLabel === "Injured" ? "red" : "green"}>
                {statusLabel ?? "Available"}
              </Badge>
            </div>
            <p className="mt-2 text-[0.65rem] text-[var(--color-muted)]">
              Injuries are tracked on the player’s profile and attendance sheet.
            </p>
          </div>
        </div>
      </Card>

      <p className="text-[0.7rem] text-[var(--color-muted)] lg:col-span-2">* Required fields</p>

      <div className="flex items-center justify-end gap-2 lg:col-span-2">
        <Link
          href={mode === "edit" && defaultValues.playerId ? `/players/${defaultValues.playerId}` : "/players"}
          className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-card-bg)] px-4 py-2.5 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-chip-bg)]"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={pending}
          className="rounded-[12px] bg-[var(--color-orange-500)] px-4 py-2.5 text-sm font-semibold text-[var(--color-navy-900)] transition hover:bg-[var(--color-orange-700)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending
            ? "Saving…"
            : mode === "create"
              ? "Add player"
              : "Save changes"}
        </button>
      </div>
    </form>
  );
}
