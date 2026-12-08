import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { requireRole } from "@/lib/auth/current-user";
import { DEMO_NOW } from "@/lib/data/time";
import { formatFullDate, formatTime } from "@/lib/format";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "My schedule" };

const STATUS_TONE: Record<string, "green" | "amber" | "red" | "slate"> = {
  PRESENT: "green",
  LATE: "amber",
  ABSENT: "red",
  EXCUSED: "slate",
};

export default async function PlayerSchedulePage() {
  const current = await requireRole("PLAYER");
  if (!current.player) notFound();

  const roster = await prisma.seasonRoster.findFirst({
    where: {
      teamId: current.team.id,
      seasonId: current.season.id,
      playerId: current.player.id,
    },
  });
  if (!roster) notFound();

  const [sessions, matches] = await Promise.all([
    prisma.trainingSession.findMany({
      where: { teamId: current.team.id, seasonId: current.season.id },
      include: { attendance: { where: { seasonRosterId: roster.id } } },
      orderBy: { startsAt: "desc" },
    }),
    prisma.match.findMany({
      where: { teamId: current.team.id, seasonId: current.season.id },
      include: { sets: { orderBy: { setNumber: "asc" } } },
      orderBy: { startsAt: "asc" },
    }),
  ]);

  const upcomingSessions = sessions
    .filter((session) => session.startsAt.getTime() >= DEMO_NOW.getTime())
    .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
  const pastSessions = sessions.filter(
    (session) => session.startsAt.getTime() < DEMO_NOW.getTime(),
  );
  const upcomingMatches = matches.filter((match) => match.status === "SCHEDULED");
  const pastMatches = matches
    .filter((match) => match.status === "COMPLETED")
    .sort((a, b) => b.startsAt.getTime() - a.startsAt.getTime());

  return (
    <div>
      <PageHeader
        eyebrow={`Schedule / ${current.season.name}`}
        title="Your week, planned."
        description="Training sessions and fixtures — plus how you’ve been showing up."
      />

      <div className="mb-6 grid gap-4 lg:grid-cols-2">
        <Card className="rounded-[20px] border border-[var(--color-orange-500)]/30 bg-[var(--color-orange-100)] p-5">
          <p className="text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-[var(--color-orange-700)]">
            Next training
          </p>
          {upcomingSessions[0] ? (
            <div className="mt-2">
              <p className="text-lg font-bold text-[var(--color-orange-700)]">
                {upcomingSessions[0].theme}
              </p>
              <p className="mt-1 text-sm text-[var(--color-orange-700)]/80">
                {formatFullDate(upcomingSessions[0].startsAt)} ·{" "}
                {formatTime(upcomingSessions[0].startsAt)}–
                {formatTime(upcomingSessions[0].endsAt)}
              </p>
              <p className="text-sm text-[var(--color-orange-700)]/80">
                {upcomingSessions[0].venue} · {upcomingSessions[0].durationMinutes} min
              </p>
            </div>
          ) : (
            <p className="mt-2 text-sm text-[var(--color-orange-700)]/80">No upcoming sessions scheduled.</p>
          )}
        </Card>

        <Card>
          <p className="text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-[var(--color-muted)]">
            Next match
          </p>
          {upcomingMatches[0] ? (
            <div className="mt-2">
              <p className="text-lg font-bold text-[var(--color-ink)]">vs {upcomingMatches[0].opponentName}</p>
              <p className="mt-1 text-sm text-[var(--color-muted)]">
                {formatFullDate(upcomingMatches[0].startsAt)} ·{" "}
                {formatTime(upcomingMatches[0].startsAt)}
              </p>
              <p className="text-sm text-[var(--color-muted)]">
                {upcomingMatches[0].venue ?? "Venue TBC"} ·{" "}
                {upcomingMatches[0].homeAway === "HOME" ? "Home" : "Away"}
              </p>
            </div>
          ) : (
            <p className="mt-2 text-sm text-[var(--color-muted)]">No fixtures scheduled.</p>
          )}
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-[var(--color-ink)]">Upcoming sessions</h3>
            <Icon name="calendar" className="h-4 w-4 text-[var(--color-muted)]" />
          </div>
          <ul className="mt-3 divide-y divide-[var(--color-border)]">
            {upcomingSessions.map((session) => (
              <li key={session.id} className="flex items-center gap-3 py-2.5 text-sm">
                <span className="w-24 shrink-0 text-xs text-[var(--color-muted)]">
                  {formatFullDate(session.startsAt)}
                </span>
                <span className="min-w-0 flex-1 truncate text-[var(--color-ink)]">{session.theme}</span>
                <span className="text-xs tabular-nums text-[var(--color-muted)]">
                  {formatTime(session.startsAt)}
                </span>
              </li>
            ))}
            {upcomingSessions.length === 0 ? (
              <li className="py-6 text-center text-xs text-[var(--color-muted)]">Nothing scheduled.</li>
            ) : null}
          </ul>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-[var(--color-ink)]">Recent attendance</h3>
            <span className="text-xs text-[var(--color-muted)]">Last 6 sessions</span>
          </div>
          <ul className="mt-3 divide-y divide-[var(--color-border)]">
            {pastSessions.slice(0, 6).map((session) => {
              const status = session.attendance[0]?.status;
              return (
                <li key={session.id} className="flex items-center gap-3 py-2.5 text-sm">
                  <span className="w-24 shrink-0 text-xs text-[var(--color-muted)]">
                    {formatFullDate(session.startsAt)}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[var(--color-ink)]">{session.theme}</span>
                  {status ? (
                    <Badge tone={STATUS_TONE[status]}>
                      {status.charAt(0) + status.slice(1).toLowerCase()}
                    </Badge>
                  ) : (
                    <span className="text-xs text-[var(--color-muted)]">—</span>
                  )}
                </li>
              );
            })}
            {pastSessions.length === 0 ? (
              <li className="py-6 text-center text-xs text-[var(--color-muted)]">No sessions yet.</li>
            ) : null}
          </ul>
        </Card>
      </div>

      <section className="mt-4 rounded-[20px] border border-[var(--color-border)] bg-[var(--color-card-bg)] p-5 shadow-sm">
        <h3 className="mb-3 text-sm font-semibold text-[var(--color-ink)]">Season results</h3>
        <ul className="mt-3 divide-y divide-[var(--color-border)]">
          {pastMatches.map((match) => {
            const won =
              match.sets.filter((set) => set.teamScore > set.opponentScore).length >
              match.sets.filter((set) => set.teamScore < set.opponentScore).length;
            return (
              <li key={match.id} className="flex items-center gap-3 py-2.5 text-sm">
                <Badge tone={won ? "green" : "red"}>{won ? "W" : "L"}</Badge>
                <span className="w-24 shrink-0 text-xs text-[var(--color-muted)]">
                  {formatFullDate(match.startsAt)}
                </span>
                <span className="min-w-0 flex-1 truncate text-[var(--color-ink)]">vs {match.opponentName}</span>
                <span className="text-xs tabular-nums text-[var(--color-muted)]">
                  {match.sets.map((set) => `${set.teamScore}–${set.opponentScore}`).join(" · ")}
                </span>
              </li>
            );
          })}
          {pastMatches.length === 0 ? (
            <li className="py-6 text-center text-xs text-[var(--color-muted)]">No results yet.</li>
          ) : null}
        </ul>
      </section>
    </div>
  );
}
