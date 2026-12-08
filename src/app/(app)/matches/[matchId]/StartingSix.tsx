import { cn } from "@/lib/utils/cn";

export type StarterSlot = {
  position: number;
  jerseyNumber: number | null;
  firstName: string;
  lastName: string;
  positionCode: string;
};

const FRONT = [4, 3, 2];
const BACK = [5, 6, 1];

function Slot({ slot }: { slot: StarterSlot | undefined }) {
  if (!slot) {
    return (
      <div className="flex min-h-[4.25rem] items-center justify-center rounded-[12px] border border-dashed border-[var(--color-border)]/50 text-[0.6rem] uppercase tracking-[0.12em] text-[var(--color-muted)]/50">
        Open
      </div>
    );
  }
  return (
    <div className="flex min-h-[4.25rem] flex-col items-center justify-center gap-1 rounded-[12px] border border-[var(--color-navy-900)]/20 bg-[var(--color-chip-bg)] px-2 py-2 text-center">
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--color-navy-900)] text-[0.65rem] font-bold text-white">
        {slot.jerseyNumber ?? "—"}
      </span>
      <span className="max-w-full truncate text-[0.72rem] font-medium text-[var(--color-ink)]">
        {slot.firstName}
      </span>
      <span className="text-[0.5rem] font-semibold uppercase tracking-[0.12em] text-[var(--color-muted)]">
        Position {slot.position}
      </span>
    </div>
  );
}

export function StartingSix({
  slots,
  liberoNote,
  className,
}: {
  slots: StarterSlot[];
  liberoNote?: string | null;
  className?: string;
}) {
  const byPosition = new Map(slots.map((slot) => [slot.position, slot]));

  return (
    <section
      className={cn(
        "rounded-[20px] border border-[var(--color-border)] bg-[var(--color-card-bg)] p-5 shadow-sm",
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-[var(--color-ink)]">Starting six</h2>
        <span className="text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-[var(--color-muted)]">
          Rotation 1
        </span>
      </div>

      <div className="relative mt-4 overflow-hidden rounded-[12px] border border-[var(--color-border)]/30 bg-[var(--color-slate-bg)]/40 p-3">
        <div className="pointer-events-none absolute inset-0 court-lines opacity-60" />
        <div className="relative">
          <div className="mb-2 flex items-center gap-2">
            <span className="h-px flex-1 bg-[var(--color-navy-900)]/40" />
            <span className="text-[0.5rem] font-semibold uppercase tracking-[0.22em] text-[var(--color-navy-900)]/80">
              Net
            </span>
            <span className="h-px flex-1 bg-[var(--color-navy-900)]/40" />
          </div>

          <div className="space-y-2">
            <div className="grid grid-cols-3 gap-2">
              {FRONT.map((position) => (
                <Slot key={position} slot={byPosition.get(position)} />
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {BACK.map((position) => (
                <Slot key={position} slot={byPosition.get(position)} />
              ))}
            </div>
          </div>
        </div>
      </div>

      <p className="mt-3 text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-[var(--color-muted)]">
        Rotation 1 · Opening lineup
      </p>
      {liberoNote ? (
        <p className="mt-2 rounded-[8px] border border-[var(--color-orange-500)]/30 bg-[var(--color-orange-100)] px-2.5 py-1.5 text-[0.68rem] text-[var(--color-orange-700)]">
          {liberoNote}
        </p>
      ) : null}
    </section>
  );
}
