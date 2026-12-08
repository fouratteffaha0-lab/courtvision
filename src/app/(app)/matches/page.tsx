import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { requireRole } from "@/lib/auth/current-user";
import { getMatches, matchOutcome, seasonRecord } from "@/lib/data/matches";
import {
  formatDateShort,
  formatDayNumber,
  formatMonthShort,
  formatTime,
  formatWeekdayLong,
} from "@/lib/format";

export const metadata: Metadata = { title: "Matches" };

export default async function MatchesPage() {
  const current = await requireRole("COACH", "ASSISTANT");
  const matches = await getMatches(current.team.id, current.season.id);

  const record = seasonRecord(matches);
  const scheduled = matches.filter((match) => match.status === "SCHEDULED");
  const next = scheduled[0];
  const completed = matches
    .filter((match) => match.status === "COMPLETED")
    .sort((a, b) => b.startsAt.getTime() - a.startsAt.getTime());

  return (
    <div>
      <PageHeader
        eyebrow="Workspace / Matches"
        title="Every point has a story."
        description="Your season’s fixtures, results and match sheets in one place."
        actions={
          current.role === "COACH" ? (
            <Link
              href="/matches/new"
              className="inline-flex items-center gap-2 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-card-bg)] px-3.5 py-2.5 text-sm font-semibold text-[var(--color-ink)] shadow-sm transition hover:bg-[var(--color-chip-bg)]"
            >
              <Icon name="plus" className="h-4 w-4" />
              Add match
            </Link>
          ) : null
        }
      />

      {next ? (
        <Card className="mb-6 rounded-[24px] border border-[var(--color-orange-500)]/30 bg-[var(--color-orange-100)] text-[var(--color-orange-700)]">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 flex-col items-center justify-center rounded-[20px] border border-[var(--color-orange-500)]/40 bg-[var(--color-orange-100)]/40">
                <span className="text-[0.55rem] font-bold uppercase tracking-[0.14em] text-[var(--color-orange-700)]">
                  {formatMonthShort(next.startsAt)}
                </span>
                <span className="text-2xl font-bold leading-none text-[var(--color-orange-700)]">
                  {formatDayNumber(next.startsAt)}
                </span>
              </div>
              <div>
                <p className="text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-[var(--color-orange-700)]">
                  Up next · {next.round ?? "Fixture"}
                </p>
                <p className="mt-1 text-lg font-bold text-[var(--color-orange-700)]">
                  vs {next.opponentName}
                </p>
                <p className="text-xs text-[var(--color-orange-700)]/80">
                  {formatTime(next.startsAt)} · {next.venue} ·{" "}
                  {next.homeAway === "HOME" ? "Home" : "Away"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-[var(--color-orange-700)]/80">
                {formatWeekdayLong(next.startsAt)}
              </span>
              <Badge tone="amber">Scheduled</Badge>
            </div>
          </div>
        </Card>
      ) : null}

      <Card className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] px-4 py-3">
          <div>
            <h2 className="text-sm font-semibold text-[var(--color-ink)]">
              Completed matches
            </h2>
            <p className="text-xs text-[var(--color-muted)]">
              {record.played} played · {record.wins} wins · {record.losses} losses
            </p>
          </div>
          <span className="rounded-full border border-[var(--color-border)] bg-[var(--color-chip-bg)] px-2.5 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.12em] text-[var(--color-muted)]">
            Most recent first
          </span>
        </div>
        <div className="overflow-hidden border-b border-[var(--color-border)]">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-[var(--color-chip-bg)] text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-[var(--color-muted)]">
                <th className="px-4 py-3 w-[6rem]">Date</th>
                <th className="px-4 py-3">Opponent / set scores</th>
                <th className="px-4 py-3 hidden sm:table-cell w-[8rem]">Venue</th>
                <th className="px-4 py-3 hidden sm:table-cell w-[6rem]">Result</th>
                <th className="px-4 py-3 hidden sm:table-cell w-[8rem] text-right">Match sheet</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {completed.map((match) => {
                const outcome = matchOutcome(match);
                return (
                  <tr key={match.id} className="hover:bg-[var(--color-chip-bg)]/50 transition">
                    <td className="px-4 py-3.5 text-sm text-[var(--color-muted)]">
                      {formatDateShort(match.startsAt)}
                    </td>
                    <td className="px-4 py-3.5 min-w-0">
                      <p className="text-sm font-medium text-[var(--color-ink)]">
                        {match.opponentName}
                      </p>
                      <p className="truncate text-xs text-[var(--color-muted)]">
                        {outcome.scoreline}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 hidden sm:table-cell text-sm text-[var(--color-muted)]">
                      {match.homeAway === "HOME" ? "Home" : "Away"}
                    </td>
                    <td className="px-4 py-3.5 hidden sm:table-cell">
                      <Badge
                        tone={outcome.won ? "green" : "red"}
                      >
                        {outcome.label} {outcome.setsWon}–{outcome.setsLost}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 hidden sm:table-cell text-right">
                      <Link
                        href={`/matches/${match.id}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-orange-500)]"
                      >
                        View sheet
                        <Icon name="arrow-right" className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {completed.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-sm text-[var(--color-muted)]">
                    No completed matches yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <p className="mt-3 text-xs text-[var(--color-muted)]">
        {Math.round(record.winRate)}% win rate · Sets {record.setsWon}–{record.setsLost} · All{" "}
        {completed.length} completed matches
      </p>
    </div>
  );
}
