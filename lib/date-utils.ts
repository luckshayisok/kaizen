// Days are plain "YYYY-MM-DD" strings. Postgres DATE columns come back as
// midnight UTC, so all arithmetic is done in UTC and never in the server's zone.

// The server runs in UTC, so "today" has to be worked out in the user's zone.
export const APP_TIME_ZONE = "Asia/Kolkata";

const DAY_MS = 86_400_000;

export function todayISO(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: APP_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)!.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function toDbDate(day: string): Date {
  return new Date(`${day}T00:00:00.000Z`);
}

export function fromDbDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(day: string, count: number): string {
  return fromDbDate(new Date(toDbDate(day).getTime() + count * DAY_MS));
}

// 0 = Sunday ... 6 = Saturday
export function weekday(day: string): number {
  return toDbDate(day).getUTCDay();
}

// Every day from start to end, both included.
export function daysBetween(start: string, end: string): string[] {
  const days: string[] = [];
  for (let day = start; day <= end; day = addDays(day, 1)) days.push(day);
  return days;
}

export function isDay(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = toDbDate(value);
  return !Number.isNaN(date.getTime()) && fromDbDate(date) === value;
}

// "Fri, 8 Jan"
export function formatDay(day: string): string {
  return toDbDate(day).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}
