import type { AllowanceSettings, DateKey, Weekday } from '../../types';
import { addDays, daysInMonth, makeDateKey, parseDateKey, weekdayOf } from '../../utils/dates';

/** Inclusive date range the current allowance has to last. */
export interface Period {
  start: DateKey;
  end: DateKey;
}

/** Payday in a given month, clamped to the month's length (payday 31 in Feb -> Feb 28). */
function paydayIn(year: number, month: number, payDay: number): DateKey {
  // Normalise month overflow (month 0 -> December of previous year, 13 -> January next year).
  const y = year + Math.floor((month - 1) / 12);
  const m = ((((month - 1) % 12) + 12) % 12) + 1;
  return makeDateKey(y, m, Math.min(payDay, daysInMonth(y, m)));
}

const clampInt = (n: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, Math.trunc(n)));

/**
 * Returns the allowance period that contains `today`.
 * Returns null when the settings are incomplete (irregular without a date or length).
 */
export function getPeriod(settings: AllowanceSettings, today: DateKey): Period | null {
  switch (settings.frequency) {
    case 'daily':
      return { start: today, end: today };

    case 'weekly': {
      const anchor: Weekday = settings.payWeekday ?? 1;
      const daysSincePay = (weekdayOf(today) - anchor + 7) % 7;
      const start = addDays(today, -daysSincePay);
      return { start, end: addDays(start, 6) };
    }

    case 'monthly': {
      const payDay = clampInt(settings.payDay ?? 1, 1, 31);
      const { year, month } = parseDateKey(today);
      const thisMonthPay = paydayIn(year, month, payDay);
      const paidThisMonth = today >= thisMonthPay;
      const start = paidThisMonth ? thisMonthPay : paydayIn(year, month - 1, payDay);
      const nextStart = paidThisMonth ? paydayIn(year, month + 1, payDay) : thisMonthPay;
      return { start, end: addDays(nextStart, -1) };
    }

    case 'irregular': {
      const { receivedOn, coverDays } = settings;
      if (!receivedOn || !coverDays || coverDays < 1) return null;
      return { start: receivedOn, end: addDays(receivedOn, Math.trunc(coverDays) - 1) };
    }
  }
}

/** Counts school days from `from` to `to`, both inclusive. */
export function countSchoolDays(from: DateKey, to: DateKey, schoolDays: Weekday[]): number {
  let count = 0;
  for (let day = from; day <= to; day = addDays(day, 1)) {
    if (schoolDays.includes(weekdayOf(day))) count += 1;
  }
  return count;
}
