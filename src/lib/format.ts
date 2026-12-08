const LOCALE = "en-GB";

function fmt(date: Date, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(LOCALE, { timeZone: "UTC", ...options }).format(date);
}

export function formatDateShort(date: Date): string {
  return fmt(date, { day: "2-digit", month: "short", year: "numeric" });
}

export function formatDayMonth(date: Date): string {
  return fmt(date, { day: "2-digit", month: "short" });
}

export function formatWeekday(date: Date): string {
  return fmt(date, { weekday: "short" });
}

export function formatWeekdayLong(date: Date): string {
  return fmt(date, { weekday: "long" });
}

export function formatFullDate(date: Date): string {
  return fmt(date, { weekday: "short", day: "2-digit", month: "short", year: "numeric" });
}

export function formatLongDate(date: Date): string {
  return fmt(date, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

export function formatTime(date: Date): string {
  return fmt(date, { hour: "2-digit", minute: "2-digit", hour12: false });
}

export function formatMonthYear(date: Date): string {
  return fmt(date, { month: "long", year: "numeric" });
}

export function formatMonthShort(date: Date): string {
  return fmt(date, { month: "short" }).toUpperCase();
}

export function formatDayNumber(date: Date): string {
  return fmt(date, { day: "numeric" });
}

export function dayOfWeekUTC(date: Date): number {
  return date.getUTCDay();
}

export function startOfMonthUTC(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
}

export function addMonthsUTC(date: Date, months: number): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1));
}

export function sameDayUTC(a: Date, b: Date): boolean {
  return (
    a.getUTCFullYear() === b.getUTCFullYear() &&
    a.getUTCMonth() === b.getUTCMonth() &&
    a.getUTCDate() === b.getUTCDate()
  );
}

export function initials(first: string, last: string): string {
  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
}

export function percent(value: number): string {
  return `${Math.round(value)}%`;
}

export function oneDecimal(value: number): string {
  return value.toFixed(1);
}

export function signedPoints(value: number): string {
  return `${value > 0 ? "+" : ""}${value} pp`;
}
