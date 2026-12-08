import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireRole } from "@/lib/auth/current-user";
import { PlayerForm } from "../PlayerForm";

export const metadata: Metadata = { title: "Add player" };

export default async function NewPlayerPage() {
  const current = await requireRole("COACH");

  return (
    <div>
      <Link
        href="/players"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-muted)] transition hover:text-[var(--color-ink)]"
      >
        <Icon name="chevron-left" className="h-3.5 w-3.5" />
        Back to roster
      </Link>

      <PageHeader
        eyebrow="Players / Add player"
        title="A new teammate."
        description={`Add a player to the ${current.team.name} roster.`}
      />

      <PlayerForm
        mode="create"
        teamName={current.team.name}
        defaultValues={{
          firstName: "",
          lastName: "",
          birthDate: "",
          jerseyNumber: "",
          positionCode: "",
          heightCm: "",
          weightKg: "",
          isCaptain: false,
        }}
      />
    </div>
  );
}
