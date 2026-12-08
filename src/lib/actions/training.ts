"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireRole } from "@/lib/auth/current-user";
import { prisma } from "@/lib/db";

export type FormState = { error?: string; fieldErrors?: Record<string, string> };

const sessionSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date."),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Choose a start time."),
  durationMinutes: z.coerce
    .number()
    .int()
    .min(15, "Sessions must be at least 15 minutes.")
    .max(300, "Sessions can be at most 300 minutes."),
  theme: z.string().trim().min(2, "Add a session theme.").max(80),
  venue: z.string().trim().min(2, "Add a place.").max(120),
});

export async function createSessionAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const current = await requireRole("COACH");

  const parsed = sessionSchema.safeParse({
    date: formData.get("date"),
    startTime: formData.get("startTime"),
    durationMinutes: formData.get("durationMinutes"),
    theme: formData.get("theme"),
    venue: formData.get("venue"),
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
  const endsAt = new Date(startsAt.getTime() + data.durationMinutes * 60 * 1000);

  await prisma.trainingSession.create({
    data: {
      teamId: current.team.id,
      seasonId: current.season.id,
      theme: data.theme,
      startsAt,
      endsAt,
      durationMinutes: data.durationMinutes,
      venue: data.venue,
      status: "SCHEDULED",
      createdById: current.user.id,
    },
  });

  revalidatePath("/training");
  redirect("/training");
}

const STATUS_VALUES = ["PRESENT", "LATE", "ABSENT", "EXCUSED"] as const;

export async function saveAttendanceAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const current = await requireRole("COACH", "ASSISTANT");
  const sessionId = String(formData.get("sessionId") ?? "");

  const session = await prisma.trainingSession.findFirst({
    where: { id: sessionId, teamId: current.team.id, seasonId: current.season.id },
  });
  if (!session) {
    return { error: "Training session not found." };
  }

  const roster = await prisma.seasonRoster.findMany({
    where: {
      teamId: current.team.id,
      seasonId: current.season.id,
      status: "ACTIVE",
    },
    select: { id: true },
  });

  const records = roster.map((row) => {
    const rawStatus = String(formData.get(`status_${row.id}`) ?? "PRESENT");
    const status = (STATUS_VALUES as readonly string[]).includes(rawStatus)
      ? (rawStatus as (typeof STATUS_VALUES)[number])
      : "PRESENT";
    const note = String(formData.get(`note_${row.id}`) ?? "").trim();
    return {
      seasonRosterId: row.id,
      status,
      note: note.length > 0 ? note.slice(0, 280) : null,
    };
  });

  await prisma.$transaction(
    records.map((record) =>
      prisma.attendance.upsert({
        where: {
          trainingSessionId_seasonRosterId: {
            trainingSessionId: session.id,
            seasonRosterId: record.seasonRosterId,
          },
        },
        update: {
          status: record.status,
          note: record.note,
          recordedById: current.user.id,
          recordedAt: new Date(),
        },
        create: {
          teamId: current.team.id,
          seasonId: current.season.id,
          trainingSessionId: session.id,
          seasonRosterId: record.seasonRosterId,
          status: record.status,
          note: record.note,
          recordedById: current.user.id,
        },
      }),
    ),
  );

  if (session.status === "SCHEDULED") {
    await prisma.trainingSession.update({
      where: { id: session.id },
      data: { status: "COMPLETED" },
    });
  }

  revalidatePath("/training");
  revalidatePath(`/training/${session.id}/attendance`);
  redirect(`/training/${session.id}/attendance?saved=1`);
}
