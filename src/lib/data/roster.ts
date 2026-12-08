import type { Player, PlayerAvailability, SeasonRoster } from "@prisma/client";
import { prisma } from "@/lib/db";

export type AttendanceSummary = {
  present: number;
  late: number;
  absent: number;
  excused: number;
  total: number;
  attended: number;
  rate: number;
};

export type RosterRow = {
  roster: SeasonRoster;
  player: Player;
  points: number;
  attacksSuccessful: number;
  attackAttempts: number;
  attackEfficiency: number;
  blocks: number;
  aces: number;
  serves: number;
  digs: number;
  otherErrors: number;
  matchesPlayed: number;
  attendance: AttendanceSummary;
  activeInjury: PlayerAvailability | null;
};

const emptyAttendance: AttendanceSummary = {
  present: 0,
  late: 0,
  absent: 0,
  excused: 0,
  total: 0,
  attended: 0,
  rate: 0,
};

export function summarizeAttendance(
  counts: Record<string, number>,
): AttendanceSummary {
  const present = counts.PRESENT ?? 0;
  const late = counts.LATE ?? 0;
  const absent = counts.ABSENT ?? 0;
  const excused = counts.EXCUSED ?? 0;
  const total = present + late + absent + excused;
  const attended = present + late;
  return {
    present,
    late,
    absent,
    excused,
    total,
    attended,
    rate: total === 0 ? 0 : (attended / total) * 100,
  };
}

export async function getRoster(
  teamId: string,
  seasonId: string,
): Promise<RosterRow[]> {
  const rosters = await prisma.seasonRoster.findMany({
    where: { teamId, seasonId, status: "ACTIVE" },
    include: { player: true },
    orderBy: { jerseyNumber: "asc" },
  });

  const [stats, attendanceGroups, availability] = await Promise.all([
    prisma.matchPlayerStat.groupBy({
      by: ["seasonRosterId"],
      where: { teamId, seasonId },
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
    prisma.attendance.groupBy({
      by: ["seasonRosterId", "status"],
      where: { teamId, seasonId },
      _count: { _all: true },
    }),
    prisma.playerAvailability.findMany({
      where: { teamId, seasonId, status: "ACTIVE" },
    }),
  ]);

  const statByRoster = new Map(stats.map((entry) => [entry.seasonRosterId, entry]));

  const attendanceByRoster = new Map<string, Record<string, number>>();
  for (const entry of attendanceGroups) {
    const record = attendanceByRoster.get(entry.seasonRosterId) ?? {};
    record[entry.status] = entry._count._all;
    attendanceByRoster.set(entry.seasonRosterId, record);
  }

  return rosters.map((roster) => {
    const stat = statByRoster.get(roster.id);
    const attacksSuccessful = stat?._sum.attacksSuccessful ?? 0;
    const attackAttempts = stat?._sum.attackAttempts ?? 0;
    const blocks = stat?._sum.blocks ?? 0;
    const aces = stat?._sum.aces ?? 0;
    const serves = stat?._sum.serveAttempts ?? 0;
    const digs = stat?._sum.digs ?? 0;
    const otherErrors = stat?._sum.otherErrors ?? 0;
    const matchesPlayed = stat?._count._all ?? 0;
    const attendance = attendanceByRoster.has(roster.id)
      ? summarizeAttendance(attendanceByRoster.get(roster.id) as Record<string, number>)
      : { ...emptyAttendance };

    return {
      roster,
      player: roster.player,
      points: attacksSuccessful + blocks + aces,
      attacksSuccessful,
      attackAttempts,
      attackEfficiency:
        attackAttempts === 0 ? 0 : (attacksSuccessful / attackAttempts) * 100,
      blocks,
      aces,
      serves,
      digs,
      otherErrors,
      matchesPlayed,
      attendance,
      activeInjury:
        availability.find((entry) => entry.seasonRosterId === roster.id) ?? null,
    };
  });
}

export function findRosterRow(
  rows: RosterRow[],
  seasonRosterId: string,
): RosterRow | undefined {
  return rows.find((row) => row.roster.id === seasonRosterId);
}
