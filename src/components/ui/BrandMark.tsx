import { cn } from "@/lib/utils/cn";

type BrandMarkProps = {
  className?: string;
};

export function BrandMark({ className }: BrandMarkProps) {
  return (
    <svg
      aria-hidden="true"
      className={cn("h-11 w-11", className)}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="40" height="40" rx="12" fill="currentColor" />
      <rect x="9" y="9" width="22" height="22" rx="5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M20 9V31" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="20" cy="20" r="5" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}
