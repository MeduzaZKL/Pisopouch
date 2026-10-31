import type { AllowanceFrequency, Weekday } from '@/types';

/** The unit each allowance frequency is measured in. */
export const PERIOD_LABEL: Record<AllowanceFrequency, string> = {
  daily: 'day',
  weekly: 'week',
  monthly: 'month',
  irregular: 'top-up',
};

/** Monday-first, which matches how a school week is read. */
/** "Mon–Fri", "Mon, Wed, Fri" or "Every day" for a list of weekdays. */
export function dayNames(days: Weekday[]): string {
  const ordered = WEEK_ORDER.filter((d) => days.includes(d.day));
  if (ordered.length === 7 || ordered.length === 0) return 'Every day';
  const first = WEEK_ORDER.findIndex((d) => d.day === ordered[0].day);
  const consecutive = ordered.every((d, i) => WEEK_ORDER[first + i]?.day === d.day);
  if (consecutive && ordered.length >= 3) return `${ordered[0].short}–${ordered[ordered.length - 1].short}`;
  return ordered.map((d) => d.short).join(', ');
}

export const WEEK_ORDER: { day: Weekday; short: string; long: string }[] = [
  { day: 1, short: 'Mon', long: 'Monday' },
  { day: 2, short: 'Tue', long: 'Tuesday' },
  { day: 3, short: 'Wed', long: 'Wednesday' },
  { day: 4, short: 'Thu', long: 'Thursday' },
  { day: 5, short: 'Fri', long: 'Friday' },
  { day: 6, short: 'Sat', long: 'Saturday' },
  { day: 0, short: 'Sun', long: 'Sunday' },
];
