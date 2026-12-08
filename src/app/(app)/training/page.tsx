import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Card } from "@/components/ui/Card";
import { requireRole } from "@/lib/auth/current-user";
import { getMatches, matchOutcome } from "@/lib/data/matches";
import { DEMO_NOW, isDemoToday } from "@/lib/data/time";
import { getTrainingSessions } from "@/lib/data/training";
import {
  addMonthsUTC,
  formatDateShort,
  formatMonthYear,
  formatTime,
  formatWeekday,
} from "@/lib/format";
import { NewSessionButton } from "./NewSessionButton";

export const metadata: Metadata = { title: "Training" };

const WEEKDAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

function dayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export default async function TrainingPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string; view?: string }>;
}) {
  const current = await requireRole("COACH", "ASSISTANT");
  const { month, view } = await searchParams;
  const listView = view === "list";

  const parsedMonth = month && /^\d{4}-\d{2}$/.test(month) ? month : null;
  const monthAnchor = parsedMonth
    ? new Date(`${parsedMonth}-01T00:00:00.000Z`)
    : new Date(Date.UTC(DEMO_NOW.getUTCFullYear(), DEMO_NOW.getUTCMonth(), 1));

  const [sessions, matches] = await Promise.all([
    getTrainingSessions(current.team.id, current.season.id),
    getMatches(current.team.id, current.season.id),
  ]);

  const sessionsByDay = new Map<string, typeof sessions>();
  for (const session of sessions) {
    const key = dayKey(session.startsAt);
    const bucket = sessionsByDay.get(key) ?? [];
    bucket.push(session);
    sessionsByDay.set(key, bucket);
  }

  const matchesByDay = new Map<string, typeof matches>();
  for (const match of matches) {
    const key = dayKey(match.startsAt);
    const bucket = matchesByDay.get(key) ?? [];
    bucket.push(match);
    matchesByDay.set(key, bucket);
  }

  const year = monthAnchor.getUTCFullYear();
  const monthIndex = monthAnchor.getUTCMonth();
  const firstOfMonth = new Date(Date.UTC(year, monthIndex, 1));
  const leading = (firstOfMonth.getUTCDay() + 6) % 7;

  const cells: Array<{ date: Date; inMonth: boolean }> = [];
  const gridStart = new Date(Date.UTC(year, monthIndex, 1 - leading));
  for (let i = 0; i < 42; i += 1) {
    const date = new Date(gridStart.getTime() + i * 24 * 60 * 60 * 1000);
    cells.push({ date, inMonth: date.getUTCMonth() === monthIndex });
  }

  const prevMonth = addMonthsUTC(monthAnchor, -1);
  const nextMonth = addMonthsUTC(monthAnchor, 1);
  const monthParam = (date: Date) =>
    `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;

  const latest = sessions
    .filter((session) => session.status === "COMPLETED")
    .sort((a, b) => b.startsAt.getTime() - a.startsAt.getTime())[0];
  const upcoming = sessions
    .filter((session) => session.status === "SCHEDULED")
    .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime())[0];

  const monthSessions = sessions.filter(
    (session) =>
      session.startsAt.getUTCFullYear() === year &&
      session.startsAt.getUTCMonth() === monthIndex,
  );
  const monthMatches = matches.filter(
    (match) =>
      match.startsAt.getUTCFullYear() === year &&
      match.startsAt.getUTCMonth() === monthIndex,
  );

  const canSchedule = current.role === "COACH";

  return (
    <div>
      <PageHeader
        eyebrow="Workspace / Training"
        title="Make every session count."
        description="Plan, prepare and keep the whole team moving forward."
        actions={canSchedule ? <NewSessionButton /> : null}
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Link
            href={`/training?month=${monthParam(prevMonth)}${listView ? "&view=list" : ""}`}
            aria-label="Previous month"
            className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-[var(--color-border)] bg-[var(--color-card-bg)] text-[var(--color-muted)] transition hover:bg-[var(--color-chip-bg)] hover:text-[var(--color-ink)]"
          >
            <Icon name="chevron-left" className="h-4 w-4" />
          </Link>
          <p className="min-w-[9rem] text-center text-sm font-semibold text-[var(--color-ink)]">
            {formatMonthYear(monthAnchor)}
          </p>
          <Link
            href={`/training?month=${monthParam(nextMonth)}${listView ? "&view=list" : ""}`}
            aria-label="Next month"
            className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-[var(--color-border)] bg-[var(--color-card-bg)] text-[var(--color-muted)] transition hover:bg-[var(--color-chip-bg)] hover:text-[var(--color-ink)]"
          >
            <Icon name="chevron-right" className="h-4 w-4" />
          </Link>
        </div>

        <div className="flex items-center gap-1 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-chip-bg)] p-1">
          <Link
            href={`/training?month=${monthParam(monthAnchor)}`}
            className={
              !listView
                ? "rounded-[8px] bg-[var(--color-orange-100)] px-3 py-1.5 text-xs font-semibold text-[var(--color-orange-700)]"
                : "rounded-[8px] px-3 py-1.5 text-xs font-medium text-[var(--color-muted)] hover:text-[var(--color-ink)]"
            }
          >
            Month
          </Link>
          <Link
            href={`/training?month=${monthParam(monthAnchor)}&view=list`}
            className={
              listView
                ? "rounded-[8px] bg-[var(--color-orange-100)] px-3 py-1.5 text-xs font-semibold text-[var(--color-orange-700)]"
                : "rounded-[8px] px-3 py-1.5 text-xs font-medium text-[var(--color-muted)] hover:text-[var(--color-ink)]"
            }
          >
            List
          </Link>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_20rem] lg:items-start">
        <div className="space-y-4">
          {listView ? (
            <Panel>
              <ul className="divide-y divide-[var(--color-border)]">
                {sessions.map((session) => (
                  <li key={session.id}>
                    <Link
                      href={`/training/${session.id}/attendance`}
                      className="flex flex-col gap-2 px-4 py-3 transition hover:bg-[var(--color-chip-bg)] sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 flex-col items-center justify-center rounded-[10px] border border-[var(--color-border)] bg-[var(--color-chip-bg)] text-[0.6rem] font-semibold uppercase text-[var(--color-muted)]">
                          {formatWeekday(session.startsAt)}
                        </span>
                        <div>
                          <p className="text-sm font-medium text-[var(--color-ink)]">
                            {session.theme}
                          </p>
                          <p className="text-xs text-[var(--color-muted)]">
                            {formatDateShort(session.startsAt)} ·{" "}
                            {formatTime(session.startsAt)}–{formatTime(session.endsAt)} ·{" "}
                            {session.venue}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 pl-[3.25rem] sm:pl-0">
                        {session.status === "SCHEDULED" ? (
                          <Badge tone="slate">Upcoming</Badge>
                        ) : (
                          <Badge tone="muted">
                            {session.summary.attended}/{session.summary.total} present
                          </Badge>
                        )}
                      </div>
                    </Link>
                  </li>
                ))}
                {sessions.length === 0 && (
                  <li className="px-4 py-12 text-center text-sm text-[var(--color-muted)]">
                    No sessions yet.
                  </li>
                )}
              </ul>
            </Panel>
          ) : (
            <Card>
              <div className="grid grid-cols-7 border-b border-[var(--color-border)] bg-[var(--color-chip-bg)]">
                {WEEKDAYS.map((day) => (
                  <div
                    key={day}
                    className="py-2 text-center text-[0.55rem] font-semibold uppercase tracking-[0.14em] text-[var(--color-muted)]"
                  >
                    {day}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7">
                {cells.map((cell, index) => {
                  const key = dayKey(cell.date);
                  const daySessions = sessionsByDay.get(key) ?? [];
                  const dayMatches = matchesByDay.get(key) ?? [];
                  const today = isDemoToday(cell.date);
                  return (
                    <div
                      key={key + index}
                      className={`min-h-[5.5rem] border-b border-r border-[var(--color-border)]/50 p-1.5 ${
                        cell.inMonth ? "" : "bg-[var(--color-chip-bg)]/40 opacity-50"
                      } ${
                        today ? "bg-[var(--color-navy-900)]/10" : ""
                      }`}
                    >
                      <div className="mb-1 flex items-center justify-between">
                        <span
                          className={
                            today
                              ? "flex h-5 w-5 items-center justify-center rounded-full bg-[var(--color-navy-900)] text-[0.65rem] font-bold text-white"
                              : "text-[0.65rem] font-medium text-[var(--color-muted)]"
                          }
                        >
                          {cell.date.getUTCDate()}
                        </span>
                      </div>
                      <div className="space-y-1">
                        {daySessions.map((session) => (
                          <Link
                            key={session.id}
                            href={`/training/${session.id}/attendance`}
                            className="block rounded-[8px] border-l-2 border-[var(--color-orange-500)]/50 bg-[var(--color-orange-100)] px-1.5 py-0.5 text-[0.6rem] text-[var(--color-orange-700)]"
                            title={`${session.theme} · ${formatTime(session.startsAt)}`}
                          >
                            <span className="block truncate text-[0.52rem] text-[var(--color-orange-700)]/80">
                              {formatTime(session.startsAt)} · {session.durationMinutes} min
                            </span>
                            <span className="block truncate font-medium text-[var(--color-ink)]">
                              {session.theme}
                            </span>
                          </Link>
                        ))}
                        {dayMatches.map((match) => (
                          <Link
                            key={match.id}
                            href={`/matches/${match.id}`}
                            className="block rounded-[8px] border-l-2 border-[var(--color-navy-900)]/50 bg-[var(--color-chip-bg)] px-1.5 py-0.5 text-[0.6rem] text-[var(--color-navy-900)]"
                            title={`vs ${match.opponentName}`}
                          >
                            <span className="block truncate text-[0.52rem] text-[var(--color-navy-900)]/80">
                              {formatTime(match.startsAt)} ·{" "}
                              {match.status === "COMPLETED"
                                ? `${matchOutcome(match).label} ${matchOutcome(match).setsWon}–${matchOutcome(match).setsLost}`
                                : "Match"}
                            </span>
                            <span className="block truncate font-medium text-[var(--color-ink)]">
                              vs {match.opponentName} ·{" "}
                              {match.homeAway === "HOME" ? "Home" : "Away"}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center gap-4 px-4 py-2 text-[0.6rem] text-[var(--color-muted)]">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[var(--color-orange-500)]" /> Training
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[var(--color-navy-900)]" /> Match
                </span>
                <span>
                  {monthSessions.length} training sessions · {monthMatches.length} matches this month
                </span>
              </div>
            </Card>
          )}
        </div>

        <div className="space-y-4">
          <Card>
            <h3 className="mb-3 text-sm font-semibold text-[var(--color-ink)]">Latest session</h3>
            {latest ? (
              <div>
                <p className="text-sm font-medium text-[var(--color-ink)]">{latest.theme}</p>
                <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                  {formatTime(latest.startsAt)}–{formatTime(latest.endsAt)} ·{" "}
                  {latest.durationMinutes} min · {latest.venue}
                </p>
                <p className="text-xs text-[var(--color-muted)]">{formatDateShort(latest.startsAt)}</p>
                <Link
                  href={`/training/${latest.id}/attendance`}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[var(--color-orange-500)]"
                >
                  Attendance ({latest.summary.attended}/{latest.summary.total})
                  <Icon name="arrow-right" className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <p className="text-sm text-[var(--color-muted)]">No completed sessions yet.</p>
            )}
          </Card>

          <Card>
            <h3 className="mb-3 text-sm font-semibold text-[var(--color-ink)]">Up next</h3>
            {upcoming ? (
              <div>
                <p className="text-sm font-medium text-[var(--color-ink)]">{upcoming.theme}</p>
                <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                  {formatTime(upcoming.startsAt)} · {upcoming.durationMinutes} min ·{" "}
                  {upcoming.venue}
                </p>
                <p className="text-xs text-[var(--color-muted)]">{formatDateShort(upcoming.startsAt)}</p>
                <Link
                  href={`/training/${upcoming.id}/attendance`}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[var(--color-orange-500)]"
                >
                  Open attendance sheet
                  <Icon name="arrow-right" className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <p className="text-sm text-[var(--color-muted)]">Nothing scheduled.</p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
