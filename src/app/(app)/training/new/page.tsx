import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireRole } from "@/lib/auth/current-user";
import { NewSessionForm } from "./NewSessionForm";

export const metadata: Metadata = { title: "New training session" };

export default async function NewSessionPage() {
  await requireRole("COACH");

  return (
    <div>
      <Link
        href="/training"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-muted)] transition hover:text-[var(--color-ink)]"
      >
        <Icon name="chevron-left" className="h-3.5 w-3.5" />
        Back to training
      </Link>

      <PageHeader
        eyebrow="Training / New session"
        title="Plan the next session."
        description="Give every player a clear focus and a place to meet."
      />

      <NewSessionForm />
    </div>
  );
}
