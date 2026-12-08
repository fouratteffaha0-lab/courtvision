import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, KpiCard } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { requireRole } from "@/lib/auth/current-user";
import { getPlayerProfile, playerAge } from "@/lib/data/player";
import { DEMO_NOW } from "@/lib/data/time";
import { formatDateShort, percent } from "@/lib/format";
import { positionLabel } from "@/lib/positions";

export const metadata: Metadata = { title: "My profile" };

const TABS = [
  { href: "/me", label: "My overview" },
  { href: "/me/profile", label: "My profile" },
  { href: "/me/schedule", label: "Schedule" },
];

export default async function PlayerProfilePage() {
  const current = await requireRole("PLAYER");
  if (!current.player) notFound();

  const profile = await getPlayerProfile(
    current.team.id,
    current.season.id,
    current.player.id,
  );
  if (!profile) notFound();

  const { player, roster, stats, attendance, activeInjuries } = profile;
  const age = playerAge(player.birthDate, DEMO_NOW);
  const matchesCount = Math.max(stats.matchesPlayed, 1);

  const skill = {
    attack: stats.attackEfficiency * 1.51,
    receive: (stats.digs / matchesCount) * 7.0833,
    block: (stats.blocks / matchesCount) * 55,
    dig: (stats.digs / matchesCount) * 6.1667,
    serve: (stats.aces / matchesCount) * 40.5,
  };

  return (
    <div>
      <PageHeader
        eyebrow={`My profile / ${current.season.name}`}
        title="Your player card."
        description="Your details and season snapshot — read-only, always up to date."
        actions={
          <Badge tone="slate">Read-only player access</Badge>
        }
      />

      <div className="mb-6 flex gap-1 overflow-x-auto rounded-[12px] border border-[var(--color-border)] bg-[var(--color-card-bg)] p-1 shadow-sm">
        {TABS.map((tab) => {
          const active = tab.href === "/me/profile";
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={
                active
                  ? "rounded-[8px] bg-[var(--color-orange-500)] px-4 py-2 text-sm font-semibold text-[var(--color-navy-900)]"
                  : "rounded-[8px] px-4 py-2 text-sm font-medium text-[var(--color-muted)] transition hover:text-[var(--color-ink)]"
              }
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      <section className="mb-6 flex flex-col gap-4 rounded-[20px] border border-[var(--color-border)] bg-[var(--color-card-bg)] p-5 shadow-sm sm:flex-row sm:items-center">
        <Avatar firstName={player.firstName} lastName={player.lastName} size="lg" />
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-[var(--color-ink)]">
              {player.firstName} {player.lastName}
            </h2>
            <Badge tone="slate">#{roster.jerseyNumber ?? "—"}</Badge>
            {roster.isCaptain ? <Badge tone="amber">Captain</Badge> : null}
          </div>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            {positionLabel(roster.positionCode)} · {age} years old · {current.team.name}
          </p>
          <p className="mt-1 text-xs text-[var(--color-muted)]">
            Born {formatDateShort(player.birthDate)}
          </p>
        </div>
        {activeInjuries.length > 0 ? (
          <Badge tone="red">Recovery in progress</Badge>
        ) : (
          <Badge tone="green">Available</Badge>
        )}
      </section>

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard label="Jersey" value={`#${roster.jerseyNumber ?? "—"}`} hint="Season roster" />
        <KpiCard label="Height" value={`${player.heightCm ?? "—"} cm`} hint="Latest measurement" />
        <KpiCard label="Weight" value={`${player.weightKg ?? "—"} kg`} hint="Latest measurement" />
        <KpiCard
          label="Attendance"
          value={percent(attendance.rate)}
          hint={`${attendance.attended}/${attendance.total} sessions`}
          tone="accent"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <Card>
          <h3 className="mb-3 text-sm font-semibold text-[var(--color-ink)]">
            On-court profile
          </h3>
          <div className="space-y-3">
            {[
              { label: "Attack", value: skill.attack },
              { label: "Receive", value: skill.receive },
              { label: "Block", value: skill.block },
              { label: "Dig", value: skill.dig },
              { label: "Serve", value: skill.serve },
            ].map((entry) => (
              <div key={entry.label}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-[var(--color-muted)]">{entry.label}</span>
                  <span className="font-medium text-[var(--color-ink)]">
                    {Math.round(entry.value)}
                  </span>
                </div>
                <ProgressBar value={entry.value} max={100} tone="accent" className="h-[6px]" />
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h3 className="mb-3 text-sm font-semibold text-[var(--color-ink)]">Season snapshot</h3>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            {[
              { label: "Points", value: stats.points },
              { label: "Points / match", value: stats.pointsPerMatch.toFixed(1) },
              { label: "Attack efficiency", value: percent(stats.attackEfficiency) },
              { label: "Matches played", value: stats.matchesPlayed },
              { label: "Blocks", value: stats.blocks },
              { label: "Aces", value: stats.aces },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-chip-bg)] p-3"
              >
                <dt className="text-[0.6rem] uppercase tracking-[0.12em] text-[var(--color-muted)]">
                  {item.label}
                </dt>
                <dd className="mt-0.5 text-lg font-semibold text-[var(--color-ink)]">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>
    </div>
  );
}
