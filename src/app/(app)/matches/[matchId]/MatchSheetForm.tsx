"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { saveMatchSheetAction, type FormState } from "@/lib/actions/matches";

const initialState: FormState = {};

export type SheetRow = {
  id: string;
  jerseyNumber: number | null;
  name: string;
  positionCode: string;
  isStarter: boolean;
  attacks: number;
  blocks: number;
  serves: number;
  aces: number;
  digs: number;
  errors: number;
};

const FIELDS = [
  { key: "att", label: "Att" },
  { key: "blk", label: "Blk" },
  { key: "srv", label: "Srv" },
  { key: "ace", label: "Ace" },
  { key: "dig", label: "Dig" },
  { key: "err", label: "Err" },
] as const;

type FieldKey = (typeof FIELDS)[number]["key"];

type RowCounts = Record<FieldKey, number>;

function rowToCounts(row: SheetRow): RowCounts {
  return {
    att: row.attacks,
    blk: row.blocks,
    srv: row.serves,
    ace: row.aces,
    dig: row.digs,
    err: row.errors,
  };
}

export function MatchSheetForm({
  matchId,
  rows,
  opponentErrors,
  formId,
  saved,
}: {
  matchId: string;
  rows: SheetRow[];
  opponentErrors: number;
  formId?: string;
  saved?: boolean;
}) {
  const [state, formAction, pending] = useActionState(saveMatchSheetAction, initialState);
  const [counts, setCounts] = useState<Record<string, RowCounts>>(() =>
    Object.fromEntries(rows.map((row) => [row.id, rowToCounts(row)])),
  );
  const [oppErrors, setOppErrors] = useState(opponentErrors);

  const pointsFor = (rowId: string) => {
    const c = counts[rowId];
    return c.att + c.blk + c.ace;
  };

  const totals = rows.reduce(
    (acc, row) => {
      const c = counts[row.id];
      acc.att += c.att;
      acc.blk += c.blk;
      acc.srv += c.srv;
      acc.ace += c.ace;
      acc.dig += c.dig;
      acc.err += c.err;
      acc.points += c.att + c.blk + c.ace;
      return acc;
    },
    { att: 0, blk: 0, srv: 0, ace: 0, dig: 0, err: 0, points: 0 },
  );

  const update = (rowId: string, key: FieldKey, value: string) => {
    const digits = value.replace(/[^\d]/g, "").slice(0, 3);
    const next = digits === "" ? 0 : Math.min(999, Number(digits));
    setCounts((prev) => ({
      ...prev,
      [rowId]: { ...prev[rowId], [key]: next },
    }));
  };

  return (
    <form action={formAction} id={formId} className="space-y-4">
      <input type="hidden" name="matchId" value={matchId} />

      {state.error ? (
        <div className="rounded-[12px] border border-[var(--color-red-bg)] bg-[var(--color-red-bg)]/50 p-4">
          <p className="text-sm text-[var(--color-red-text)]">{state.error}</p>
        </div>
      ) : null}

      <div className="overflow-hidden rounded-[16px] border border-[var(--color-border)] bg-[var(--color-card-bg)] shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] px-4 py-3">
          <div>
            <h2 className="text-sm font-semibold text-[var(--color-ink)]">
              Player statistics
            </h2>
            <p className="text-xs text-[var(--color-muted)]">
              All {rows.length} players · Whole match · Enter counts. Points = attacks +
              blocks + aces.
            </p>
          </div>
          <span
            className={
              saved
                ? "rounded-full border border-[var(--color-green-bg)] bg-[var(--color-green-bg)] px-2.5 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.12em] text-[var(--color-green-text)]"
                : "rounded-full border border-[var(--color-amber-bg)] bg-[var(--color-amber-bg)] px-2.5 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.12em] text-[var(--color-amber-text)]"
            }
          >
            {saved ? "All changes saved" : "Unsaved changes"}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-[var(--color-chip-bg)] text-[0.6rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]">
                <th className="px-3 py-2 text-left">#</th>
                <th className="px-3 py-2 text-left">Player</th>
                <th className="px-2 py-2 text-left">Pos</th>
                {FIELDS.map((field) => (
                  <th key={field.key} className="px-1 py-2 text-center">
                    {field.label}
                  </th>
                ))}
                <th className="px-3 py-2 text-right">Pts</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {rows.map((row) => (
                <tr key={row.id} className="hover:bg-[var(--color-chip-bg)]/40 transition">
                  <td className="px-3 py-1.5 font-mono text-xs text-[var(--color-muted)]">
                    {row.jerseyNumber ?? "—"}
                  </td>
                  <td className="px-3 py-1.5">
                    <span className="flex items-center gap-2">
                      <span className="font-medium text-[var(--color-ink)]">{row.name}</span>
                      {row.isStarter ? (
                        <span className="rounded-[6px] border border-[var(--color-orange-500)]/30 bg-[var(--color-orange-100)]/60 px-1.5 py-0.5 text-[0.55rem] font-semibold uppercase tracking-wide text-[var(--color-orange-700)]">
                          Start
                        </span>
                      ) : null}
                    </span>
                  </td>
                  <td className="px-2 py-1.5 text-xs text-[var(--color-muted)]">
                    {row.positionCode}
                  </td>
                  {FIELDS.map((field) => (
                    <td key={field.key} className="px-1 py-1.5">
                      <input
                        name={`${field.key}_${row.id}`}
                        value={counts[row.id][field.key]}
                        onChange={(event) => update(row.id, field.key, event.target.value)}
                        inputMode="numeric"
                        aria-label={`${row.name} ${field.label}`}
                        className="h-8 w-12 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-card-bg)] px-1 text-center text-sm tabular-nums text-[var(--color-ink)] focus:border-[var(--color-orange-500)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--color-orange-100)]"
                      />
                    </td>
                  ))}
                  <td className="px-3 py-1.5 text-right font-bold tabular-nums bg-[var(--color-orange-100)]/40 text-[var(--color-orange-700)]">
                    {pointsFor(row.id)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-[var(--color-border)] text-sm font-semibold bg-[var(--color-chip-bg)]">
                <td className="px-3 py-2.5" />
                <td className="px-3 py-2.5">Team totals</td>
                <td />
                <td className="px-1 py-2.5 text-center tabular-nums text-[var(--color-muted)]">{totals.att}</td>
                <td className="px-1 py-2.5 text-center tabular-nums text-[var(--color-muted)]">{totals.blk}</td>
                <td className="px-1 py-2.5 text-center tabular-nums text-[var(--color-muted)]">{totals.srv}</td>
                <td className="px-1 py-2.5 text-center tabular-nums text-[var(--color-muted)]">{totals.ace}</td>
                <td className="px-1 py-2.5 text-center tabular-nums text-[var(--color-muted)]">{totals.dig}</td>
                <td className="px-1 py-2.5 text-center tabular-nums text-[var(--color-muted)]">{totals.err}</td>
                <td className="px-3 py-2.5 text-right tabular-nums text-[var(--color-orange-700)] font-bold bg-[var(--color-orange-100)]/40">
                  {totals.points}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
        <p className="border-t border-[var(--color-border)] px-4 py-2 text-[0.65rem] text-[var(--color-muted)]">
          Attacks = successful attacks · Serves = attempts · Aces are included in serves · Digs
          and errors do not add points.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-[16px] border border-[var(--color-border)] bg-[var(--color-card-bg)] p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <label className="flex items-center gap-3 text-sm">
            <span className="text-[var(--color-muted)]">Opponent errors</span>
            <input
              name="opponentErrors"
              value={oppErrors}
              onChange={(event) =>
                setOppErrors(
                  Math.min(999, Number(event.target.value.replace(/[^\d]/g, "")) || 0),
                )
              }
              inputMode="numeric"
              className="h-9 w-20 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-card-bg)] px-2 text-center text-sm tabular-nums text-[var(--color-ink)] focus:border-[var(--color-orange-500)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--color-orange-100)]"
            />
          </label>
          <p className="text-[0.65rem] text-[var(--color-muted)]">Changes are not saved automatically.</p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/matches"
            className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-card-bg)] px-4 py-2.5 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-chip-bg)]"
          >
            Back to matches
          </Link>
          <button
            type="submit"
            disabled={pending}
            className="rounded-[12px] bg-[var(--color-orange-500)] px-4 py-2.5 text-sm font-semibold text-[var(--color-navy-900)] transition hover:bg-[var(--color-orange-700)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? "Saving…" : "Save match sheet"}
          </button>
        </div>
      </div>
    </form>
  );
}
