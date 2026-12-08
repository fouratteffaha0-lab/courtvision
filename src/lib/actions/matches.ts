"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireRole } from "@/lib/auth/current-user";
import { prisma } from "@/lib/db";

export type FormState = { error?: string; fieldErrors?: Record<string, string> };

const matchSchema = z.object({
  opponentName: z.string().trim().min(1, "Add an opponent.").max(80),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date."),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Choose a start time."),
  homeAway: z.enum(["HOME", "AWAY", "NEUTRAL"]),
  venue: z.string().trim().max(120).optional(),
  competition: z.string().trim().max(80).optional(),
  round: z.string().trim().max(40).optional(),
});

export async function createMatchAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const current = await requireRole("COACH");

  const parsed = matchSchema.safeParse({
    opponentName: formData.get("opponentName"),
    date: formData.get("date"),
    startTime: formData.get("startTime"),
    homeAway: formData.get("homeAway"),
    venue: String(formData.get("venue") ?? "").trim() || undefined,
    competition: String(formData.get("competition") ?? "").trim() || undefined,
    round: String(formData.get("round") ?? "").trim() || undefined,
  });

  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: Object.fromEntries(
        parsed.error.issues.map((issue) => [String(issue.path[0]), issue.message]),
      ),
    };
  }

  const data = parsed.data;
  const startsAt = new Date(`${data.date}T${data.startTime}:00.000Z`);
  if (Number.isNaN(startsAt.getTime())) {
    return { error: "Choose a valid date and time." };
  }

  const match = await prisma.match.create({
    data: {
      teamId: current.team.id,
      seasonId: current.season.id,
      opponentName: data.opponentName,
      venue: data.venue ?? null,
      homeAway: data.homeAway,
      startsAt,
      competition: data.competition ?? "League",
      round: data.round ?? null,
      status: "SCHEDULED",
      createdById: current.user.id,
    },
  });

  revalidatePath("/matches");
  redirect(`/matches/${match.id}`);
}

export async function saveMatchSheetAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const current = await requireRole("COACH", "ASSISTANT");
  const matchId = String(formData.get("matchId") ?? "");

  const match = await prisma.match.findFirst({
    where: { id: matchId, teamId: current.team.id, seasonId: current.season.id },
  });
  if (!match) return { error: "Match not found." };

  const rows = await prisma.matchPlayerStat.findMany({
    where: { matchId: match.id, teamId: current.team.id, seasonId: current.season.id },
  });
  if (rows.length === 0) {
    return { error: "No match sheet rows exist for this match yet." };
  }

  const toCount = (key: string): number => {
    const value = Number(formData.get(key));
    if (!Number.isFinite(value) || value < 0) return 0;
    return Math.min(Math.round(value), 999);
  };

  const opponentErrors = Math.max(0, Math.round(Number(formData.get("opponentErrors")) || 0));

  await prisma.$transaction(async (tx) => {
    for (const row of rows) {
      const attacks = toCount(`att_${row.id}`);
      const blocks = toCount(`blk_${row.id}`);
      const serves = toCount(`srv_${row.id}`);
      const aces = Math.min(toCount(`ace_${row.id}`), serves);
      const digs = toCount(`dig_${row.id}`);
      const errors = toCount(`err_${row.id}`);
      const attackErrors = Math.round(attacks * 0.72);

      await tx.matchPlayerStat.update({
        where: { id: row.id },
        data: {
          attacksSuccessful: attacks,
          attackAttempts: attacks === 0 ? 0 : attacks + attackErrors,
          attackErrors,
          blocks,
          serveAttempts: serves,
          aces,
          digs,
          otherErrors: errors,
        },
      });
    }

    await tx.match.update({
      where: { id: match.id },
      data: {
        opponentErrors,
        status: match.status === "SCHEDULED" ? "COMPLETED" : match.status,
      },
    });
  });

  revalidatePath("/matches");
  revalidatePath(`/matches/${match.id}`);
  redirect(`/matches/${match.id}?saved=1`);
}
