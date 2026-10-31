import type { DateKey, Weekday } from '../types';

const DAY_MS = 86_400_000;

const pad = (n: number): string => String(n).padStart(2, '0');

export function makeDateKey(year: number, month: number, day: number): DateKey {
  return `${year}-${pad(month)}-${pad(day)}`;
}

/** Converts a Date to a DateKey using the device's local calendar day. */
export function toDateKey(date: Date): DateKey {
  return makeDateKey(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

export function parseDateKey(key: DateKey): { year: number; month: number; day: number } {
  const [year, month, day] = key.split('-').map(Number);
  return { year, month, day };
}

// All arithmetic runs on UTC midnights, so device timezone and DST never shift a day.
function toUtcMs(key: DateKey): number {
  const { year, month, day } = parseDateKey(key);
  return Date.UTC(year, month - 1, day);
}

export function addDays(key: DateKey, days: number): DateKey {
  const d = new Date(toUtcMs(key) + days * DAY_MS);
  return makeDateKey(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
}

export function weekdayOf(key: DateKey): Weekday {
  return new Date(toUtcMs(key)).getUTCDay() as Weekday;
}

/** month is 1-12. */
export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}
