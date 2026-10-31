import type { AllowanceSettings, DateKey } from '../../types';
import { addDays } from '../../utils/dates';
import { countSchoolDays, getPeriod } from './period';
import { effectiveStartingSpent } from './startingSpent';

type EstimateInput = Pick<AllowanceSettings, 'frequency' | 'schoolDays' | 'coverDays'>;

/**
 * Rough number of school days one allowance has to cover. Used during onboarding, before there is
 * a real period to count. A month is estimated as 52/12 weeks.
 */
export function estimateSchoolDaysPerPeriod(input: EstimateInput, today: DateKey): number {
  switch (input.frequency) {
    case 'daily':
      return 1;
    case 'weekly':
      return input.schoolDays.length;
    case 'monthly':
      return Math.round((input.schoolDays.length * 52) / 12);
    case 'irregular': {
      const days = Math.max(1, Math.trunc(input.coverDays ?? 1));
      const schoolDays = countSchoolDays(today, addDays(today, days - 1), input.schoolDays);
      // If the window has no school days at all, spread the money over the calendar days instead.
      return schoolDays > 0 ? schoolDays : days;
    }
  }
}

/**
 * The "typical day" number shown at the end of onboarding: pool divided by school days, rounded down.
 * If part of this period's money is already gone (setup mid-period), it is the money that is left
 * divided by the school days that are left, which is what the dashboard will show.
 */
export function estimateTypicalDailyLimit(settings: AllowanceSettings, today: DateKey): number {
  const pool = Math.max(0, settings.amount - Math.max(0, settings.fixedCosts));
  const spent = effectiveStartingSpent(settings, today);
  if (spent > 0) {
    const period = getPeriod(settings, today);
    const left = period ? countSchoolDays(today, period.end, settings.schoolDays) : 0;
    if (left > 0) return Math.floor(Math.max(0, pool - spent) / left + 1e-9);
  }
  const days = estimateSchoolDaysPerPeriod(settings, today);
  return days > 0 ? Math.floor(pool / days + 1e-9) : 0;
}
