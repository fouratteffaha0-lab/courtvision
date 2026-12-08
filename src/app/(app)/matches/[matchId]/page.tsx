import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, KpiCard } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { requireRole } from "@/lib/auth/current-user";
import { getMatchDetail, matchOutcome } from "@/lib/data/matches";
import { formatFullDate, formatTime } from "@/lib/format";
import { MatchSheetForm, type SheetRow } from "./MatchSheetForm";
import { StartingSix, type StarterSlot } from "./StartingSix";

export const metadata: Metadata = { title: "Match sheet" };

const ROLE_LABELS: Record<string, string> = {
  COACH: "Coach",
  ASSISTANT: "Assistant",
  PLAYER: "Player",
};

export default async function MatchSheetPage({
  params,
  searchParams,
}: {
  params: Promise<{ matchId: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const current = await requireRole("COACH", "ASSISTANT");
  const { matchId } = await params;
  const { saved } = await searchParams;

  const match = await getMatchDetail(current.team.id, current.season.id, matchId);
  if (!match) notFound();

  const outcome = matchOutcome(match);
  const stats = match.playerStats;

  const pointsOf = (row: (typeof stats)[number]) =>
    row.attacksSuccessful + row.blocks + row.aces;

  const totalPoints = stats.reduce((sum, row) => sum + pointsOf(row), 0);
  const attackPoints = stats.reduce((sum, row) => sum + row.attacksSuccessful, 0);
  const blockPoints = stats.reduce((sum, row) => sum + row.blocks, 0);
  const acePoints = stats.reduce((sum, row) => sum + row.aces, 0);
  const snapshot = totalPoints + match.opponentErrors;

  const topPerformer = stats.reduce<(typeof stats)[number] | null>(
    (best, row) => (best === null || pointsOf(row) > pointsOf(best) ? row : best),
    null,
  );

  const starters = stats
    .filter((row) => row.isStarter && row.startingPosition !== null)
    .sort((a, b) => (a.startingPosition ?? 0) - (b.startingPosition ?? 0));

  const courtSlots: StarterSlot[] = starters.map((row) => ({
    position: row.startingPosition ?? 0,
    jerseyNumber: row.jerseyNumberSnapshot,
    firstName: row.seasonRoster.player.firstName,
    lastName: row.seasonRoster.player.lastName,
    positionCode: row.positionCodeSnapshot,
  }));

  const libero = stats.find(
    (row) => row.positionCodeSnapshot === "LIBERO" && !row.isStarter,
  );
  const liberoOut = starters.find((row) => row.startingPosition === 6) ?? starters[0];
  const liberoNote =
    libero && liberoOut
      ? `L #${libero.jerseyNumberSnapshot ?? "—"} ${libero.seasonRoster.player.firstName} ${libero.seasonRoster.player.lastName} replaces #${liberoOut.jerseyNumberSnapshot ?? "—"} ${liberoOut.seasonRoster.player.firstName} in the back row.`
      : null;

  const recordedByRole = match.createdBy?.memberships[0]?.role;
  const recordedBy = match.createdBy
    ? `${match.createdBy.displayName}${
        recordedByRole ? ` · ${ROLE_LABELS[recordedByRole] ?? recordedByRole}` : ""
      }`
    : null;

  const rows: SheetRow[] = stats.map((row) => ({
    id: row.id,
    jerseyNumber: row.jerseyNumberSnapshot,
    name: `${row.seasonRoster.player.firstName} ${row.seasonRoster.player.lastName}`,
    positionCode: row.positionCodeSnapshot,
    isStarter: row.isStarter,
    attacks: row.attacksSuccessful,
    blocks: row.blocks,
    serves: row.serveAttempts,
    aces: row.aces,
    digs: row.digs,
    errors: row.otherErrors,
  }));

  const isCompleted = match.status === "COMPLETED";

  return (
    <div>
      <Link
        href="/matches"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-muted)] transition hover:text-[var(--color-ink)]"
      >
        <Icon name="chevron-left" className="h-3.5 w-3.5" />
        Back to matches
      </Link>

      <PageHeader
        eyebrow={`Matches / ${formatFullDate(match.startsAt)} / Match sheet`}
        title={`Carnot vs ${match.opponentName}`}
        description={`${formatFullDate(match.startsAt)} · ${formatTime(match.startsAt)} · ${
          match.homeAway === "HOME" ? "Home" : "Away"
        } · ${match.venue ?? "Venue TBC"}${match.round ? ` · ${match.round}` : ""}`}
        actions={
          <>
            {saved ? (
              <Badge tone="green">Match sheet saved</Badge>
            ) : isCompleted ? (
              <Badge tone={outcome.won ? "green" : "red"}>
                {outcome.label} {outcome.setsWon}–{outcome.setsLost}
              </Badge>
            ) : (
              <Badge tone="slate">Scheduled</Badge>
            )}
            {rows.length > 0 ? (
              <button
                type="submit"
                form="match-sheet-form"
                className="rounded-[12px] bg-[var(--color-orange-500)] px-4 py-2 text-sm font-semibold text-[var(--color-navy-900)] transition hover:bg-[var(--color-orange-700)]"
              >
                Save match sheet
              </button>
            ) : null}
          </>
        }
      />

      {!isCompleted ? (
        <div className="mb-6 rounded-[16px] border border-[var(--color-orange-500)]/30 bg-[var(--color-orange-100)] px-5 py-4 text-sm text-[var(--color-orange-700)]">
          This fixture hasn’t been played yet. Stat entry unlocks when the match sheet is
          opened after the game.
        </div>
      ) : null}

      {/* Scoreboard strip */}
      <Card className="mb-6 rounded-[24px] border border-[var(--color-navy-900)] bg-[var(--color-navy-900)] text-white overflow-hidden">
        <div className="flex items-end justify-between gap-4 px-6 py-6">
          <div>
            <p className="text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-white/60">
              {match.homeAway === "HOME" ? "Home" : "Away"}
            </p>
            <p className="text-6xl font-bold tabular-nums tracking-tight">{outcome.setsWon}</p>
          </div>
          <div className="flex flex-col items-center gap-1">
            <p className="text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-white/60">
              Sets
            </p>
            <div className="flex gap-1">
              {match.sets.map((set) => (
                <span
                  key={set.id}
                  className={`rounded-[8px] px-3 py-1 text-xs tabular-nums ${
                    set.teamScore > set.opponentScore
                      ? "bg-[var(--color-green-text)] text-white"
                      : "bg-white/10 text-white/80"
                  }`}
                >
                  {set.teamScore}–{set.opponentScore}
                </span>
              ))}
              {match.sets.length === 0 ? (
                <span className="text-xs text-white/60">No set scores</span>
              ) : null}
            </div>
          </div>
          <div className="text-right">
            <p className="text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-white/60">
              Opponent
            </p>
            <p className="text-6xl font-bold tabular-nums tracking-tight text-white/60">
              {outcome.setsLost}
            </p>
          </div>
        </div>
        <div className="border-t border-white/10 px-6 py-4 flex items-center justify-between">
          <p className="text-xs text-white/50">
            {formatFullDate(match.startsAt)} · {match.venue ?? "Venue TBC"}
          </p>
          <Badge tone={outcome.won ? "green" : "red"} className="text-[var(--color-navy-900)]">
            {outcome.label === "W" ? "Victory" : outcome.label === "L" ? "Defeat" : "Sets"}
          </Badge>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
        {/* Left column: Starting six + court diagram */}
        <div className="space-y-6">
          <StartingSix slots={courtSlots} liberoNote={liberoNote} className="border-[var(--color-border)]" />

          <section className="rounded-[16px] border border-[var(--color-border)] bg-[var(--color-card-bg)] p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <p className="text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-[var(--color-muted)]">
                Top performer
              </p>
            </div>
            {topPerformer ? (
              <div className="flex items-center justify-between gap-3 rounded-[12px] border border-[var(--color-orange-500)]/30 bg-[var(--color-orange-100)] p-3">
                <div>
                  <p className="text-sm font-medium text-[var(--color-ink)]">
                    {topPerformer.seasonRoster.player.firstName}{" "}
                    {topPerformer.seasonRoster.player.lastName}
                  </p>
                  <p className="text-xs text-[var(--color-muted)]">
                    #{topPerformer.jerseyNumberSnapshot ?? "—"} ·{" "}
                    {topPerformer.positionCodeSnapshot}
                  </p>
                  <p className="mt-1 text-[0.68rem] text-[var(--color-muted)]">
                    {pointsOf(topPerformer)} points · {topPerformer.aces} aces ·{" "}
                    {topPerformer.digs} digs
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold tabular-nums text-[var(--color-orange-700)]">
                    {pointsOf(topPerformer)}
                  </p>
                  <p className="text-[0.6rem] uppercase tracking-[0.12em] text-[var(--color-orange-700)]">
                    points
                  </p>
                </div>
              </div>
            ) : (
              <p className="mt-3 text-xs text-[var(--color-muted)]">No player statistics yet.</p>
            )}
          </section>

          <section className="rounded-[16px] border border-[var(--color-border)] bg-[var(--color-card-bg)] p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <p className="text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-[var(--color-muted)]">
                Player points earned
              </p>
              <p className="text-2xl font-bold tabular-nums text-[var(--color-orange-700)]">
                {totalPoints}
              </p>
            </div>
            <p className="text-[0.68rem] text-[var(--color-muted)]">
              Attacks {attackPoints} + blocks {blockPoints} + aces {acePoints}. Opponent errors
              ({match.opponentErrors}) complete the {snapshot}-point scoreboard.
            </p>
          </section>
        </div>

        {/* Right column: Match sheet form */}
        <MatchSheetForm
          matchId={match.id}
          rows={rows}
          opponentErrors={match.opponentErrors}
          formId="match-sheet-form"
          saved={Boolean(saved)}
        />

        {recordedBy ? (
          <p className="mt-6 text-xs text-[var(--color-muted)]">Recorded by {recordedBy}</p>
        ) : null}
      </div>
    </div>
  );
}
