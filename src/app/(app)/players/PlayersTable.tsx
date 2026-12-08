"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { positionLabel } from "@/lib/positions";
import { cn } from "@/lib/utils/cn";

export type RosterTableRow = {
  playerId: string;
  jerseyNumber: number | null;
  firstName: string;
  lastName: string;
  positionCode: string;
  heightCm: number | null;
  attendanceRate: number;
  points: number;
  injured: boolean;
  injuryDescription: string | null;
  isCaptain: boolean;
};

type Props = {
  rows: RosterTableRow[];
};

const POSITIONS = [
  "OUTSIDE_HITTER",
  "OPPOSITE",
  "MIDDLE_BLOCKER",
  "SETTER",
  "LIBERO",
];

const GRID_COLS =
  "grid-cols-[48px_minmax(180px,2fr)_minmax(120px,1.2fr)_90px_minmax(140px,1.2fr)_80px_110px_32px]";

const HEADER_COLS = [
  { key: "jersey", label: "#" },
  { key: "player", label: "Player" },
  { key: "position", label: "Position" },
  { key: "height", label: "Height" },
  { key: "attendance", label: "Attendance" },
  { key: "points", label: "Points" },
  { key: "status", label: "Status" },
];

export function PlayersTable({ rows }: Props) {
  const [query, setQuery] = useState("");
  const [position, setPosition] = useState("ALL");
  const [status, setStatus] = useState("ALL");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((row) => {
      const matchesQuery =
        q.length === 0 ||
        `${row.firstName} ${row.lastName}`.toLowerCase().includes(q) ||
        String(row.jerseyNumber).includes(q);
      const matchesPosition = position === "ALL" || row.positionCode === position;
      const matchesStatus =
        status === "ALL" ||
        (status === "AVAILABLE" && !row.injured) ||
        (status === "INJURED" && row.injured);
      return matchesQuery && matchesPosition && matchesStatus;
    });
  }, [rows, query, position, status]);

  return (
    <div>
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Icon
            name="search"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]"
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name or jersey number"
            className="w-full rounded-[12px] border border-[var(--color-border)] bg-[var(--color-card-bg)] py-2.5 pl-9 pr-3 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)]/60 focus:border-[var(--color-orange-500)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--color-orange-100)]"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={position}
            onChange={(event) => setPosition(event.target.value)}
            className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-card-bg)] px-3 py-2.5 text-sm text-[var(--color-muted)] focus:border-[var(--color-orange-500)]/50 focus:outline-none"
          >
            <option value="ALL">All positions</option>
            {POSITIONS.map((code) => (
              <option key={code} value={code}>
                {positionLabel(code)}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-card-bg)] px-3 py-2.5 text-sm text-[var(--color-muted)] focus:border-[var(--color-orange-500)]/50 focus:outline-none"
          >
            <option value="ALL">All statuses</option>
            <option value="AVAILABLE">Available</option>
            <option value="INJURED">Injured</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto rounded-[16px] border border-[var(--color-border)] bg-[var(--color-card-bg)] shadow-sm">
        <div
          role="table"
          aria-label="Players"
          className={`${GRID_COLS} min-w-[760px] w-full border-[var(--color-border)]`}
        >
          {/* Header */}
          <div
            role="row"
            className={`border-b border-[var(--color-border)] bg-[var(--color-chip-bg)] px-4 py-3 text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-[var(--color-muted)]`}
          >
            {HEADER_COLS.map((col) => (
              <div
                key={col.key}
                role="columnheader"
                className={cn("min-w-0 truncate")}
              >
                {col.label}
              </div>
            ))}
            <div className="min-w-0 truncate">&nbsp;</div>
          </div>

          {/* Rows */}
          <div role="rowgroup" className="divide-y divide-[var(--color-border)]">
            {filtered.map((row) => {
              const captainTint = row.isCaptain
                ? "bg-[var(--color-orange-100)]/40"
                : "";
              return (
                <Link
                  key={row.playerId}
                  href={`/players/${row.playerId}`}
                  role="row"
                  className={cn(
                    "group grid items-center gap-x-4 px-4 py-3 transition",
                    GRID_COLS,
                    captainTint,
                    "hover:bg-[var(--color-chip-bg)]",
                  )}
                >
                  <div role="cell" className="min-w-0 truncate text-sm font-semibold text-[var(--color-muted)]">
                    {row.jerseyNumber}
                  </div>

                  <div role="cell" className="min-w-0 flex items-center gap-3">
                    <Avatar firstName={row.firstName} lastName={row.lastName} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-medium text-[var(--color-ink)]">
                          {row.firstName} {row.lastName}
                        </span>
                        {row.isCaptain ? (
                          <span className="rounded-[6px] border border-[var(--color-orange-500)]/30 bg-[var(--color-orange-100)]/60 px-2 py-0.5 text-[0.55rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-orange-700)]">
                            TEAM CAPTAIN
                          </span>
                        ) : null}
                      </div>
                      <span className="mt-0.5 block text-xs text-[var(--color-muted)]">
                        {positionLabel(row.positionCode)} · {row.heightCm ?? "—"} cm ·{" "}
                        {Math.round(row.attendanceRate)}% · {row.points} pts
                      </span>
                    </div>
                  </div>

                  <div role="cell" className="min-w-0 truncate text-sm text-[var(--color-muted)]">
                    {positionLabel(row.positionCode)}
                  </div>

                  <div role="cell" className="min-w-0 truncate text-sm text-[var(--color-muted)]">
                    {row.heightCm ? `${row.heightCm} cm` : "—"}
                  </div>

                  <div role="cell" className="min-w-0">
                    <ProgressBar
                      value={row.attendanceRate}
                      max={100}
                      tone="accent"
                      className="h-[8px] w-[120px]"
                    />
                  </div>

                  <div role="cell" className="min-w-0 truncate text-sm font-medium text-[var(--color-ink)] tabular-nums text-right">
                    {row.points}
                  </div>

                  <div role="cell" className="min-w-0 truncate">
                    {row.injured ? (
                      <Badge tone="red">Injured</Badge>
                    ) : (
                      <Badge tone="green">Available</Badge>
                    )}
                  </div>

                  <div role="cell" className="min-w-0 truncate">
                    <Icon name="arrow-right" className="h-4 w-4 text-[var(--color-muted)]/50 group-hover:text-[var(--color-orange-500)] transition" />
                  </div>
                </Link>
              );
            })}
            {filtered.length === 0 && (
              <div
                role="row"
                className={`px-4 py-12 text-center text-sm text-[var(--color-muted)]`}
              >
                <span>No players match your filters.</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <p className="mt-3 text-xs text-[var(--color-muted)]">
        Showing {filtered.length} of {rows.length} players · Lycée Carnot U18
      </p>
    </div>
  );
}
