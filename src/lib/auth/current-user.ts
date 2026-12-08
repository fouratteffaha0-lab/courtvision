import type {
  Player,
  Season,
  Team,
  TeamMembership,
  TeamRole,
  User,
} from "@prisma/client";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { readSession } from "@/lib/auth/session";

export type AppUser = {
  user: User;
  membership: TeamMembership;
  team: Team;
  season: Season;
  role: TeamRole;
  player: Player | null;
};

export async function getCurrentUser(): Promise<AppUser | null> {
  const session = await readSession();
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.sub },
    include: {
      memberships: {
        where: { status: "ACTIVE" },
        include: { team: true },
        orderBy: { createdAt: "asc" },
      },
      player: true,
    },
  });

  if (!user || user.status !== "ACTIVE" || user.sessionVersion !== session.v) {
    return null;
  }

  const membership = user.memberships[0];
  if (!membership) return null;

  const season = await prisma.season.findFirst({
    where: { teamId: membership.teamId, status: "ACTIVE" },
    orderBy: { startsOn: "desc" },
  });
  if (!season) return null;

  return {
    user,
    membership,
    team: membership.team,
    season,
    role: membership.role,
    player: user.player,
  };
}

export async function requireUser(): Promise<AppUser> {
  const current = await getCurrentUser();
  if (!current) redirect("/login");
  return current;
}

export async function requireRole(...roles: TeamRole[]): Promise<AppUser> {
  const current = await requireUser();
  if (!roles.includes(current.role)) {
    redirect(current.role === "PLAYER" ? "/me" : "/dashboard");
  }
  return current;
}

export function isCoach(current: AppUser): boolean {
  return current.role === "COACH";
}

export function canManageRoster(current: AppUser): boolean {
  return current.role === "COACH";
}

export function canRecord(current: AppUser): boolean {
  return current.role === "COACH" || current.role === "ASSISTANT";
}
