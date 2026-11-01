import { getDashboardBudget } from '@/features/expenses/dashboard';
import type { AllowanceEntry, AllowanceSettings, DateKey, Expense } from '@/types';
import { addDays, weekdayOf } from '@/utils/dates';

export type WalletState = 'active' | 'not_started' | 'expired' | 'none';

export interface WalletSummary {
  state: WalletState;
  /** Pesos still available to spend this period, after today's spending. Never negative. */
  remaining: number;
  /** Everything available this period after fixed costs. */
  pool: number;
  /** pool - remaining, so the bar can show how much is used. */
  used: number;
  /** Today's spending went past what was left. */
  overspent: boolean;
  periodStart: DateKey | null;
  periodEnd: DateKey | null;
  /** When the next allowance arrives. Null for irregular allowances, which arrive when they arrive. */
  nextExpected: DateKey | null;
}

/** What the Wallet shows as "remaining allowance", worked out from the same budget the Home screen uses. */
export function getWalletSummary(settings: AllowanceSettings | null, expenses: Expense[], today: DateKey, entries: AllowanceEntry[] = []): WalletSummary {
  if (!settings) {
    return { state: 'none', remaining: 0, pool: 0, used: 0, overspent: false, periodStart: null, periodEnd: null, nextExpected: null };
  }
  const { budget, spentToday } = getDashboardBudget(settings, expenses, today, entries);
  const state: WalletState = budget.status === 'active' ? 'active' : budget.status === 'not_configured' ? 'none' : budget.status;
  const dailyDayOff = settings.frequency === 'daily' && !budget.isSchoolDay;
  const pool = dailyDayOff ? 0 : budget.pool;
  const left = budget.poolRemaining - spentToday;
  const remaining = state === 'active' && !dailyDayOff ? Math.max(0, left) : 0;
  let nextExpected =
    settings.frequency === 'irregular' || !budget.periodEnd ? null : addDays(budget.periodEnd, 1);
  if (nextExpected && settings.frequency === 'daily' && settings.schoolDays.length > 0) {
    for (let offset = 0; offset < 7 && !settings.schoolDays.includes(weekdayOf(nextExpected)); offset++) {
      nextExpected = addDays(nextExpected, 1);
    }
  }
  return {
    state,
    remaining,
    pool,
    used: state === 'active' ? Math.max(0, pool - remaining) : 0,
    overspent: state === 'active' && !dailyDayOff && left < 0,
    periodStart: budget.periodStart,
    periodEnd: budget.periodEnd,
    nextExpected,
  };
}
