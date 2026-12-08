import type { AttendanceStatus, Player, PlayerAvailability } from "@prisma/client";
import { prisma } from "@/lib/db";
import { summarizeAttendance, type AttendanceSummary } from "./roster";

export type PlayerMatchPoint = {
  matchId: string;
  date: Date;
  opponentName: string;
  points: number;
  played: boolean;
};

export type AttendanceRow = {
  id: string;
  date: Date;
  theme: string;
  status: AttendanceStatus;
  lateMinutes: number | null;
  note: string | null;
};

export type PlayerProfile = {
  roster: NonNullable<Awaited<ReturnType<typeof loadRoster>>>;
  player: Player;
  stats: {
    points: number;
    attempts: number;
    attemptsSuccessful: number;
    attackEfficiency: number;
    blocks: number;
    aces: number;
    serves: number;
    digs: number;
    errors: number;
    matchesPlayed: number;
    pointsPerMatch: number;
  };
  attendance: AttendanceSummary;
  attendanceRows: AttendanceRow[];
  injuries: PlayerAvailability[];
  activeInjuries: PlayerAvailability[];
  resolvedInjuries: PlayerAvailability[];
  matchPoints: PlayerMatchPoint[];
};

async function loadRoster(teamId: string, seasonId: string, playerId: string) {
  return prisma.seasonRoster.findFirst({
    where: { teamId, seasonId, playerId },
    include: { player: true },
  });
}

export async function getPlayerProfile(
  teamId: string,
  seasonId: string,
  playerId: string,
): Promise<PlayerProfile | null> {
  const roster = await loadRoster(teamId, seasonId, playerId);
  if (!roster) return null;

  const [stats, attendance, availability, matchStats] = await Promise.all([
    prisma.matchPlayerStat.aggregate({
      where: { teamId, seasonId, seasonRosterId: roster.id },
      _sum: {
        attacksSuccessful: true,
        attackAttempts: true,
        blocks: true,
        aces: true,
        serveAttempts: true,
        digs: true,
        otherErrors: true,
      },
      _count: { _all: true },
    }),
    prisma.attendance.findMany({
      where: { teamId, seasonId, seasonRosterId: roster.id },
      include: { trainingSession: true },
      orderBy: { trainingSession: { startsAt: "desc" } },
    }),
    prisma.playerAvailability.findMany({
      where: { teamId, seasonId, seasonRosterId: roster.id },
      orderBy: { startDate: "desc" },
    }),
    prisma.matchPlayerStat.findMany({
      where: { teamId, seasonId, seasonRosterId: roster.id },
      include: { match: true },
      orderBy: { match: { startsAt: "asc" } },
    }),
  ]);

  const attemptsSuccessful = stats._sum.attacksSuccessful ?? 0;
  const attempts = stats._sum.attackAttempts ?? 0;
  const blocks = stats._sum.blocks ?? 0;
  const aces = stats._sum.aces ?? 0;
  const matchesPlayed = stats._count._all;

  const counts: Record<string, number> = {};
  for (const entry of attendance) {
    counts[entry.status] = (counts[entry.status] ?? 0) + 1;
  }

  const points = attemptsSuccessful + blocks + aces;

  return {
    roster,
    player: roster.player,
    stats: {
      points,
      attempts,
      attemptsSuccessful,
      attackEfficiency: attempts === 0 ? 0 : (attemptsSuccessful / attempts) * 100,
      blocks,
      aces,
      serves: stats._sum.serveAttempts ?? 0,
      digs: stats._sum.digs ?? 0,
      errors: stats._sum.otherErrors ?? 0,
      matchesPlayed,
      pointsPerMatch: matchesPlayed === 0 ? 0 : points / matchesPlayed,
    },
    attendance: summarizeAttendance(counts),
    attendanceRows: attendance.map((entry) => ({
      id: entry.id,
      date: entry.trainingSession.startsAt,
      theme: entry.trainingSession.theme,
      status: entry.status,
      lateMinutes: entry.lateMinutes,
      note: entry.note,
    })),
    injuries: availability,
    activeInjuries: availability.filter((entry) => entry.status === "ACTIVE"),
    resolvedInjuries: availability.filter((entry) => entry.status === "RESOLVED"),
    matchPoints: matchStats.map((entry) => ({
      matchId: entry.matchId,
      date: entry.match.startsAt,
      opponentName: entry.match.opponentName,
      points: entry.attacksSuccessful + entry.blocks + entry.aces,
      played: entry.played,
    })),
  };
}

export function playerAge(birthDate: Date, reference: Date): number {
  let age = reference.getUTCFullYear() - birthDate.getUTCFullYear();
  const monthDiff = reference.getUTCMonth() - birthDate.getUTCMonth();
  if (monthDiff < 0 || (monthDiff === 0 && reference.getUTCDate() < birthDate.getUTCDate())) {
    age -= 1;
  }
  return age;
}
