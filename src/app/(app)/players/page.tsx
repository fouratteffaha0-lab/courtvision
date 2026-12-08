import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, KpiCard } from "@/components/ui/Card";
import { requireRole } from "@/lib/auth/current-user";
import { getRoster } from "@/lib/data/roster";
import { percent } from "@/lib/format";
import { PlayersTable, type RosterTableRow } from "./PlayersTable";

export const metadata: Metadata = { title: "Players" };

export default async function PlayersPage() {
  const current = await requireRole("COACH", "ASSISTANT");
  const roster = await getRoster(current.team.id, current.season.id);

  const injured = roster.filter((row) => row.activeInjury);
  const available = roster.length - injured.length;
  const attended = roster.reduce((sum, row) => sum + row.attendance.attended, 0);
  const sessions = roster.reduce((sum, row) => sum + row.attendance.total, 0);
  const attendanceRate = sessions === 0 ? 0 : (attended / sessions) * 100;

  const rows: RosterTableRow[] = roster.map((row) => ({
    playerId: row.player.id,
    jerseyNumber: row.roster.jerseyNumber,
    firstName: row.player.firstName,
    lastName: row.player.lastName,
    positionCode: row.roster.positionCode,
    heightCm: row.player.heightCm,
    attendanceRate: row.attendance.rate,
    points: row.points,
    injured: Boolean(row.activeInjury),
    injuryDescription: row.activeInjury?.description ?? null,
    isCaptain: row.roster.isCaptain,
  }));

  const canManage = current.role === "COACH";

  return (
    <div>
      <PageHeader
        eyebrow="Workspace / Players"
        title="The roster"
        description="12 players. Different strengths. One team."
        actions={
          canManage ? (
            <Link
              href="/players/new"
              className="inline-flex items-center gap-2 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-card-bg)] px-3.5 py-2.5 text-sm font-semibold text-[var(--color-ink)] shadow-sm transition hover:bg-[var(--color-chip-bg)]"
            >
              <Icon name="plus" className="h-4 w-4" />
              Add player
            </Link>
          ) : null
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard label="Players in squad" value={roster.length} />
        <KpiCard label="Available to play" value={available} tone="accent" />
        <KpiCard label="In recovery" value={injured.length} />
        <KpiCard label="Team attendance" value={percent(attendanceRate)} />
      </div>

      <PlayersTable rows={rows} />
    </div>
  );
}
