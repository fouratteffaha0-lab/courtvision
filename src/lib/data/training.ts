import type { Attendance, TrainingSession } from "@prisma/client";
import { prisma } from "@/lib/db";
import { summarizeAttendance, type AttendanceSummary } from "./roster";

export type SessionWithAttendance = TrainingSession & {
  attendance: Attendance[];
  summary: AttendanceSummary;
};

export async function getTrainingSessions(
  teamId: string,
  seasonId: string,
): Promise<SessionWithAttendance[]> {
  const sessions = await prisma.trainingSession.findMany({
    where: { teamId, seasonId },
    include: { attendance: true },
    orderBy: { startsAt: "desc" },
  });

  return sessions.map((session) => {
    const counts: Record<string, number> = {};
    for (const entry of session.attendance) {
      counts[entry.status] = (counts[entry.status] ?? 0) + 1;
    }
    return { ...session, summary: summarizeAttendance(counts) };
  });
}

export async function getSessionDetail(
  teamId: string,
  seasonId: string,
  sessionId: string,
) {
  return prisma.trainingSession.findFirst({
    where: { id: sessionId, teamId, seasonId },
    include: {
      attendance: {
        include: { seasonRoster: { include: { player: true } } },
      },
      createdBy: true,
    },
  });
}
