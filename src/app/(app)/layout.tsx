import type { ReactNode } from "react";
import { AppNav } from "@/components/layout/AppNav";
import { requireUser } from "@/lib/auth/current-user";
import { initials } from "@/lib/format";
import { navItemsForRole, roleLabel } from "@/lib/nav";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const current = await requireUser();
  const items = navItemsForRole(current.role);

  const displayName =
    current.role === "PLAYER" && current.player
      ? `${current.player.firstName} ${current.player.lastName}`
      : current.user.displayName;

  const nameParts = displayName.split(" ");
  const ini =
    current.player && current.role === "PLAYER"
      ? initials(current.player.firstName, current.player.lastName)
      : initials(nameParts[0] ?? "C", nameParts[nameParts.length - 1] ?? "V");

  return (
    <div className="min-h-screen">
      <AppNav
        items={items}
        teamName={current.team.name}
        seasonName={current.season.name}
        displayName={displayName}
        roleLabel={roleLabel(current.role)}
        initials={ini}
        role={current.role}
      />
      <div className="lg:pl-[190px]">
        <main className="w-full px-4 pb-24 pt-6 sm:px-6 lg:px-10 lg:pb-14 lg:pt-10">
          {children}
        </main>
      </div>
    </div>
  );
}
