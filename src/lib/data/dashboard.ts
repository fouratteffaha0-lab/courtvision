import { prisma } from "@/lib/db";
import { getRoster } from "./roster";
import {
  getCompletedMatches,
  matchOutcome,
  seasonRecord,
  type MatchWithSets,
} from "./matches";

export type DashboardEfficiencyPoint = {
  matchId: string;
  date: Date;
  efficiency: number;
};

export async function getDashboardData(teamId: string, seasonId: string) {
  const [roster, completed, nextTraining, nextMatch, perMatch] = await Promise.all([
    getRoster(teamId, seasonId),
    getCompletedMatches(teamId, seasonId),
    prisma.trainingSession.findFirst({
      where: { teamId, seasonId, status: "SCHEDULED" },
      orderBy: { startsAt: "asc" },
    }),
    prisma.match.findFirst({
      where: { teamId, seasonId, status: "SCHEDULED" },
      orderBy: { startsAt: "asc" },
    }),
    prisma.matchPlayerStat.groupBy({
      by: ["matchId"],
      where: { teamId, seasonId },
      _sum: { attacksSuccessful: true, attackAttempts: true },
    }),
  ]);

  const perMatchMap = new Map(
    perMatch.map((entry) => [entry.matchId, entry._sum]),
  );

  const record = seasonRecord(completed);

  let attendedTotal = 0;
  let sessionsTotal = 0;
  for (const row of roster) {
    attendedTotal += row.attendance.attended;
    sessionsTotal += row.attendance.total;
  }
  const attendanceRate = sessionsTotal === 0 ? 0 : (attendedTotal / sessionsTotal) * 100;

  const topScorer = roster.reduce<(typeof roster)[number] | null>(
    (best, row) => (best === null || row.points > best.points ? row : best),
    null,
  );

  let attackSuccess = 0;
  let attackAttempts = 0;
  for (const row of roster) {
    attackSuccess += row.attacksSuccessful;
    attackAttempts += row.attackAttempts;
  }
  const attackEfficiency = attackAttempts === 0 ? 0 : (attackSuccess / attackAttempts) * 100;

  const efficiencySeries: DashboardEfficiencyPoint[] = completed.map((match) => {
    const sum = perMatchMap.get(match.id);
    const attempts = sum?.attackAttempts ?? 0;
    const success = sum?.attacksSuccessful ?? 0;
    return {
      matchId: match.id,
      date: match.startsAt,
      efficiency: attempts === 0 ? 0 : (success / attempts) * 100,
    };
  });

  const lastFive = completed.slice(-5).map((match) => matchOutcome(match).label);
  const latest = completed.length > 0 ? completed[completed.length - 1] : null;

  return {
    roster,
    completed,
    record,
    attendanceRate,
    attendedTotal,
    sessionsTotal,
    topScorer,
    attackEfficiency,
    efficiencySeries,
    lastFive,
    latest,
    latestOutcome: latest ? matchOutcome(latest) : null,
    nextTraining,
    nextMatch,
    injuries: roster.filter((row) => row.activeInjury),
  };
}

export type DashboardData = Awaited<ReturnType<typeof getDashboardData>>;

export function highestScoringMatch(matches: MatchWithSets[]) {
  return matches.reduce<MatchWithSets | null>((best, match) => {
    const outcome = matchOutcome(match);
    if (!best) return match;
    return outcome.setsWon > matchOutcome(best).setsWon ? match : best;
  }, null);
}
