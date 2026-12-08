"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireRole } from "@/lib/auth/current-user";
import { prisma } from "@/lib/db";

export type PlayerFormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
};

const POSITION_CODES = [
  "SETTER",
  "LIBERO",
  "OUTSIDE_HITTER",
  "MIDDLE_BLOCKER",
  "OPPOSITE",
] as const;

const baseSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required.").max(60),
  lastName: z.string().trim().min(1, "Last name is required.").max(60),
  birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a valid birth date."),
  jerseyNumber: z.coerce
    .number()
    .int("Jersey number must be a whole number.")
    .min(1, "Jersey number must be between 1 and 99.")
    .max(99, "Jersey number must be between 1 and 99."),
  positionCode: z.enum(POSITION_CODES),
  heightCm: z.coerce.number().int().min(100).max(250).optional(),
  weightKg: z.coerce.number().int().min(30).max(200).optional(),
  isCaptain: z.boolean(),
});

function readOptionalInt(formData: FormData, key: string): number | undefined {
  const raw = String(formData.get(key) ?? "").trim();
  if (raw === "") return undefined;
  return Number(raw);
}

function parseForm(formData: FormData) {
  const rawHeight = readOptionalInt(formData, "heightCm");
  const rawWeight = readOptionalInt(formData, "weightKg");
  const parsed = baseSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    birthDate: formData.get("birthDate"),
    jerseyNumber: formData.get("jerseyNumber"),
    positionCode: formData.get("positionCode"),
    heightCm: Number.isNaN(rawHeight) ? undefined : rawHeight,
    weightKg: Number.isNaN(rawWeight) ? undefined : rawWeight,
    isCaptain: formData.get("isCaptain") === "on",
  });
  return parsed;
}

export async function createPlayerAction(
  _prev: PlayerFormState,
  formData: FormData,
): Promise<PlayerFormState> {
  const current = await requireRole("COACH");
  const parsed = parseForm(formData);

  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: Object.fromEntries(
        parsed.error.issues.map((issue) => [String(issue.path[0]), issue.message]),
      ),
    };
  }

  const data = parsed.data;

  const jerseyTaken = await prisma.seasonRoster.findFirst({
    where: {
      teamId: current.team.id,
      seasonId: current.season.id,
      jerseyNumber: data.jerseyNumber,
      status: "ACTIVE",
    },
  });
  if (jerseyTaken) {
    return {
      fieldErrors: { jerseyNumber: "That jersey number is already in use this season." },
      error: "That jersey number is already in use this season.",
    };
  }

  if (data.isCaptain) {
    await prisma.seasonRoster.updateMany({
      where: { teamId: current.team.id, seasonId: current.season.id, isCaptain: true },
      data: { isCaptain: false },
    });
  }

  const player = await prisma.$transaction(async (tx) => {
    const created = await tx.player.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        birthDate: new Date(`${data.birthDate}T00:00:00.000Z`),
        heightCm: data.heightCm,
        weightKg: data.weightKg,
        status: "ACTIVE",
      },
    });
    await tx.seasonRoster.create({
      data: {
        teamId: current.team.id,
        seasonId: current.season.id,
        playerId: created.id,
        jerseyNumber: data.jerseyNumber,
        positionCode: data.positionCode,
        isCaptain: data.isCaptain,
        status: "ACTIVE",
      },
    });
    return created;
  });

  revalidatePath("/players");
  redirect(`/players/${player.id}`);
}

export async function updatePlayerAction(
  _prev: PlayerFormState,
  formData: FormData,
): Promise<PlayerFormState> {
  const current = await requireRole("COACH");
  const playerId = String(formData.get("playerId") ?? "");
  const parsed = parseForm(formData);

  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: Object.fromEntries(
        parsed.error.issues.map((issue) => [String(issue.path[0]), issue.message]),
      ),
    };
  }

  const membership = await prisma.seasonRoster.findFirst({
    where: {
      teamId: current.team.id,
      seasonId: current.season.id,
      playerId,
    },
  });
  if (!membership) {
    return { error: "Player not found in this season." };
  }

  const data = parsed.data;

  const jerseyTaken = await prisma.seasonRoster.findFirst({
    where: {
      teamId: current.team.id,
      seasonId: current.season.id,
      jerseyNumber: data.jerseyNumber,
      status: "ACTIVE",
      NOT: { id: membership.id },
    },
  });
  if (jerseyTaken) {
    return {
      fieldErrors: { jerseyNumber: "That jersey number is already in use this season." },
      error: "That jersey number is already in use this season.",
    };
  }

  if (data.isCaptain) {
    await prisma.seasonRoster.updateMany({
      where: {
        teamId: current.team.id,
        seasonId: current.season.id,
        isCaptain: true,
        NOT: { id: membership.id },
      },
      data: { isCaptain: false },
    });
  }

  await prisma.$transaction([
    prisma.player.update({
      where: { id: playerId },
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        birthDate: new Date(`${data.birthDate}T00:00:00.000Z`),
        heightCm: data.heightCm ?? null,
        weightKg: data.weightKg ?? null,
      },
    }),
    prisma.seasonRoster.update({
      where: { id: membership.id },
      data: {
        jerseyNumber: data.jerseyNumber,
        positionCode: data.positionCode,
        isCaptain: data.isCaptain,
      },
    }),
  ]);

  revalidatePath("/players");
  revalidatePath(`/players/${playerId}`);
  redirect(`/players/${playerId}`);
}
