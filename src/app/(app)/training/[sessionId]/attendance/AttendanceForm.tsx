"use client";

import Link from "next/link";
import { useActionState, useMemo, useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { saveAttendanceAction, type FormState } from "@/lib/actions/training";
import { positionLabel } from "@/lib/positions";
import { cn } from "@/lib/utils/cn";

export type AttendancePlayer = {
  rosterId: string;
  jerseyNumber: number | null;
  firstName: string;
  lastName: string;
  positionCode: string;
  status: string;
  note: string | null;
  injured: boolean;
  injuryDescription: string | null;
};

const initialState: FormState = {};

export function AttendanceForm({
  sessionId,
  players,
  enteredBy,
  formId,
}: {
  sessionId: string;
  players: AttendancePlayer[];
  enteredBy?: string;
  formId?: string;
}) {
  const [state, formAction, pending] = useActionState(saveAttendanceAction, initialState);  const [statuses, setStatuses] = useState<Record<string, string>>(() =>
    Object.fromEntries(players.map((player) => [player.rosterId, player.status])),
  );

  const attending = useMemo(
    () =>
      players.filter((player) => {
        const value = statuses[player.rosterId];
        return value === "PRESENT" || value === "LATE";
      }).length,
    [players, statuses],
  );

  const counts = useMemo(() => {
    const tally: Record<string, number> = {
      PRESENT: 0,
      LATE: 0,
      ABSENT: 0,
      EXCUSED: 0,
    };
    for (const player of players) {
      const value = statuses[player.rosterId] ?? "PRESENT";
      tally[value] = (tally[value] ?? 0) + 1;
    }
    return tally;
  }, [players, statuses]);

  const setAll = (value: string) => {
    setStatuses(Object.fromEntries(players.map((player) => [player.rosterId, value])));
  };

  return (
    <form action={formAction} id={formId} className="space-y-4">
      <input type="hidden" name="sessionId" value={sessionId} />

      {state.error ? (
        <div className="rounded-[12px] border border-[var(--color-red-bg)] bg-[var(--color-red-bg)]/50 p-4">
          <p className="text-sm text-[var(--color-red-text)]">{state.error}</p>
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { key: "PRESENT", label: "Present", hint: "On time and ready", tone: "green" },
          { key: "LATE", label: "Late", hint: "Counts as attended", tone: "amber" },
          { key: "ABSENT", label: "Absent", hint: "Did not attend", tone: "red" },
          { key: "EXCUSED", label: "Excused", hint: "Stays in the total", tone: "slate" },
        ].map((tile) => (
          <div key={tile.key} className="rounded-[16px] border border-[var(--color-border)] bg-[var(--color-card-bg)] p-4 shadow-sm">
            <p className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
              {tile.label}
            </p>
            <p className={`mt-2 text-2xl font-semibold`}>
              {counts[tile.key] ?? 0}
            </p>
            <p className="mt-1 text-[0.62rem] text-[var(--color-muted)]">{tile.hint}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[var(--color-border)] bg-[var(--color-card-bg)] px-4 py-3 shadow-sm">
        <p className="text-sm text-[var(--color-muted)]">
          <span className="font-semibold text-[var(--color-ink)]">{players.length} players</span> ·{" "}
          <span className="font-semibold text-[var(--color-ink)]">{attending} attending</span> (
          {Math.round((attending / Math.max(players.length, 1)) * 100)}%)
        </p>
        <button
          type="button"
          onClick={() => setAll("PRESENT")}
          className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-card-bg)] px-3 py-1.5 text-xs font-medium text-[var(--color-muted)] transition hover:bg-[var(--color-chip-bg)] hover:text-[var(--color-ink)]"
        >
          Mark all present
        </button>
      </div>

      <div className="overflow-hidden rounded-[16px] border border-[var(--color-border)] bg-[var(--color-card-bg)] shadow-sm">
        <div className="hidden grid-cols-[1fr_7rem_15rem_10rem] items-center gap-3 border-b border-[var(--color-border)] px-4 py-3 text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-[var(--color-muted)] md:grid">
          <span>Player</span>
          <span>Position</span>
          <span>Attendance status</span>
          <span>Note</span>
        </div>

        <ul className="divide-y divide-[var(--color-border)]">
          {players.map((player) => (
            <li
              key={player.rosterId}
              className="grid gap-3 px-4 py-3 md:grid-cols-[1fr_7rem_15rem_10rem] md:items-center"
            >
              <div className="flex items-center gap-3">
                <Avatar firstName={player.firstName} lastName={player.lastName} size="sm" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-medium text-[var(--color-ink)]">
                      #{player.jerseyNumber} {player.firstName} {player.lastName}
                    </p>
                    {player.injured ? <Badge tone="amber">Injured</Badge> : null}
                  </div>
                </div>
              </div>

              <p className="text-xs text-[var(--color-muted)] md:text-sm">
                {positionLabel(player.positionCode)}
              </p>

              <div className="flex flex-wrap gap-1.5">
                {[
                  { value: "PRESENT", label: "Present" },
                  { value: "LATE", label: "Late" },
                  { value: "ABSENT", label: "Absent" },
                  { value: "EXCUSED", label: "Excused" },
                ].map((option) => {
                  const active = statuses[player.rosterId] === option.value;
                  return (
                    <label
                      key={option.value}
                      className={cn(
                        "cursor-pointer rounded-[8px] border px-2.5 py-1 text-xs font-medium transition-all",
                        active
                          ? "border-[var(--color-border)] bg-[var(--color-card-bg)] text-[var(--color-ink)] shadow-sm"
                          : "border-[var(--color-border)] text-[var(--color-muted)] hover:bg-[var(--color-chip-bg)]",
                      )}
                    >
                      <input
                        type="radio"
                        name={`status_${player.rosterId}`}
                        value={option.value}
                        checked={active}
                        onChange={() =>
                          setStatuses((prev) => ({
                            ...prev,
                            [player.rosterId]: option.value,
                          }))
                        }
                        className="sr-only"
                      />
                      {option.label}
                      {active && <Icon name="check" className="h-3 w-3 ml-1" />}
                    </label>
                  );
                })}
              </div>

              <input
                name={`note_${player.rosterId}`}
                defaultValue={player.note ?? ""}
                placeholder="Optional note"
                className="w-full rounded-[10px] border border-[var(--color-border)] bg-[var(--color-card-bg)] px-2.5 py-1.5 text-xs text-[var(--color-ink)] placeholder:text-[var(--color-muted)]/60 focus:border-[var(--color-orange-500)]/50 focus:outline-none"
              />
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs text-[var(--color-muted)]">
            Present + late = attended. Excused absences are recorded separately but stay in the
            denominator.
          </p>
          {enteredBy ? (
            <p className="mt-1 text-[0.65rem] text-[var(--color-muted)]">
              Entered by {enteredBy}
            </p>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/training"
            className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-card-bg)] px-4 py-2.5 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-chip-bg)]"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={pending}
            className="inline-flex items-center gap-2 rounded-[12px] bg-[var(--color-orange-500)] px-4 py-2.5 text-sm font-semibold text-[var(--color-navy-900)] transition hover:bg-[var(--color-orange-700)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Icon name="save" className="h-4 w-4" />
            {pending ? "Saving…" : "Save attendance"}
          </button>
        </div>
      </div>
    </form>
  );
}
