import type { Metadata } from "next";
import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, KpiCard } from "@/components/ui/Card";
import { AreaChart } from "@/components/ui/AreaChart";
import { requireRole } from "@/lib/auth/current-user";
import { getDashboardData } from "@/lib/data/dashboard";
import { DEMO_NOW } from "@/lib/data/time";
import {
  formatDayMonth,
  formatDayNumber,
  formatLongDate,
  formatMonthShort,
  formatTime,
  oneDecimal,
  percent,
  signedPoints,
} from "@/lib/format";
import { positionLabel } from "@/lib/positions";
import { cn } from "@/lib/utils/cn";

export const metadata: Metadata = { title: "Dashboard" };

function ResultSquare({ label }: { label: "W" | "L" }) {
  const tone = label === "W"
    ? "bg-[var(--color-green-bg)] text-[var(--color-green-text)] border-[var(--color-green-bg)]"
    : "bg-[var(--color-red-bg)] text-[var(--color-red-text)] border-[var(--color-red-bg)]";
  return (
    <span className={cn("flex h-7 w-7 items-center justify-center rounded-lg border text-[0.7rem] font-bold", tone)}>
      {label}
    </span>
  );
}

export default async function DashboardPage() {
  const current = await requireRole("COACH", "ASSISTANT");
  const data = await getDashboardData(current.team.id, current.season.id);

  const firstName = current.user.displayName.split(" ")[0];
  const { record, topScorer, latest, latestOutcome } = data;

  const firstEfficiency = data.efficiencySeries[0]?.efficiency ?? 0;
  const lastEfficiency =
    data.efficiencySeries[data.efficiencySeries.length - 1]?.efficiency ?? 0;
  const efficiencyDelta = Math.round(lastEfficiency - firstEfficiency);

  const chartPoints = data.efficiencySeries.map((point) => ({
    label: formatDayMonth(point.date),
    value: point.efficiency,
  }));

  return (
    <div>
      <PageHeader
        eyebrow="Workspace / Dashboard"
        title={`Good morning, ${firstName}.`}
        description={`${formatLongDate(DEMO_NOW)} · Here’s how your team is shaping up.`}
        actions={
          <Badge tone="slate">Season {current.season.name}</Badge>
        }
      />

      {/* Navy hero banner */}
      <Card padded={false} className="mb-6 relative overflow-hidden rounded-[24px] border border-[var(--color-navy-900)]/30 bg-[var(--color-navy-900)] text-white">
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1552663745-ae97e996f84d?q=80&w=2070&auto=format&fit=crop')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }} />
        <div className="relative z-10 p-6 lg:p-8">
          <div className="flex items-center gap-3 mb-3">
            <p className="text-[0.6rem] font-semibold uppercase tracking-[0.22em] text-white/70">
              {current.team.name} · Volleyball
            </p>
          </div>
          <h2 className="mt-1 mb-4 text-2xl font-bold tracking-[-0.03em] sm:text-3xl">
            Building momentum. Together.
          </h2>
          <p className="text-sm text-white/80">
            Two wins in a row. Let’s carry that energy into November.
          </p>
          <div className="mt-6 flex items-center gap-3">
            <span className="text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-white/60">
              Last 5
            </span>
            <div className="flex gap-1.5">
              {data.lastFive.map((label, index) => (
                label ? <ResultSquare key={index} label={label} /> : null
              ))}
            </div>
          </div>
        </div>
        <div className="absolute right-6 bottom-6 w-32 h-32 rounded-full bg-white/10 backdrop-blur" />
      </Card>

      {/* KPI cards */}
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard
          label="Win rate"
          value={percent(record.winRate)}
          hint={`${record.wins} wins · ${record.losses} losses`}
        />
        <KpiCard
          label="Matches played"
          value={record.played}
          hint={`${record.setsWon} sets won · ${record.setsLost} lost`}
        />
        <KpiCard
          label="Team attendance"
          value={percent(data.attendanceRate)}
          hint={`${data.attendedTotal} / ${data.sessionsTotal} player-sessions`}
        />
        <KpiCard
          label="Top scorer"
          value={topScorer ? `${topScorer.points} pts` : "—"}
          hint={
            topScorer
              ? `#${topScorer.roster.jerseyNumber} ${topScorer.player.firstName} ${topScorer.player.lastName} · ${oneDecimal(
                  topScorer.points / Math.max(topScorer.matchesPlayed, 1),
                )} / match`
              : undefined
          }
          tone="accent"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        {/* Attack efficiency chart */}
        <Card className="lg:col-span-1">
          <div className="flex items-end justify-between mb-4">
            <div>
              <p className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
                Attack efficiency
              </p>
              <p className="mt-1 text-[32px] font-bold tracking-[-0.03em] text-[var(--color-ink)]">
                {percent(data.attackEfficiency)}
              </p>
            </div>
            <Badge tone={efficiencyDelta >= 0 ? "green" : "red"}>
              {signedPoints(efficiencyDelta)} since opening match
            </Badge>
          </div>
          <div className="h-[200px]">
            <AreaChart points={chartPoints} ticks={[30, 40, 50, 60]} />
          </div>
        </Card>

        <div className="grid gap-4">
          {/* Next training */}
          <Card>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
                Next training
              </p>
              <Link href="/training" className="text-xs font-medium text-[var(--color-orange-500)]">
                View calendar
              </Link>
            </div>
            {data.nextTraining ? (
              <div className="flex items-start gap-3">
                <div className="flex h-12 w-12 flex-col items-center justify-center rounded-[12px] border border-[var(--color-orange-500)]/30 bg-[var(--color-orange-100)]">
                  <span className="text-[0.55rem] font-bold uppercase tracking-[0.12em] text-[var(--color-orange-700)]">
                    {formatMonthShort(data.nextTraining.startsAt)}
                  </span>
                  <span className="text-lg font-bold leading-none text-[var(--color-orange-700)]">
                    {formatDayNumber(data.nextTraining.startsAt)}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-[var(--color-ink)]">
                    {data.nextTraining.theme}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                    {formatTime(data.nextTraining.startsAt)}–{formatTime(
                      data.nextTraining.endsAt,
                    )} · {data.nextTraining.durationMinutes} min
                  </p>
                  <p className="text-xs text-[var(--color-muted)]">
                    {data.nextTraining.venue}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-[var(--color-muted)]">No session scheduled.</p>
            )}
          </Card>

          {/* Next match */}
          <Card>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
                Next match
              </p>
            </div>
            {data.nextMatch ? (
              <Link href="/matches" className="block">
                <div className="flex items-start gap-3">
                  <div className="flex h-12 w-12 flex-col items-center justify-center rounded-[12px] border border-[var(--color-border)] bg-[var(--color-chip-bg)]">
                    <span className="text-[0.55rem] font-bold uppercase tracking-[0.12em] text-[var(--color-muted)]">
                      {formatMonthShort(data.nextMatch.startsAt)}
                    </span>
                    <span className="text-lg font-bold leading-none text-[var(--color-ink)]">
                      {formatDayNumber(data.nextMatch.startsAt)}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[var(--color-ink)]">
                      vs {data.nextMatch.opponentName}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                      {formatTime(data.nextMatch.startsAt)} ·{" "}
                      {data.nextMatch.homeAway === "HOME" ? "Home" : "Away"}
                    </p>
                    <p className="text-xs text-[var(--color-muted)]">
                      {data.nextMatch.venue} · {data.nextMatch.round}
                    </p>
                  </div>
                </div>
              </Link>
            ) : (
              <p className="text-sm text-[var(--color-muted)]">No match scheduled.</p>
            )}
          </Card>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        {/* Player availability */}
        <Card>
          <div className="flex items-center justify-between mb-3">
            <p className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
              Player availability
            </p>
            <Link href="/players" className="text-xs font-medium text-[var(--color-orange-500)]">
              Roster
            </Link>
          </div>
          <ul className="divide-y divide-[var(--color-border)]">
            {data.injuries.length === 0 ? (
              <li className="py-3 text-sm text-[var(--color-muted)]">
                Everyone is available.
              </li>
            ) : (
              data.injuries.map((row) => (
                <li key={row.roster.id} className="flex items-center gap-3 py-3">
                  <Avatar
                    firstName={row.player.firstName}
                    lastName={row.player.lastName}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[var(--color-red-text)]">
                      #{row.roster.jerseyNumber} {row.player.firstName}{" "}
                      {row.player.lastName}
                    </p>
                    <p className="text-xs text-[var(--color-muted)]">
                      {positionLabel(row.roster.positionCode)} ·{" "}
                      {row.activeInjury?.description ?? "Unavailable"}
                    </p>
                  </div>
                  {row.activeInjury?.expectedReturnDate ? (
                    <Badge tone="amber">
                      Return {formatDayMonth(row.activeInjury.expectedReturnDate)}
                    </Badge>
                  ) : null}
                </li>
              ))
            )}
          </ul>
        </Card>

        {/* Latest result */}
        <Card>
          <div className="flex items-center justify-between mb-3">
            <p className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
              Latest result
            </p>
          </div>
          {latest && latestOutcome ? (
            <Link href={`/matches/${latest.id}`} className="block">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-[var(--color-ink)]">
                    Carnot vs {latest.opponentName.replace("Lycée ", "")}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                    {latest.homeAway === "HOME" ? "Home" : "Away"} · Match sheet saved
                  </p>
                  <p className="text-xs text-[var(--color-muted)]">
                    {formatDayMonth(latest.startsAt)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold tracking-tight text-[var(--color-orange-500)]">
                    {latestOutcome.label} {latestOutcome.setsWon}–{latestOutcome.setsLost}
                  </p>
                  <p className="mt-1 text-xs text-[var(--color-muted)]">
                    {latestOutcome.scoreline}
                  </p>
                </div>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[var(--color-orange-500)]">
                View sheet <Icon name="arrow-right" className="h-3.5 w-3.5" />
              </span>
            </Link>
          ) : (
            <p className="text-sm text-[var(--color-muted)]">No results yet.</p>
          )}
        </Card>
      </div>

      <p className="mt-8 text-center text-xs text-[var(--color-muted)]/70">
        One team. One vision. A little progress, every session.
      </p>
    </div>
  );
}
