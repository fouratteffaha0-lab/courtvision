"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils/cn";
import { Icon } from "./Icon";

type ToastType = "success" | "error" | "info" | "warn";

const toneColors: Record<ToastType, string> = {
  success: "bg-[var(--color-green-bg)] text-[var(--color-green-text)] border-[var(--color-green-bg)]",
  error: "bg-[var(--color-red-bg)] text-[var(--color-red-text)] border-[var(--color-red-bg)]",
  info: "bg-[var(--color-slate-bg)] text-[var(--color-slate-text)] border-[var(--color-slate-bg)]",
  warn: "bg-[var(--color-amber-bg)] text-[var(--color-amber-text)] border-[var(--color-amber-bg)]",
};

const toneIcons: Record<ToastType, "check" | "alert" | "info"> = {
  success: "check",
  error: "alert",
  info: "info",
  warn: "alert",
};

type ToastItem = {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
  duration?: number;
};

const toastStore = new Map<string, ToastItem>();
const listeners = new Set<(toasts: ToastItem[]) => void>();

function emit() {
  listeners.forEach((fn) => fn([...toastStore.values()]));
}

function dismiss(id: string) {
  toastStore.delete(id);
  emit();
}

function show(t: Omit<ToastItem, "id">) {
  const id = Math.random().toString(36).slice(2);
  toastStore.set(id, { id, duration: 4000, ...t });
  emit();
  const duration = t.duration ?? 4000;
  if (duration > 0) {
    setTimeout(() => dismiss(id), duration);
  }
  return id;
}

export function useToast() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    const fn = (next: ToastItem[]) => setToasts(next);
    listeners.add(fn);
    fn([...toastStore.values()]);
    return () => {
      listeners.delete(fn);
    };
  }, []);

  return { toasts, toast: show, dismiss };
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

export function Toast({ toast }: { toast: ToastItem }) {
  const tone = toneColors[toast.type];
  const iconName = toneIcons[toast.type];
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-[12px] border p-4 shadow-sm shadow-black/10 animate-in fade-in slide-in-from-right-2 duration-200",
        tone,
      )}
    >
      <Icon name={iconName} className="h-4 w-4 shrink-0 mt-0.5" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{toast.title}</p>
        {toast.description ? (
          <p className="mt-0.5 text-xs opacity-90">{toast.description}</p>
        ) : null}
      </div>
      <button
        type="button"
        className="rounded-md p-1.5 text-[var(--color-muted)] hover:text-[var(--color-ink)]"
        onClick={() => dismiss(toast.id)}
        aria-label="Dismiss"
      >
        <Icon name="chevron-left" className="h-3 w-3" />
      </button>
    </div>
  );
}

export function ToastContainer() {
  const { toasts } = useToast();
  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto w-full max-w-xs">
          <Toast toast={t} />
        </div>
      ))}
    </div>
  );
}
