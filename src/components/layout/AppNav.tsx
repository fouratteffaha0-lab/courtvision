"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark } from "@/components/ui/BrandMark";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { logoutAction } from "@/lib/actions/auth";
import { cn } from "@/lib/utils/cn";

type NavItem = { href: string; label: string; icon: IconName };

type AppNavProps = {
  items: NavItem[];
  teamName: string;
  seasonName: string;
  displayName: string;
  roleLabel: string;
  initials: string;
  role: string;
  breadcrumb?: { label: string; href: string }[];
};

function isActive(pathname: string, href: string): boolean {
  if (href === "/me") return pathname === "/me";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function breadcrumbLabel(pathname: string): string {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 0) return "Dashboard";
  const last = segments[segments.length - 1];
  const labels: Record<string, string> = {
    dashboard: "Dashboard",
    players: "Players",
    training: "Training",
    matches: "Matches",
    reports: "Reports",
    me: "My overview",
  };
  return labels[last] ?? last.charAt(0).toUpperCase() + last.slice(1);
}

export function AppNav({
  items,
  teamName,
  seasonName,
  displayName,
  roleLabel: roleLabelText,
  initials,
  role,
  breadcrumb,
}: AppNavProps) {
  const pathname = usePathname();
  const crumb = breadcrumb ?? [{ label: breadcrumbLabel(pathname), href: "#" }];

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[190px] flex-col border-r border-[var(--color-border)] bg-[var(--color-navy-900)] text-white lg:flex">
        <div className="flex-1 flex flex-col py-6">
          <Link
            href={items[0]?.href ?? "/dashboard"}
            className="flex items-center gap-3 px-4"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-[var(--color-orange-500)]">
              <BrandMark className="h-5 w-5 text-[var(--color-navy-900)]" />
            </div>
            <div>
              <p className="text-sm font-semibold leading-tight">CourtVision</p>
              <p className="text-[0.6rem] font-medium uppercase tracking-[0.28em] text-white/60">
                Team workspace
              </p>
            </div>
          </Link>

          <div className="mt-6 rounded-[16px] border border-[var(--color-navy-800)]/50 bg-[var(--color-navy-800)]/40 p-4">
            <p className="text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-white/50">
              Your team
            </p>
            <p className="mt-1 truncate text-sm font-semibold text-white">{teamName}</p>
            <p className="text-xs text-white/50">{seasonName} season</p>
          </div>

          <nav className="mt-6 flex flex-1 flex-col gap-1">
            {items.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-[12px] px-3 py-2.5 text-sm font-medium transition",
                    active
                      ? "bg-[var(--color-orange-500)] text-[var(--color-navy-900)]"
                      : "text-white/70 hover:bg-[var(--color-navy-800)] hover:text-white",
                  )}
                >
                  <Icon name={item.icon} className="h-4.5 w-4.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto border-t border-[var(--color-navy-800)]/50 pt-4">
            <div className="flex items-center gap-3 px-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-orange-500)]/30 bg-[var(--color-orange-500)]/10 text-xs font-semibold text-[var(--color-orange-500)]">
                {initials}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white">{displayName}</p>
                <p className="text-xs text-white/50">{roleLabelText}</p>
              </div>
            </div>
            <form action={logoutAction} className="mt-3">
              <button
                type="submit"
                className="flex w-full items-center gap-3 rounded-[12px] px-3 py-2.5 text-sm font-medium text-white/70 transition hover:bg-[var(--color-navy-800)] hover:text-white"
              >
                <Icon name="logout" className="h-4.5 w-4.5" />
                Log out
              </button>
            </form>
            <p className="px-4 pt-3 text-[0.6rem] uppercase tracking-[0.16em] text-white/40">
              © 2025 CourtVision
            </p>
          </div>
        </div>
      </aside>

      {/* Desktop top bar */}
      <header className="sticky top-0 z-30 flex h-[64px] items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-card-bg)] px-4 py-3 lg:pl-[230px]">
        <div className="flex items-center gap-2 overflow-hidden">
          <p className="text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-[var(--color-muted)]">
            Workspace
          </p>
          <span className="text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-[var(--color-muted)]">
            /
          </span>
          {crumb.map((c, i) => (
            <span
              key={i}
              className={cn(
                "ml-1 text-xs font-medium truncate",
                i === crumb.length - 1
                  ? "text-[var(--color-ink)]"
                  : "text-[var(--color-muted)]",
              )}
            >
              {c.label}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-chip-bg)] px-2.5 py-1 text-[0.65rem] font-semibold text-[var(--color-ink)]">
            Season 2025–26
          </span>
          <div className="h-4 w-[1px] bg-[var(--color-border)]" />
          <button
            className="rounded-[10px] p-2 text-[var(--color-muted)] hover:text-[var(--color-ink)] transition"
            aria-label="Notifications"
          >
            <Icon name="alert" className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-2 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-card-bg)] p-1">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-chip-bg)] text-[0.65rem] font-semibold text-[var(--color-ink)]">
              {initials}
            </span>
            <div className="hidden sm:flex flex-col items-end">
              <p className="text-sm font-semibold text-[var(--color-ink)]">{displayName}</p>
              <p className="text-xs text-[var(--color-muted)]">{roleLabelText}</p>
            </div>
            <Icon name="chevron-down" className="h-3.5 w-3.5 text-[var(--color-muted)]" />
          </div>
        </div>
      </header>

      {/* Mobile bottom tab bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t border-[var(--color-border)] bg-[var(--color-card-bg)] px-2 pb-4 pt-2.5 lg:hidden">
        {items.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-1 py-1 text-[0.65rem] font-medium",
                active
                  ? "text-[var(--color-orange-500)]"
                  : "text-[var(--color-muted)]",
              )}
            >
              <Icon name={item.icon} className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
