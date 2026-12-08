"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils/cn";
import { Icon } from "./Icon";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
  closeOnOverlayClick?: boolean;
};

export function Modal({
  open,
  onClose,
  title,
  children,
  className,
  closeOnOverlayClick = true,
}: ModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (open) setMounted(true);
    return () => setMounted(false);
  }, [open]);

  if (!open && !mounted) return null;

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 flex items-center justify-center",
        open ? "" : "hidden",
      )}
    >
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
        onClick={closeOnOverlayClick ? onClose : undefined}
      />
      <div
        className={cn(
          "relative w-full max-w-lg rounded-[16px] border border-[var(--color-border)] bg-[var(--color-card-bg)] shadow-lg shadow-black/20 p-6 animate-in zoom-in duration-200",
          className,
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {title ? (
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-[var(--color-ink)]">{title}</h2>
          </div>
        ) : null}
        <div className="max-h-[70vh] overflow-y-auto">{children}</div>
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 rounded-[8px] p-1.5 text-[var(--color-muted)] hover:text-[var(--color-ink)]"
          aria-label="Close"
        >
          <Icon name="chevron-left" className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
