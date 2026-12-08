import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireRole } from "@/lib/auth/current-user";
import { NewMatchForm } from "./NewMatchForm";

export const metadata: Metadata = { title: "Add match" };

export default async function NewMatchPage() {
  await requireRole("COACH");

  return (
    <div>
      <Link
        href="/matches"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-muted)] transition hover:text-[var(--color-ink)]"
      >
        <Icon name="chevron-left" className="h-3.5 w-3.5" />
        Back to matches
      </Link>

      <PageHeader
        eyebrow="Matches / New fixture"
        title="Add the next challenge."
        description="Schedule a fixture so the team knows where and when they play next."
      />

      <NewMatchForm />
    </div>
  );
}
