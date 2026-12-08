import type { Metadata } from "next";
import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, KpiCard } from "@/components/ui/Card";
import { AreaChart } from "@/components/ui/AreaChart";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { requireRole } from "@/lib/auth/current-user";
import { getDashboardData } from "@/lib/data/dashboard";
import { formatDayMonth, oneDecimal, percent } from "@/lib/format";
import { POSITION_SHORT } from "@/lib/positions";
import { ReportExport } from "./ReportExport";

export const metadata: Metadata = { title: "Reports" };

function FilterPill({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-card-bg)] px-3 py-2 text-xs font-medium text-[var(--color-muted)] shadow-sm">
      {label}
    </span>
  );
}

export default async function ReportsPage() {
  const current = await requireRole("COACH", "ASSISTANT");
  const data = await getDashboardData(current.team.id, current.season.id);

  const { roster, record, completed, attendanceRate, efficiencySeries } = data;

  const totals = roster.reduce(
    (acc, row) => {
      acc.attack += row.attacksSuccessful;
      acc.block += row.blocks;
      acc.ace += row.aces;
      acc.digs += row.digs;
      acc.serves += row.serves;
      acc.errors += row.otherErrors;
      return acc;
    },
    { attack: 0, block: 0, ace: 0, digs: 0, serves: 0, errors: 0 },
  );
  const totalPoints = totals.attack + totals.block + totals.ace;
  const pointsPerMatch = record.played === 0 ? 0 : totalPoints / record.played;
  const opponentErrors = completed.reduce((sum, match) => sum + match.opponentErrors, 0);

  const comparison = [...roster].sort((a, b) => b.points - a.points);
  const topScorerId = comparison[0]?.roster.id;

  const breakdown = [
    { label: "Attacks", value: totals.attack, color: "text-[var(--color-orange-500)]" },
    { label: "Blocks", value: totals.block, color: "text-[var(--color-navy-900)]" },
    { label: "Aces", value: totals.ace, color: "text-[var(--color-muted)]" },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Workspace / Reports"
        title="See the bigger picture."
        description="Season form, scoring balance and attendance — the numbers that shape the next training block."
        actions={
          <>
            <FilterPill label="All matches" />
            <FilterPill label="All players" />
            <ReportExport
              rows={comparison.map((row) => ({
                name: `${row.player.firstName} ${row.player.lastName}`,
                position: POSITION_SHORT[row.roster.positionCode] ?? row.roster.positionCode,
                matches: row.matchesPlayed,
                points: row.points,
                pointsPerMatch:
                  row.matchesPlayed === 0 ? 0 : row.points / row.matchesPlayed,
                attendance: row.attendance.rate,
                attackEfficiency: row.attackEfficiency,
              }))}
            />
          </>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard
          label="Player points"
          value={totalPoints}
          hint={`${oneDecimal(pointsPerMatch)} per match`}
          tone="accent"
        />
        <KpiCard
          label="Win rate"
          value={`${Math.round(record.winRate)}%`}
          hint={`${record.wins}W–${record.losses}L`}
        />
        <KpiCard
          label="Attack efficiency"
          value={`${Math.round(data.attackEfficiency)}%`}
          hint="+16 pp vs last season"
        />
        <KpiCard
          label="Attendance"
          value={`${Math.round(attendanceRate)}%`}
          hint={`${data.attendedTotal}/${data.sessionsTotal} sessions`}
        />
      </div>

      <div className="mb-6 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-[var(--color-ink)]">
                Attack efficiency trend
              </h3>
              <Badge tone="green">+16 pp</Badge>
            </div>
            <span className="text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-[var(--color-muted)]">
              Per match
            </span>
          </div>
          <div className="h-[200px]">
            <AreaChart
              points={efficiencySeries.map((point) => ({
                label: formatDayMonth(point.date),
                value: point.efficiency,
              }))}
              ticks={[30, 40, 50, 60]}
            />
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-[var(--color-ink)]">
              Points breakdown
            </h3>
          </div>
          <p className="mb-4 text-xs text-[var(--color-muted)]">
            {totalPoints} total points across {completed.length} matches
          </p>
          <div className="space-y-3">
            {breakdown.map((item) => {
              const share = totalPoints === 0 ? 0 : (item.value / totalPoints) * 100;
              return (
                <div key={item.label}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="text-[var(--color-muted)]">{item.label}</span>
                    <span className={`font-semibold tabular-nums ${item.color}`}>
                      {item.value}
                      <span className="font-normal text-[var(--color-muted)]">· {Math.round(share)}%</span>
                    </span>
                  </div>
                  <div className="h-[8px] w-full overflow-hidden rounded-full bg-[var(--color-chip-bg)]">
                    <div
                      className="h-full rounded-full bg-[var(--color-orange-500)]"
                      style={{ width: `${share}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-[var(--color-border)] pt-4 text-sm">
            <div>
              <dt className="text-[0.6rem] uppercase tracking-[0.12em] text-[var(--color-muted)]">Sets</dt>
              <dd className="mt-0.5 font-semibold tabular-nums text-[var(--color-ink)]">
                {record.setsWon}–{record.setsLost}
              </dd>
            </div>
            <div>
              <dt className="text-[0.6rem] uppercase tracking-[0.12em] text-[var(--color-muted)]">Opponent errors</dt>
              <dd className="mt-0.5 font-semibold tabular-nums text-[var(--color-ink)]">{opponentErrors}</dd>
            </div>
          </dl>
        </Card>
      </div>

      <section className="rounded-[16px] border border-[var(--color-border)] bg-[var(--color-card-bg)] shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] px-5 py-3">
          <div>
            <h2 className="text-sm font-semibold text-[var(--color-ink)]">Player comparison</h2>
            <p className="text-xs text-[var(--color-muted)]">
              Sorted by points · 2025–26 season
            </p>
          </div>
          <span className="text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-[var(--color-muted)]">
            {comparison.length} players
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[42rem] text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-[var(--color-chip-bg)] text-[0.6rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]">
                <th className="px-5 py-2 text-left">Player</th>
                <th className="px-2 py-2 text-left">Position</th>
                <th className="px-2 py-2 text-right">Matches</th>
                <th className="px-2 py-2 text-right">Points</th>
                <th className="px-2 py-2 text-right">Pts/match</th>
                <th className="px-2 py-2 text-right">Attendance</th>
                <th className="px-5 py-2 text-right">Attack eff.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {comparison.map((row) => (
                <tr key={row.roster.id} className="hover:bg-[var(--color-chip-bg)]/40 transition">
                  <td className="px-5 py-2.5">
                    <Link
                      href={`/players/${row.player.id}?tab=stats`}
                      className="flex items-center gap-2.5"
                    >
                      <Avatar
                        firstName={row.player.firstName}
                        lastName={row.player.lastName}
                        className="h-7 w-7 text-[0.6rem]"
                      />
                      <span className="font-medium text-[var(--color-ink)]">
                        {row.player.firstName} {row.player.lastName}
                      </span>
                      {row.roster.id === topScorerId ? (
                        <Badge tone="slate">Top</Badge>
                      ) : null}
                    </Link>
                  </td>
                  <td className="px-2 py-2.5 text-xs text-[var(--color-muted)]">
                    {POSITION_SHORT[row.roster.positionCode] ?? row.roster.positionCode}
                  </td>
                  <td className="px-2 py-2.5 text-right tabular-nums text-[var(--color-muted)]">
                    {row.matchesPlayed}
                  </td>
                  <td className="px-2 py-2.5 text-right font-semibold tabular-nums text-[var(--color-orange-700)]">
                    {row.points}
                  </td>
                  <td className="px-2 py-2.5 text-right tabular-nums text-[var(--color-muted)]">
                    {oneDecimal(row.matchesPlayed === 0 ? 0 : row.points / row.matchesPlayed)}
                  </td>
                  <td className="px-2 py-2.5 text-right tabular-nums text-[var(--color-muted)]">
                    {Math.round(row.attendance.rate)}%
                  </td>
                  <td className="px-5 py-2.5 text-right tabular-nums text-[var(--color-muted)]">
                    {row.attackAttempts === 0 ? "—" : `${Math.round(row.attackEfficiency)}%`}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-[var(--color-border)] text-xs text-[var(--color-muted)]">
                <td className="px-5 py-2.5" colSpan={3}>
                  <span className="text-[0.6rem] uppercase tracking-[0.12em]">
                    Season totals
                  </span>
                </td>
                <td className="px-2 py-2.5 text-right font-semibold tabular-nums text-[var(--color-ink)]">
                  {totalPoints}
                </td>
                <td className="px-2 py-2.5 text-right tabular-nums">
                  {oneDecimal(pointsPerMatch)}
                </td>
                <td className="px-2 py-2.5 text-right tabular-nums">
                  {Math.round(attendanceRate)}%
                </td>
                <td className="px-5 py-2.5 text-right tabular-nums">
                  {Math.round(data.attackEfficiency)}%
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
        <p className="border-t border-[var(--color-border)] px-5 py-2.5 text-[0.65rem] text-[var(--color-muted)]">
          Showing all {comparison.length} players · {record.wins}W–{record.losses}L · Attack
          efficiency based on {totals.attack + totals.errors > 0 ? "all" : "recorded"} attacks.
        </p>
      </section>
    </div>
  );
}
