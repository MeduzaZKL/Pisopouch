import type { DateKey, Expense, Weekday } from '@/types';
import { computeStreaks } from '@/features/streak/streak';

export interface ProfileStats {
  /** Consecutive days with something logged, counting back from today. */
  streak: number;
  /** Days with at least one expense logged, ever. */
  totalDays: number;
  /** Every expense logged. */
  transactions: number;
}

/**
 * - A day counts when at least one expense was logged on it.
 * - Today does not break the streak until the day is over, so a streak is safe until midnight.
 * - Days that are not school days are skipped when empty (a quiet weekend keeps the streak),
 *   but still count if something was logged on them.
 */
export function computeStats(expenses: Expense[], today: DateKey, schoolDays?: Weekday[], zeroSpendDays: DateKey[] = []): ProfileStats {
  const { current, loggedDays } = computeStreaks([...expenses, ...zeroSpendDays.map((dateKey) => ({ dateKey }))], today, schoolDays ?? []);
  return { streak: current, totalDays: loggedDays, transactions: expenses.length };
}
