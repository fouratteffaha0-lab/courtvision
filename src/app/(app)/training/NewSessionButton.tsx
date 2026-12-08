import Link from "next/link";
import { Icon } from "@/components/ui/Icon";

export function NewSessionButton() {
  return (
    <Link
      href="/training/new"
      className="inline-flex items-center gap-2 rounded-[12px] bg-[var(--color-orange-500)] px-4 py-2.5 text-sm font-semibold text-[var(--color-navy-900)] transition hover:bg-[var(--color-orange-700)]"
    >
      <Icon name="plus" className="h-4 w-4" />
      New session
    </Link>
  );
}
