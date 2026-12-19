export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

/** Calendar starts on Monday. */
export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export const dayKey = (month: number, day: number) => `${month}-${day}`;

export interface Today {
  year: number;
  month: number;
  day: number;
}

export function todayOf(now: Date = new Date()): Today {
  return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
}

/** Days from `from` until the next occurrence of month/day. 0 means today. */
export function daysUntil(month: number, day: number, from: Today): number {
  const start = Date.UTC(from.year, from.month - 1, from.day);
  let target = Date.UTC(from.year, month - 1, day);
  if (target < start) target = Date.UTC(from.year + 1, month - 1, day);
  return Math.round((target - start) / 86_400_000);
}

/** Weekday index with Monday = 0. */
export function weekdayIndex(year: number, month: number, day = 1): number {
  const jsDay = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return (jsDay + 6) % 7;
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export interface MonthCell {
  day: number | null;
  weekday: number;
}

/** A padded month grid of Monday-first weeks. */
export function monthCells(year: number, month: number): MonthCell[] {
  const lead = weekdayIndex(year, month, 1);
  const total = daysInMonth(year, month);
  const cells: MonthCell[] = [];
  for (let i = 0; i < lead; i += 1) cells.push({ day: null, weekday: i });
  for (let day = 1; day <= total; day += 1) {
    cells.push({ day, weekday: weekdayIndex(year, month, day) });
  }
  while (cells.length % 7 !== 0) cells.push({ day: null, weekday: cells.length % 7 });
  return cells;
}

const formatter = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long" });

export function formatDayMonth(month: number, day: number): string {
  return formatter.format(new Date(Date.UTC(2000, month - 1, day)));
}

export function relativeDays(days: number): string {
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  return `in ${days} days`;
}

const longFormatter = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function formatFullDate(today: Today): string {
  return longFormatter.format(new Date(Date.UTC(today.year, today.month - 1, today.day)));
}
