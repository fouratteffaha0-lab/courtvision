"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Icon } from "@/components/ui/Icon";
import { loginAction, type LoginState } from "./actions";

const initialState: LoginState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex w-full items-center justify-center rounded-[12px] bg-[var(--color-orange-500)] px-4 py-3 text-sm font-semibold text-[var(--color-navy-900)] transition hover:bg-[var(--color-orange-700)] disabled:cursor-not-allowed disabled:opacity-60"
    >
      <Icon name="arrow-right" className="h-4 w-4 ml-1" />
      {pending ? "Signing in…" : "Sign in →"}
    </button>
  );
}

export function LoginForm() {
  const [state, formAction] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="space-y-5">
      {state.error ? (
        <div className="rounded-[12px] border border-[var(--color-red-bg)] bg-[var(--color-red-bg)]/50 p-4">
          <p className="text-sm text-[var(--color-red-text)]">
            {state.error}
          </p>
        </div>
      ) : null}

      <div className="space-y-2">
        <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-muted)]">
          Email address
        </label>
        <div className="relative">
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@school.fr"
            className={`w-full rounded-[12px] border bg-[var(--color-card-bg)] px-4 py-3 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)]/60 focus:outline-none ${
              state.error
                ? "border-[var(--color-red-text)]/50 focus:border-[var(--color-red-text)] focus:ring-2 focus:ring-[var(--color-red-bg)]"
                : "border-[var(--color-border)] focus:border-[var(--color-orange-500)]/50 focus:ring-2 focus:ring-[var(--color-orange-100)]"
            }`}
          />
          <Icon
            name="user"
            className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-muted)]"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="password" className="block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-muted)]">
          Password
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            placeholder="Enter your password"
            className={`w-full rounded-[12px] border bg-[var(--color-card-bg)] px-4 py-3 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)]/60 focus:outline-none ${
              state.error
                ? "border-[var(--color-red-text)]/50 focus:border-[var(--color-red-text)] focus:ring-2 focus:ring-[var(--color-red-bg)]"
                : "border-[var(--color-border)] focus:border-[var(--color-orange-500)]/50 focus:ring-2 focus:ring-[var(--color-orange-100)]"
            }`}
          />
          <Icon
            name="shield"
            className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-muted)]"
          />
        </div>
      </div>

      <div className="flex items-center justify-between text-xs">
        <label className="flex items-center gap-2 text-[var(--color-muted)]">
          <input
            type="checkbox"
            name="remember"
            className="h-4 w-4 rounded border-[var(--color-border)] bg-[var(--color-card-bg)] text-[var(--color-orange-500)] focus:ring-[var(--color-orange-500)]/30"
          />
          Remember me
        </label>
        <span className="text-[var(--color-muted)]/80">Forgot password?</span>
      </div>

      <SubmitButton />
    </form>
  );
}
