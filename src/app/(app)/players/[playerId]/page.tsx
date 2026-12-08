import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Card, KpiCard } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { AreaChart, RadarChart } from "@/components/ui/AreaChart";
import { requireRole } from "@/lib/auth/current-user";
import { getPlayerProfile, playerAge } from "@/lib/data/player";
import { getRoster } from "@/lib/data/roster";
import { DEMO_NOW } from "@/lib/data/time";
import {
  formatDateShort,
  formatDayMonth,
  formatFullDate,
  oneDecimal,
  percent,
} from "@/lib/format";
import { positionLabel } from "@/lib/positions";

export const metadata: Metadata = { title: "Player" };

const TABS = [
  { key: "stats", label: "Stats" },
  { key: "attendance", label: "Attendance" },
  { key: "injuries", label: "Injuries" },
];

function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case "PRESENT":
      return <Badge tone="green">Present</Badge>;
    case "LATE":
      return <Badge tone="amber">Late</Badge>;
    case "EXCUSED":
      return <Badge tone="slate">Excused</Badge>;
    default:
      return <Badge tone="red">Absent</Badge>;
  }
}

function SkillBar({ label, value }: { label: string; value: number }) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-[var(--color-muted)]">{label}</span>
        <span className="font-medium">{clamped}</span>
      </div>
      <ProgressBar value={clamped} max={100} tone="accent" className="h-[8px]" />
    </div>
  );
}

function ProgressGoal({
  label,
  value,
  target,
  display,
}: {
  label: string;
  value: number;
  target: number;
  display: string;
}) {
  const pct = Math.min(100, target === 0 ? 0 : (value / target) * 100);
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-[var(--color-muted)]">{label}</span>
        <span className="font-medium">{display}</span>
      </div>
      <ProgressBar value={value} max={target} tone="accent" className="h-[8px]" />
    </div>
  );
}

export default async function PlayerDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ playerId: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const current = await requireRole("COACH", "ASSISTANT");
  const { playerId } = await params;
  const { tab: tabParam } = await searchParams;
  const tab = TABS.some((entry) => entry.key === tabParam) ? tabParam : "stats";

  const [profile, roster] = await Promise.all([
    getPlayerProfile(current.team.id, current.season.id, playerId),
    getRoster(current.team.id, current.season.id),
  ]);

  if (!profile) notFound();

  const { roster: membership, player, stats, attendance } = profile;
  const age = playerAge(player.birthDate, DEMO_NOW);
  const isTopScorer =
    roster.length > 0 && roster[0] !== undefined
      ? roster.reduce((best, row) => (row.points > best.points ? row : best), roster[0]).roster
          .id === membership.id
      : false;

  const matchesCount = Math.max(stats.matchesPlayed, 1);
  const skill = {
    attack: stats.attackEfficiency * 1.51,
    receive: (stats.digs / matchesCount) * 7.0833,
    block: (stats.blocks / matchesCount) * 55,
    dig: (stats.digs / matchesCount) * 6.1667,
    serve: (stats.aces / matchesCount) * 40.5,
  };

  const attendanceRows = profile.attendanceRows.slice(0, 6);
  const streak = (() => {
    let count = 0;
    for (const row of profile.attendanceRows) {
      if (row.status === "PRESENT" || row.status === "LATE") count += 1;
      else break;
    }
    return count;
  })();

  const monthRate = (month: number) => {
    const rows = profile.attendanceRows.filter((row) => row.date.getUTCMonth() === month);
    if (rows.length === 0) return null;
    const attended = rows.filter((row) => row.status === "PRESENT" || row.status === "LATE").length;
    return (attended / rows.length) * 100;
  };
  const octoberRate = monthRate(9);
  const septemberRate = monthRate(8);

  const chartPoints = profile.matchPoints.map((point) => ({
    label: formatDayMonth(point.date),
    value: point.points,
  }));
  const latestMatchPoint = profile.matchPoints[profile.matchPoints.length - 1] ?? null;

  const canManage = current.role === "COACH";
  const activeInjury = profile.activeInjuries[0] ?? null;

  return (
    <div>
      <Link
        href="/players"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-muted)] transition hover:text-[var(--color-ink)]"
      >
        <Icon name="chevron-left" className="h-3.5 w-3.5" />
        Back to roster
      </Link>

      <PageHeader
        eyebrow={`Players / ${player.firstName} ${player.lastName}`}
        title={
          <span className="flex flex-wrap items-center gap-3">
            {player.firstName} {player.lastName}
            {membership.isCaptain ? <Badge tone="slate">Captain</Badge> : null}
          </span>
        }
        description={`#${membership.jerseyNumber} · ${positionLabel(
          membership.positionCode,
        )} · ${age} years · ${player.heightCm ?? "—"} cm · ${player.weightKg ?? "—"} kg`}
        actions={
          <div className="flex items-center gap-2">
            {activeInjury ? (
              <Badge tone="red">Injured</Badge>
            ) : (
              <Badge tone="green">Available</Badge>
            )}
            {canManage ? (
              <Link
                href={`/players/${player.id}/edit`}
                className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-card-bg)] px-4 py-2 text-sm font-semibold text-[var(--color-ink)] transition hover:bg-[var(--color-chip-bg)]"
              >
                Edit player
              </Link>
            ) : null}
          </div>
        }
      />

      <p className="mb-6 text-xs text-[var(--color-muted)]">
        Born {formatDateShort(player.birthDate)} · {current.team.name}
      </p>

      <div className="mb-6 flex gap-1 overflow-x-auto rounded-[12px] border border-[var(--color-border)] bg-[var(--color-card-bg)] p-1 shadow-sm">
        {TABS.map((entry) => (
          <Link
            key={entry.key}
            href={`/players/${player.id}?tab=${entry.key}`}
            className={
              tab === entry.key
                ? "rounded-[8px] bg-[var(--color-orange-500)] px-4 py-2 text-sm font-semibold text-[var(--color-navy-900)]"
                : "rounded-[8px] px-4 py-2 text-sm font-medium text-[var(--color-muted)] transition hover:text-[var(--color-ink)]"
            }
          >
            {entry.label}
          </Link>
        ))}
      </div>

      {tab === "stats" ? (
        <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <KpiCard
                label="Total points"
                value={stats.points}
                hint={isTopScorer ? "Team’s top scorer" : "Season total"}
                tone="accent"
              />
              <KpiCard
                label="Points / match"
                value={oneDecimal(stats.pointsPerMatch)}
                hint={`${stats.matchesPlayed} matches played`}
              />
              <KpiCard
                label="Attack efficiency"
                value={percent(stats.attackEfficiency)}
                hint={`${stats.attemptsSuccessful} of ${stats.attempts} attacks`}
              />
              <KpiCard
                label="Attendance"
                value={percent(attendance.rate)}
                hint={`${attendance.attended} of ${attendance.total} sessions`}
              />
            </div>

            <Panel>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-[var(--color-ink)]">Points, match by match</h3>
                <p className="text-xs text-[var(--color-muted)]">
                  Season average: {oneDecimal(stats.pointsPerMatch)} points
                </p>
              </div>
              <div className="h-[200px]">
                <AreaChart points={chartPoints} ticks={[6, 12, 18, 24]} />
              </div>
              {latestMatchPoint ? (
                <p className="mt-3 text-xs text-[var(--color-muted)]">
                  Latest: {latestMatchPoint.points} points vs {latestMatchPoint.opponentName} ·{" "}
                  {formatDayMonth(latestMatchPoint.date)}
                </p>
              ) : null}
            </Panel>

            <Panel>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-[var(--color-ink)]">Season breakdown</h3>
                <p className="text-xs text-[var(--color-muted)]">
                  Points = successful attacks + blocks + aces. Serves are attempts.
                </p>
              </div>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                {[
                  { label: "Attacks", value: stats.attemptsSuccessful },
                  { label: "Blocks", value: stats.blocks },
                  { label: "Serves", value: stats.serves },
                  { label: "Aces", value: stats.aces },
                  { label: "Digs", value: stats.digs },
                  { label: "Errors", value: stats.errors },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-chip-bg)] p-3">
                    <p className="text-lg font-bold text-[var(--color-ink)]">{stat.value}</p>
                    <p className="text-[0.6rem] uppercase tracking-[0.12em] text-[var(--color-muted)]">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </Panel>
          </div>

          <div className="space-y-4">
            <Panel>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-[var(--color-ink)]">A well-rounded game</h3>
                <p className="text-xs text-[var(--color-muted)]">Skill index / 100</p>
              </div>
              <div className="space-y-3">
                <SkillBar label="Attack" value={skill.attack} />
                <SkillBar label="Receive" value={skill.receive} />
                <SkillBar label="Block" value={skill.block} />
                <SkillBar label="Dig" value={skill.dig} />
                <SkillBar label="Serve" value={skill.serve} />
              </div>
            </Panel>

            <Panel>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-[var(--color-ink)]">Season goals</h3>
              </div>
              <div className="space-y-4">
                <ProgressGoal
                  label="Points"
                  value={stats.points}
                  target={160}
                  display={`${stats.points} / 160`}
                />
                <ProgressGoal
                  label="Attendance · target 100%"
                  value={attendance.rate}
                  target={100}
                  display={percent(attendance.rate)}
                />
              </div>
            </Panel>
          </div>
        </div>
      ) : null}

      {tab === "attendance" ? (
        <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
          <Panel>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-[var(--color-ink)]">Recent sessions</h3>
              <p className="text-xs text-[var(--color-muted)]">
                Latest {attendanceRows.length} of {attendance.total}
              </p>
            </div>
            <div className="overflow-hidden rounded-[12px] border border-[var(--color-border)]">
              <div className="grid grid-cols-[4.5rem_1fr_5rem] border-b border-[var(--color-border)] bg-[var(--color-chip-bg)] px-3 py-2 text-[0.6rem] font-semibold uppercase tracking-[0.12em] text-[var(--color-muted)]">
                <span>Date</span>
                <span>Session</span>
                <span>Status</span>
              </div>
              <ul className="divide-y divide-[var(--color-border)]">
                {attendanceRows.map((row) => (
                  <li key={row.id} className="grid grid-cols-[4.5rem_1fr_5rem] items-center px-3 py-2.5 text-sm">
                    <span className="text-[var(--color-muted)]">{formatDayMonth(row.date)}</span>
                    <span className="truncate">{row.theme}</span>
                    <span className="justify-self-start">
                      <StatusBadge status={row.status} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <p className="mt-3 text-xs text-[var(--color-muted)]">
              Present and late count toward attendance. Excused sessions remain in the total.
            </p>
          </Panel>

          <div className="space-y-4">
            <Panel>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-[var(--color-ink)]">Attendance rate</h3>
              </div>
              <p className="text-[44px] font-bold tracking-[-0.03em] text-[var(--color-ink)]">
                {percent(attendance.rate)}
              </p>
              <p className="mt-1 text-xs text-[var(--color-muted)]">
                {attendance.attended} of {attendance.total} sessions attended
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <div className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-chip-bg)] p-3">
                  <p className="text-xl font-bold text-[var(--color-green-text)]">
                    {attendance.present}
                  </p>
                  <p className="text-[0.6rem] uppercase tracking-[0.1em] text-[var(--color-muted)]">Present</p>
                  <p className="mt-1 text-[0.62rem] text-[var(--color-muted)]/80">On time and ready</p>
                </div>
                <div className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-chip-bg)] p-3">
                  <p className="text-xl font-bold text-[var(--color-amber-text)]">
                    {attendance.late}
                  </p>
                  <p className="text-[0.6rem] uppercase tracking-[0.1em] text-[var(--color-muted)]">Late</p>
                  <p className="mt-1 text-[0.62rem] text-[var(--color-muted)]/80">Counts as attended</p>
                </div>
                <div className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-chip-bg)] p-3">
                  <p className="text-xl font-bold text-[var(--color-red-text)]">
                    {attendance.absent}
                  </p>
                  <p className="text-[0.6rem] uppercase tracking-[0.1em] text-[var(--color-muted)]">Absent</p>
                  <p className="mt-1 text-[0.62rem] text-[var(--color-muted)]/80">Season to date</p>
                </div>
                <div className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-chip-bg)] p-3">
                  <p className="text-xl font-bold text-[var(--color-ink)]">
                    {attendance.excused}
                  </p>
                  <p className="text-[0.6rem] uppercase tracking-[0.1em] text-[var(--color-muted)]">Excused</p>
                  <p className="mt-1 text-[0.62rem] text-[var(--color-muted)]/80">Stays in the total</p>
                </div>
              </div>
            </Panel>

            <Panel>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-[var(--color-ink)]">Consistency pays off</h3>
              </div>
              <p className="text-sm text-[var(--color-muted)]">
                {streak >= 2
                  ? `${player.firstName} has attended the last ${streak} sessions. Keep the momentum going.`
                  : "Attendance is tracked session by session."}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2 text-center">
                <div className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-chip-bg)] p-3">
                  <p className="text-lg font-bold text-[var(--color-ink)]">
                    {octoberRate === null ? "—" : percent(octoberRate)}
                  </p>
                  <p className="text-[0.6rem] uppercase tracking-[0.1em] text-[var(--color-muted)]">October</p>
                </div>
                <div className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-chip-bg)] p-3">
                  <p className="text-lg font-bold text-[var(--color-ink)]">
                    {septemberRate === null ? "—" : percent(septemberRate)}
                  </p>
                  <p className="text-[0.6rem] uppercase tracking-[0.1em] text-[var(--color-muted)]">September</p>
                </div>
              </div>
            </Panel>
          </div>
        </div>
      ) : null}

      {tab === "injuries" ? (
        <div className="grid gap-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <KpiCard
              label="Active injuries"
              value={profile.activeInjuries.length}
              hint={
                profile.activeInjuries.length === 0
                  ? "Cleared for full participation"
                  : activeInjury?.description ?? "In recovery"
              }
              tone={profile.activeInjuries.length === 0 ? "accent" : "default"}
            />
            <KpiCard
              label="Resolved injuries"
              value={profile.resolvedInjuries.length}
              hint="This season"
            />
            <KpiCard
              label="Last return"
              value={
                profile.resolvedInjuries[0]?.endDate
                  ? formatDayMonth(profile.resolvedInjuries[0].endDate)
                  : "—"
              }
              hint="Full training resumed"
            />
          </div>

          <Panel>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-[var(--color-ink)]">Injury history</h3>
              <p className="text-xs text-[var(--color-muted)]">
                {profile.injuries.length} record{profile.injuries.length === 1 ? "" : "s"}
              </p>
            </div>
            {profile.injuries.length === 0 ? (
              <div className="rounded-[16px] border border-[var(--color-border)] bg-[var(--color-green-bg)] p-4">
                <p className="flex items-center gap-2 text-sm text-[var(--color-green-text)]">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--color-green-bg)] text-[var(--color-green-text)]">
                    ✓
                  </span>
                  No active injuries — cleared for full participation.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[40rem] text-sm">
                  <thead>
                    <tr className="border-b border-[var(--color-border)] text-left text-[0.6rem] uppercase tracking-[0.12em] text-[var(--color-muted)]">
                      <th className="py-2 pr-3 font-semibold">Description</th>
                      <th className="py-2 pr-3 font-semibold">Start</th>
                      <th className="py-2 pr-3 font-semibold">End</th>
                      <th className="py-2 pr-3 font-semibold">Status</th>
                      <th className="py-2 pr-3 font-semibold">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-border)]/60">
                    {profile.injuries.map((injury) => (
                      <tr key={injury.id} className="">
                        <td className="py-3 pr-3 text-[var(--color-ink)]">
                          {injury.description ?? injury.type}
                        </td>
                        <td className="py-3 pr-3 text-[var(--color-muted)]">
                          {formatDateShort(injury.startDate)}
                        </td>
                        <td className="py-3 pr-3 text-[var(--color-muted)]">
                          {injury.endDate
                            ? formatDateShort(injury.endDate)
                            : injury.expectedReturnDate
                              ? `expected ${formatDayMonth(injury.expectedReturnDate)}`
                              : "—"}
                        </td>
                        <td className="py-3 pr-3">
                          {injury.status === "ACTIVE" ? (
                            <Badge tone="red">Active</Badge>
                          ) : (
                            <Badge tone="green">Resolved</Badge>
                          )}
                        </td>
                        <td className="py-3 pr-3 text-xs text-[var(--color-muted)]">
                          {injury.status === "RESOLVED"
                            ? "Full recovery"
                            : injury.expectedReturnDate
                              ? `Monitor · back ~${formatDayMonth(injury.expectedReturnDate)}`
                              : "In recovery"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="mt-3 text-xs text-[var(--color-muted)]">
              Health records are visible to coaching staff and to the player on their own profile.
              Keep notes factual and relevant.
            </p>
          </Panel>

          {activeInjury ? (
            <Panel>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-[var(--color-ink)]">Current status</h3>
              </div>
              <p className="text-sm text-[var(--color-ink)]">
                {player.firstName} is recovering from {activeInjury.description?.toLowerCase()}.
              </p>
              {activeInjury.expectedReturnDate ? (
                <p className="mt-1 text-xs text-[var(--color-muted)]">
                  Expected return {formatFullDate(activeInjury.expectedReturnDate)}.
                </p>
              ) : null}
            </Panel>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
