import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type FormFieldProps = {
  label?: ReactNode;
  error?: ReactNode;
  hint?: ReactNode;
  required?: boolean;
  className?: string;
  children: ReactNode;
};

export function FormField({
  label,
  error,
  hint,
  required,
  className,
  children,
}: FormFieldProps) {
  return (
    <div className={cn("space-y-2", className)}>
      {label ? (
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-muted)]">
          {label}{required ? " *" : null}
        </label>
      ) : null}
      {children}
      {error ? (
        <p className="mt-1 text-xs text-[var(--color-red-text)]">{error}</p>
      ) : null}
      {hint ? (
        <p className="mt-1 text-xs text-[var(--color-muted)]">{hint}</p>
      ) : null}
    </div>
  );
}

export type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label?: ReactNode;
  error?: ReactNode;
  hint?: ReactNode;
  required?: boolean;
};

export function FormInput({
  label,
  error,
  hint,
  required,
  className,
  ...props
}: InputProps) {
  return (
    <FormField label={label} error={error} hint={hint} required={required}>
      <input
        {...props}
        className={cn(
          "w-full rounded-[12px] border border-[var(--color-border)] bg-[var(--color-card-bg)] px-3.5 py-2.5 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)]/60 focus:border-[var(--color-orange-500)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--color-orange-100)]",
          className,
        )}
      />
    </FormField>
  );
}

export type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement> & {
  label?: ReactNode;
  error?: ReactNode;
  hint?: ReactNode;
  required?: boolean;
};

export function FormSelect({
  label,
  error,
  hint,
  required,
  className,
  ...props
}: SelectProps) {
  return (
    <FormField label={label} error={error} hint={hint} required={required}>
      <select
        {...props}
        className={cn(
          "w-full rounded-[12px] border border-[var(--color-border)] bg-[var(--color-card-bg)] px-3.5 py-2.5 text-sm text-[var(--color-ink)] focus:border-[var(--color-orange-500)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--color-orange-100)]",
          className,
        )}
      />
    </FormField>
  );
}

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: ReactNode;
  error?: ReactNode;
  hint?: ReactNode;
  required?: boolean;
};

export function FormTextarea({
  label,
  error,
  hint,
  required,
  className,
  ...props
}: TextareaProps) {
  return (
    <FormField label={label} error={error} hint={hint} required={required}>
      <textarea
        {...props}
        className={cn(
          "w-full rounded-[12px] border border-[var(--color-border)] bg-[var(--color-card-bg)] px-3.5 py-2.5 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)]/60 focus:border-[var(--color-orange-500)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--color-orange-100)]",
          className,
        )}
      />
    </FormField>
  );
}
