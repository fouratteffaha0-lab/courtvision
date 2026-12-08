import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BrandMark } from "@/components/ui/BrandMark";
import { getCurrentUser } from "@/lib/auth/current-user";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Sign in",
};

const DEMO_ACCOUNTS = [
  { role: "Test coach", email: "test@courtvision.app", password: "test1234" },
  { role: "Coach", email: "camille.martin@lycee-carnot.fr", password: "courtvision" },
  { role: "Assistant", email: "sophie.dubois@lycee-carnot.fr", password: "courtvision" },
  { role: "Player", email: "lucas.moreau@lycee-carnot.fr", password: "courtvision" },
];

export default async function LoginPage() {
  const current = await getCurrentUser();
  if (current) {
    redirect(current.role === "PLAYER" ? "/me" : "/dashboard");
  }

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[var(--color-page-bg)]">
      <div className="relative mx-auto grid min-h-screen w-full max-w-7xl grid-cols-1 gap-0 px-6 py-8 sm:px-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-0 lg:px-12">

        {/* Left: hero image panel */}
        <section className="relative hidden lg:block h-full">
          <div
            className="absolute inset-0 bg-[var(--color-navy-900)] bg-gradient-to-b from-[var(--color-navy-900)] via-[var(--color-navy-900)]/80 to-[var(--color-navy-900)]/40"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1552663745-ae97e996f84d?q=80&w=2070&auto=format&fit=crop')",
              backgroundSize: "cover",
              backgroundPosition: "center",
              filter: "blur(1px)",
            }}
          />
          <div className="relative z-10 h-full flex flex-col justify-between p-8 sm:p-12">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-[var(--color-orange-500)]">
                  <BrandMark className="h-5 w-5 text-[var(--color-navy-900)]" />
                </div>
                <div>
                  <p className="text-sm font-semibold tracking-tight text-white">CourtVision</p>
                  <p className="text-[0.6rem] font-medium uppercase tracking-[0.3em] text-white/60">
                    Team workspace
                  </p>
                </div>
              </div>
            </div>

            <div className="max-w-lg">
              <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--color-orange-500)]/30 bg-[var(--color-orange-100)] px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-[var(--color-orange-700)]">
                — Built for the team
              </p>
              <h1 className="text-balance text-[44px] font-bold leading-[1] tracking-[-0.03em] text-white">
                Less paperwork.
                <br />
                <span className="text-[var(--color-orange-500)]">More game.</span>
              </h1>
            </div>

            <div className="mt-auto flex items-center gap-4 rounded-[12px] border border-[var(--color-orange-500)]/30 bg-[var(--color-orange-100)]/40 px-4 py-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[var(--color-orange-500)] text-sm font-bold uppercase text-[var(--color-navy-900)]">
                LC
              </span>
              <div>
                <p className="text-sm font-semibold text-white">Lycée Carnot U18</p>
                <p className="text-xs text-white/70">One team. One vision.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Right: sign-in form */}
        <section className="flex flex-col justify-center p-8 sm:p-12 lg:p-16">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-chip-bg)] px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-[var(--color-orange-700)]">
              Season 2025–26
            </div>
            <h2 className="mb-2 text-[36px] font-bold tracking-[-0.03em] text-[var(--color-ink)]">
              Sign in to your workspace
            </h2>
            <p className="mb-8 text-sm leading-6 text-[var(--color-muted)]">
              Access your roster, sessions, and season stats.
            </p>

            <LoginForm />

            <p className="mt-8 text-center text-xs text-[var(--color-muted)]">
              Don’t have an account? Contact your team coach to get access.
            </p>

            <div className="mt-8 rounded-[16px] border border-[var(--color-border)] bg-[var(--color-card-bg)] p-4">
              <p className="text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-[var(--color-muted)]">
                Demo access
              </p>
              <ul className="mt-2 space-y-1 text-xs text-[var(--color-muted)]">
                {DEMO_ACCOUNTS.map((account) => (
                  <li key={account.email} className="flex items-center justify-between gap-3">
                    <span className="text-[var(--color-muted)]/80">{account.role}</span>
                    <span className="font-mono text-[0.68rem] text-[var(--color-ink)]/80">
                      {account.email} · {account.password}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

      </div>
    </main>
  );
}
