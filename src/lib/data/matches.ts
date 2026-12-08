import type { Match, MatchSet } from "@prisma/client";
import { prisma } from "@/lib/db";

export type MatchWithSets = Match & { sets: MatchSet[] };

export type MatchOutcome = {
  setsWon: number;
  setsLost: number;
  won: boolean | null;
  label: "W" | "L" | null;
  scoreline: string;
};

export function matchOutcome(match: MatchWithSets): MatchOutcome {
  let setsWon = 0;
  let setsLost = 0;
  for (const set of match.sets) {
    if (set.teamScore > set.opponentScore) setsWon += 1;
    else setsLost += 1;
  }
  const scoreline = match.sets
    .slice()
    .sort((a, b) => a.setNumber - b.setNumber)
    .map((set) => `${set.teamScore}–${set.opponentScore}`)
    .join(" · ");

  if (match.status !== "COMPLETED") {
    return { setsWon, setsLost, won: null, label: null, scoreline };
  }
  const won = setsWon > setsLost;
  return { setsWon, setsLost, won, label: won ? "W" : "L", scoreline };
}

export async function getMatches(
  teamId: string,
  seasonId: string,
): Promise<MatchWithSets[]> {
  return prisma.match.findMany({
    where: { teamId, seasonId },
    include: { sets: { orderBy: { setNumber: "asc" } } },
    orderBy: { startsAt: "asc" },
  });
}

export async function getCompletedMatches(
  teamId: string,
  seasonId: string,
): Promise<MatchWithSets[]> {
  return prisma.match.findMany({
    where: { teamId, seasonId, status: "COMPLETED" },
    include: { sets: { orderBy: { setNumber: "asc" } } },
    orderBy: { startsAt: "asc" },
  });
}

export type MatchPlayerStatWithPlayer = {
  id: string;
  jerseyNumberSnapshot: number | null;
  playerNameSnapshot: string;
  positionCodeSnapshot: string;
  isStarter: boolean;
  startingPosition: number | null;
  isMvp: boolean;
  attacksSuccessful: number;
  attackAttempts: number;
  attackErrors: number;
  blocks: number;
  serveAttempts: number;
  aces: number;
  digs: number;
  otherErrors: number;
  seasonRosterId: string;
  seasonRoster: {
    player: { firstName: string; lastName: string };
  };
};

export async function getMatchDetail(teamId: string, seasonId: string, matchId: string) {
  const match = await prisma.match.findFirst({
    where: { id: matchId, teamId, seasonId },
    include: {
      sets: { orderBy: { setNumber: "asc" } },
      createdBy: {
        include: { memberships: { where: { teamId }, select: { role: true } } },
      },
      playerStats: {
        include: { seasonRoster: { include: { player: true } } },
        orderBy: { jerseyNumberSnapshot: "asc" },
      },
    },
  });
  return match;
}

export type SeasonRecord = {
  played: number;
  wins: number;
  losses: number;
  setsWon: number;
  setsLost: number;
  winRate: number;
};

export function seasonRecord(matches: MatchWithSets[]): SeasonRecord {
  const completed = matches.filter((m) => m.status === "COMPLETED");
  let wins = 0;
  let losses = 0;
  let setsWon = 0;
  let setsLost = 0;
  for (const match of completed) {
    const outcome = matchOutcome(match);
    if (outcome.won) wins += 1;
    else if (outcome.won === false) losses += 1;
    setsWon += outcome.setsWon;
    setsLost += outcome.setsLost;
  }
  const played = wins + losses;
  return {
    played,
    wins,
    losses,
    setsWon,
    setsLost,
    winRate: played === 0 ? 0 : (wins / played) * 100,
  };
}
