import type { AllowanceSettings, DateKey } from '../../types';
import { weekdayOf } from '../../utils/dates';
import { countSchoolDays, getPeriod } from './period';

export interface BudgetInput {
  settings: AllowanceSettings;
  today: DateKey;
  /** Total spent in the current period on days BEFORE today (excludes fixed costs). */
  spentBeforeToday: number;
}

export type BudgetStatus = 'active' | 'not_started' | 'expired' | 'not_configured';

export interface DailyBudget {
  status: BudgetStatus;
  /** Whole pesos the student can spend today. Always >= 0. */
  limit: number;
  /** False on weekends or other non-school days: the limit is 0 and spending draws from later days. */
  isSchoolDay: boolean;
  /** School days left in the period, counting today. */
  remainingSchoolDays: number;
  /** Total available to spend this period after fixed costs. */
  pool: number;
  /** Pool left before today's spending. Never negative. */
  poolRemaining: number;
  periodStart: string | null;
  periodEnd: string | null;
}

const EMPTY: DailyBudget = {
  status: 'not_configured',
  limit: 0,
  isSchoolDay: false,
  remainingSchoolDays: 0,
  pool: 0,
  poolRemaining: 0,
  periodStart: null,
  periodEnd: null,
};

/** Rounds down to a whole peso so the app never promises more than the student has. */
const floorPeso = (n: number): number => Math.floor(n + 1e-9);

/**
 * Turns an allowance of any frequency into today's spending limit.
 *
 * Rollover is built in: whatever was spent before today is subtracted from the pool, and the
 * remainder is split across the school days left. Underspend today and tomorrow's limit rises;
 * overspend and it shrinks.
 */
export function calcDailyBudget({ settings, today, spentBeforeToday }: BudgetInput): DailyBudget {
  const isDaily = settings.frequency === 'daily';

  if (settings.amount <= 0) return EMPTY;
  if (!isDaily && settings.schoolDays.length === 0) return EMPTY;

  const period = getPeriod(settings, today);
  if (!period) return EMPTY;

  const pool = Math.max(0, settings.amount - Math.max(0, settings.fixedCosts));
  const base = {
    pool,
    periodStart: period.start,
    periodEnd: period.end,
  };

  if (today < period.start) {
    return { ...base, status: 'not_started', limit: 0, isSchoolDay: false, remainingSchoolDays: 0, poolRemaining: pool };
  }
  if (today > period.end) {
    return { ...base, status: 'expired', limit: 0, isSchoolDay: false, remainingSchoolDays: 0, poolRemaining: 0 };
  }

  const poolRemaining = Math.max(0, pool - Math.max(0, spentBeforeToday));

  // A daily allowance only covers today. An empty list (older saves) means it arrives every day;
  // otherwise it arrives only on the chosen days, and the other days get nothing.
  const isSchoolDay = settings.schoolDays.includes(weekdayOf(today)) || (isDaily && settings.schoolDays.length === 0);
  const remainingSchoolDays = isDaily ? (isSchoolDay ? 1 : 0) : countSchoolDays(today, period.end, settings.schoolDays);

  const limit = isSchoolDay && remainingSchoolDays > 0 ? floorPeso(poolRemaining / remainingSchoolDays) : 0;

  return { ...base, status: 'active', limit, isSchoolDay, remainingSchoolDays, poolRemaining };
}
