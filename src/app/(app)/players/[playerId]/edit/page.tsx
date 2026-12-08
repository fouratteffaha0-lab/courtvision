import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireRole } from "@/lib/auth/current-user";
import { getPlayerProfile } from "@/lib/data/player";
import { PlayerForm } from "../../PlayerForm";

export const metadata: Metadata = { title: "Edit player" };

export default async function EditPlayerPage({
  params,
}: {
  params: Promise<{ playerId: string }>;
}) {
  const current = await requireRole("COACH");
  const { playerId } = await params;
  const profile = await getPlayerProfile(current.team.id, current.season.id, playerId);
  if (!profile) notFound();

  const { player, roster } = profile;
  const statusLabel = profile.activeInjuries.length > 0 ? "Injured" : "Available";

  return (
    <div>
      <Link
        href={`/players/${player.id}`}
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-muted)] transition hover:text-[var(--color-ink)]"
      >
        <Icon name="chevron-left" className="h-3.5 w-3.5" />
        Back to player
      </Link>

      <PageHeader
        eyebrow={`Players / ${player.firstName} ${player.lastName} / Edit profile`}
        title="Edit player"
        description={`Keep ${player.firstName}’s profile and sporting information up to date.`}
      />

      <PlayerForm
        mode="edit"
        teamName={current.team.name}
        statusLabel={statusLabel}
        defaultValues={{
          playerId: player.id,
          firstName: player.firstName,
          lastName: player.lastName,
          birthDate: player.birthDate.toISOString().slice(0, 10),
          jerseyNumber: roster.jerseyNumber?.toString() ?? "",
          positionCode: roster.positionCode,
          heightCm: player.heightCm?.toString() ?? "",
          weightKg: player.weightKg?.toString() ?? "",
          isCaptain: roster.isCaptain,
        }}
      />
    </div>
  );
}
