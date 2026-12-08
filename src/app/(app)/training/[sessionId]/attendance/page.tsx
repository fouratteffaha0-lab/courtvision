import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireRole } from "@/lib/auth/current-user";
import { getRoster } from "@/lib/data/roster";
import { getSessionDetail } from "@/lib/data/training";
import { formatFullDate, formatTime } from "@/lib/format";
import { AttendanceForm, type AttendancePlayer } from "./AttendanceForm";

export const metadata: Metadata = { title: "Attendance" };

const ROLE_LABELS: Record<string, string> = {
  COACH: "Coach",
  ASSISTANT: "Assistant",
  PLAYER: "Player",
};

export default async function AttendancePage({
  params,
  searchParams,
}: {
  params: Promise<{ sessionId: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const current = await requireRole("COACH", "ASSISTANT");
  const { sessionId } = await params;
  const { saved } = await searchParams;

  const [session, roster] = await Promise.all([
    getSessionDetail(current.team.id, current.season.id, sessionId),
    getRoster(current.team.id, current.season.id),
  ]);

  if (!session) notFound();

  const existing = new Map(
    session.attendance.map((entry) => [entry.seasonRosterId, entry]),
  );

  const players: AttendancePlayer[] = roster.map((row) => {
    const record = existing.get(row.roster.id);
    return {
      rosterId: row.roster.id,
      jerseyNumber: row.roster.jerseyNumber,
      firstName: row.player.firstName,
      lastName: row.player.lastName,
      positionCode: row.roster.positionCode,
      status: record?.status ?? "PRESENT",
      note: record?.note ?? null,
      injured: Boolean(row.activeInjury),
      injuryDescription: row.activeInjury?.description ?? null,
    };
  });

  return (
    <div>
      <Link
        href="/training"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-muted)] transition hover:text-[var(--color-ink)]"
      >
        <Icon name="chevron-left" className="h-3.5 w-3.5" />
        Back to training
      </Link>

      <PageHeader
        eyebrow={`Training / ${formatFullDate(session.startsAt)} / Attendance`}
        title="Who showed up?"
        description={`${session.theme} · ${formatFullDate(session.startsAt)} · ${formatTime(
          session.startsAt,
        )}–${formatTime(session.endsAt)} · ${session.durationMinutes} min · ${session.venue}`}
        actions={
          <>
            {saved ? <Badge tone="green">Attendance saved</Badge> : null}
            <button
              type="submit"
              form="attendance-form"
              className="rounded-[12px] bg-[var(--color-orange-500)] px-4 py-2 text-sm font-semibold text-[var(--color-navy-900)] transition hover:bg-[var(--color-orange-700)]"
            >
              Save attendance
            </button>
          </>
        }
      />

      {current.role === "ASSISTANT" ? (
        <p className="mb-4 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-chip-bg)] px-4 py-3 text-xs text-[var(--color-muted)]">
          Assistant access · You can enter attendance and match stats, and view reports.
          Roster and scheduling are managed by your coach.
        </p>
      ) : null}

      <AttendanceForm
        sessionId={session.id}
        players={players}
        formId="attendance-form"
        enteredBy={`${current.user.displayName} · ${ROLE_LABELS[current.role] ?? current.role}`}
      />
    </div>
  );
}
