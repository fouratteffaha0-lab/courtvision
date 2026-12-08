// All demo data is anchored to the 2025–26 season in the design spec.
// The workspace "today" is 31 October 2025 so upcoming sessions and fixtures
// render as intended regardless of the machine clock.
export const DEMO_NOW = new Date(Date.UTC(2025, 9, 31, 9, 41));

export function isDemoToday(date: Date): boolean {
  return (
    date.getUTCFullYear() === DEMO_NOW.getUTCFullYear() &&
    date.getUTCMonth() === DEMO_NOW.getUTCMonth() &&
    date.getUTCDate() === DEMO_NOW.getUTCDate()
  );
}

export function daysBetweenUTC(a: Date, b: Date): number {
  const ms = Date.UTC(a.getUTCFullYear(), a.getUTCMonth(), a.getUTCDate());
  const msB = Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate());
  return Math.round((msB - ms) / (1000 * 60 * 60 * 24));
}
