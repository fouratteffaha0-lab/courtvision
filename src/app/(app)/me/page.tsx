import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, KpiCard } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { AreaChart } from "@/components/ui/AreaChart";
import { requireRole } from "@/lib/auth/current-user";
import { getPlayerProfile, playerAge } from "@/lib/data/player";
import { DEMO_NOW } from "@/lib/data/time";
import { formatDateShort, formatDayMonth, formatFullDate, formatTime, percent } from "@/lib/format";
import { positionLabel } from "@/lib/positions";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "My overview" };

export default async function PlayerOverviewPage() {
  const current = await requireRole("PLAYER");
  if (!current.player) notFound();

  const [profile, nextTraining, nextMatch] = await Promise.all([
    getPlayerProfile(current.team.id, current.season.id, current.player.id),
    prisma.trainingSession.findFirst({
      where: { teamId: current.team.id, seasonId: current.season.id, status: "SCHEDULED" },
      orderBy: { startsAt: "asc" },
    }),
    prisma.match.findFirst({
      where: { teamId: current.team.id, seasonId: current.season.id, status: "SCHEDULED" },
      orderBy: { startsAt: "asc" },
    }),
  ]);

  if (!profile) notFound();

  const { player, roster, stats, attendance, matchPoints, activeInjuries } = profile;
  const age = playerAge(player.birthDate, DEMO_NOW);

  const chartPoints = matchPoints.map((point) => ({
    label: formatDayMonth(point.date),
    value: point.points,
  }));

  const streak = (() => {
    let count = 0;
    for (const row of profile.attendanceRows) {
      if (row.status === "PRESENT" || row.status === "LATE") count += 1;
      else break;
    }
    return count;
  })();

  const recent = [...matchPoints]
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, 5);

  return (
    <div>
      <PageHeader
        eyebrow={`My overview / ${current.season.name}`}
        title={`Your game, ${player.firstName}.`}
        description="Everything you need to track your season — form, attendance and what’s next."
        actions={
          <div className="flex items-center gap-2">
            <Badge tone="slate">Read-only player access</Badge>
            {activeInjuries.length > 0 ? (
              <Badge tone="red">Recovery in progress</Badge>
            ) : (
              <Badge tone="green">Available</Badge>
            )}
          </div>
        }
      />

      <div className="mb-6 flex gap-1 overflow-x-auto rounded-[12px] border border-[var(--color-border)] bg-[var(--color-card-bg)] p-1 shadow-sm">
        <Link
          href="/me"
          className="rounded-[8px] bg-[var(--color-orange-500)] px-4 py-2 text-sm font-semibold text-[var(--color-navy-900)]"
        >
          My overview
        </Link>
        <Link
          href="/me/profile"
          className="rounded-[8px] px-4 py-2 text-sm font-medium text-[var(--color-muted)] transition hover:text-[var(--color-ink)]"
        >
          My profile
        </Link>
        <Link
          href="/me/schedule"
          className="rounded-[8px] px-4 py-2 text-sm font-medium text-[var(--color-muted)] transition hover:text-[var(--color-ink)]"
        >
          Schedule
        </Link>
      </div>

      <section className="mb-6 flex flex-col gap-4 rounded-[20px] border border-[var(--color-border)] bg-[var(--color-card-bg)] p-5 shadow-sm sm:flex-row sm:items-center">
        <Avatar firstName={player.firstName} lastName={player.lastName} size="lg" />
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-[var(--color-ink)]">
              {player.firstName} {player.lastName}
            </h2>
            <Badge tone="slate">#{roster.jerseyNumber ?? "—"}</Badge>
          </div>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            {positionLabel(roster.positionCode)} · {age} years old · {current.team.name}
          </p>
          {activeInjuries[0] ? (
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--color-red-bg)] bg-[var(--color-red-bg)]/50 px-2.5 py-1 text-xs text-[var(--color-red-text)]">
              <Icon name="alert" className="h-3.5 w-3.5" />
              {activeInjuries[0].description ?? "Active injury"}
            </p>
          ) : null}
        </div>
        <Link
          href="/me/schedule"
          className="inline-flex items-center gap-2 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-card-bg)] px-4 py-2.5 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-chip-bg)]"
        >
          <Icon name="calendar" className="h-4 w-4" />
          My schedule
        </Link>
      </section>

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard
          label="Season points"
          value={stats.points}
          hint={`${stats.pointsPerMatch.toFixed(1)} per match`}
          tone="accent"
        />
        <KpiCard
          label="Attack efficiency"
          value={`${Math.round(stats.attackEfficiency)}%`}
          hint={`${stats.attemptsSuccessful}/${stats.attempts} attacks`}
        />
        <KpiCard
          label="Attendance"
          value={`${Math.round(attendance.rate)}%`}
          hint={`${attendance.attended}/${attendance.total} sessions`}
        />
        <KpiCard
          label="Matches played"
          value={stats.matchesPlayed}
          hint={`${stats.blocks} blocks · ${stats.aces} aces`}
        />
      </div>

      <div className="mb-6 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-[var(--color-ink)]">Points by match</h3>
            <span className="text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-[var(--color-muted)]">
              {matchPoints.length} games
            </span>
          </div>
          <div className="h-[200px]">
            <AreaChart points={chartPoints} ticks={[6, 12, 18, 24]} />
          </div>
        </Card>

        <div className="space-y-4">
          <Card>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-[var(--color-ink)]">Keep showing up</h3>
              <span className="text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-[var(--color-orange-500)]">
                {streak} in a row
              </span>
            </div>
            <p className="mt-2 text-sm text-[var(--color-muted)]">
              {streak >= 2
                ? `You’ve attended the last ${streak} sessions. Keep the momentum going.`
                : "Attendance is tracked session by session — every session counts."}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {profile.attendanceRows
                .slice(0, 10)
                .reverse()
                .map((row) => {
                  const tones: Record<string, string> = {
                    PRESENT: "bg-[var(--color-green-text)]",
                    LATE: "bg-[var(--color-amber-text)]",
                    EXCUSED: "bg-[var(--color-slate-text)]",
                  };
                  return (
                    <span
                      key={row.id}
                      title={`${formatDayMonth(row.date)} · ${row.status}`}
                      className={`h-2.5 w-2.5 rounded-full ${tones[row.status] ?? "bg-[var(--color-red-text)]/70"}`}
                    />
                  );
                })}
            </div>
            <p className="mt-3 text-xs text-[var(--color-muted)]">
              {attendance.attended} of {attendance.total} sessions attended ·{" "}
              {Math.round(attendance.rate)}%
            </p>
          </Card>

          <Card>
            <h3 className="mb-3 text-sm font-semibold text-[var(--color-ink)]">Season goals</h3>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[var(--color-muted)]">Points</span>
                  <span className="font-medium">{stats.points} / 160</span>
                </div>
                <ProgressBar
                  value={stats.points}
                  max={160}
                  tone="accent"
                  className="h-[8px]"
                />
              </div>
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[var(--color-muted)]">Attendance · target 100%</span>
                  <span className="font-medium">{percent(attendance.rate)}</span>
                </div>
                <ProgressBar
                  value={attendance.rate}
                  max={100}
                  tone="accent"
                  className="h-[8px]"
                />
              </div>
            </div>
          </Card>

          <Card>
            <h3 className="mb-3 text-sm font-semibold text-[var(--color-ink)]">Availability</h3>
            {activeInjuries[0] ? (
              <>
                <p className="mt-2 inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--color-red-bg)] bg-[var(--color-red-bg)]/50 px-2.5 py-1 text-xs text-[var(--color-red-text)]">
                  <Icon name="alert" className="h-3.5 w-3.5" />
                  {activeInjuries[0].description ?? "Active injury"}
                </p>
                {activeInjuries[0].expectedReturnDate ? (
                  <p className="mt-2 text-xs text-[var(--color-muted)]">
                    Expected return {formatDayMonth(activeInjuries[0].expectedReturnDate)}. Your
                    coach will confirm when you are cleared.
                  </p>
                ) : null}
              </>
            ) : (
              <p className="mt-2 text-sm text-[var(--color-muted)]">
                Cleared for full training and matches. Let your coach know before a session if
                anything changes.
              </p>
            )}
          </Card>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <Card>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-[var(--color-ink)]">Recent matches</h3>
            <span className="text-xs text-[var(--color-muted)]">Points earned</span>
          </div>
          <ul className="mt-3 divide-y divide-[var(--color-border)]">
            {recent.map((point) => (
              <li key={point.matchId}>
                <Link
                  href={`/matches`}
                  className="flex items-center gap-3 py-2.5 text-sm text-[var(--color-ink)] transition hover:text-[var(--color-orange-500)]"
                >
                  <span className="w-24 shrink-0 text-xs text-[var(--color-muted)]">
                    {formatDateShort(point.date)}
                  </span>
                  <span className="min-w-0 flex-1 truncate">vs {point.opponentName}</span>
                  <span className="font-semibold tabular-nums text-[var(--color-orange-500)]">
                    {point.points}
                  </span>
                  <Icon name="arrow-right" className="h-3.5 w-3.5 text-[var(--color-muted)]" />
                </Link>
              </li>
            ))}
            {recent.length === 0 ? (
              <li className="py-6 text-center text-xs text-[var(--color-muted)]">
                No matches played yet.
              </li>
            ) : null}
          </ul>
        </Card>

        <Card>
          <h3 className="mb-3 text-sm font-semibold text-[var(--color-ink)]">What’s next</h3>
          <div className="space-y-3">
            {nextTraining ? (
              <div className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-chip-bg)] p-3.5">
                <p className="text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-[var(--color-orange-500)]">
                  Training
                </p>
                <p className="mt-1 text-sm font-medium text-[var(--color-ink)]">
                  {nextTraining.theme}
                </p>
                <p className="text-xs text-[var(--color-muted)]">
                  {formatFullDate(nextTraining.startsAt)} · {formatTime(nextTraining.startsAt)}–
                  {formatTime(nextTraining.endsAt)} · {nextTraining.venue}
                </p>
              </div>
            ) : null}
            {nextMatch ? (
              <div className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-chip-bg)] p-3.5">
                <p className="text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-[var(--color-orange-500)]">
                  Match
                </p>
                <p className="mt-1 text-sm font-medium text-[var(--color-ink)]">vs {nextMatch.opponentName}</p>
                <p className="text-xs text-[var(--color-muted)]">
                  {formatFullDate(nextMatch.startsAt)} · {formatTime(nextMatch.startsAt)} ·{" "}
                  {nextMatch.venue}
                </p>
              </div>
            ) : null}
            {!nextTraining && !nextMatch ? (
              <p className="text-xs text-[var(--color-muted)]">Nothing scheduled yet.</p>
            ) : null}
          </div>
        </Card>
      </div>
    </div>
  );
}
