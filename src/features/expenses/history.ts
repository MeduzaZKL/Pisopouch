import type { DateKey, Expense } from '@/types';
import { addDays, weekdayOf } from '@/utils/dates';

/**
 * How heavy a day's spending was, relative to a typical daily limit.
 * 'none' = nothing logged, 1-3 = under half / under 85% / up to the limit, 'over' = past the limit.
 */
export type HeatLevel = 'none' | 1 | 2 | 3 | 'over';

export interface HeatCell {
  dateKey: DateKey;
  total: number;
  level: HeatLevel;
  /** After today: drawn as an empty slot, not as a day with nothing logged. */
  future: boolean;
}

export function levelFor(total: number, limit: number): HeatLevel {
  if (total <= 0) return 'none';
  if (limit <= 0) return 'over';
  const ratio = total / limit;
  if (ratio > 1) return 'over';
  if (ratio >= 0.85) return 3;
  if (ratio >= 0.5) return 2;
  return 1;
}

/** Monday of the week that contains `key`. */
function mondayOf(key: DateKey): DateKey {
  const back = (weekdayOf(key) + 6) % 7; // Mon=0 ... Sun=6
  return addDays(key, -back);
}

/**
 * A GitHub-style grid: `weeks` columns, each Monday to Sunday, the last column holding today.
 * Returns columns of 7 cells.
 */
export function buildHistory(
  expenses: Expense[],
  today: DateKey,
  weeks: number,
  typicalLimit: number,
): HeatCell[][] {
  const totals = new Map<DateKey, number>();
  for (const e of expenses) totals.set(e.dateKey, (totals.get(e.dateKey) ?? 0) + e.amount);

  const start = addDays(mondayOf(today), -(weeks - 1) * 7);
  const columns: HeatCell[][] = [];
  for (let w = 0; w < weeks; w++) {
    const column: HeatCell[] = [];
    for (let d = 0; d < 7; d++) {
      const dateKey = addDays(start, w * 7 + d);
      const total = totals.get(dateKey) ?? 0;
      const future = dateKey > today;
      column.push({ dateKey, total, level: future ? 'none' : levelFor(total, typicalLimit), future });
    }
    columns.push(column);
  }
  return columns;
}

/** Days with something logged in the last `days` days up to and including today. */
export function loggedDaysIn(columns: HeatCell[][], today: DateKey, days: number): { logged: number; of: number } {
  const from = addDays(today, -(days - 1));
  let logged = 0;
  let of = 0;
  for (const column of columns)
    for (const cell of column) {
      if (cell.dateKey < from || cell.dateKey > today) continue;
      of++;
      if (cell.total > 0) logged++;
    }
  return { logged, of };
}
