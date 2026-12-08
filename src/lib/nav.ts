import type { TeamRole } from "@prisma/client";
import type { IconName } from "@/components/ui/Icon";

export type NavItem = {
  href: string;
  label: string;
  icon: IconName;
};

export function navItemsForRole(role: TeamRole): NavItem[] {
  if (role === "PLAYER") {
    return [
      { href: "/me", label: "My overview", icon: "user" },
      { href: "/me/schedule", label: "Schedule", icon: "calendar" },
    ];
  }

  return [
    { href: "/dashboard", label: "Dashboard", icon: "home" },
    { href: "/players", label: "Players", icon: "users" },
    { href: "/training", label: "Training", icon: "calendar" },
    { href: "/matches", label: "Matches", icon: "trophy" },
    { href: "/reports", label: "Reports", icon: "chart" },
  ];
}

export function roleLabel(role: TeamRole): string {
  switch (role) {
    case "COACH":
      return "Coach";
    case "ASSISTANT":
      return "Assistant";
    default:
      return "Player";
  }
}
