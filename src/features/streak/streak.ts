import type { DateKey, Expense, Weekday } from '@/types';
import { addDays, daysInMonth, makeDateKey, weekdayOf } from '@/utils/dates';

/** An empty list means every day counts (a daily allowance has no days off). */
export const isSchoolDay = (key: DateKey, schoolDays: Weekday[]): boolean =>
  schoolDays.length === 0 || schoolDays.includes(weekdayOf(key));

export interface StreakSummary {
  /** Consecutive school days checked in, counting back from today. */
  current: number;
  /** The longest run so far. Never smaller than `current`. */
  best: number;
  /** Days with at least one expense, ever (weekends included). */
  loggedDays: number;
  todayLogged: boolean;
  /** First day anything was logged; days before it are never "missed". */
  firstLogged: DateKey | null;
}

/**
 * The streak rewards checking in, not spending less: only whether something was logged matters, never how much.
 * - A school day counts when at least one expense was logged on it.
 * - Days off are neutral: they never break a streak, and logging on one still counts as a logged day.
 * - Today never breaks the streak; it is still open until midnight.
 */
export function computeStreaks(expenses: Pick<Expense, 'dateKey'>[], today: DateKey, schoolDays: Weekday[] = []): StreakSummary {
  const logged = new Set<DateKey>(expenses.map((e) => e.dateKey));
  let first: DateKey | null = null;
  for (const k of logged) if (!first || k < first) first = k;
  if (!first) return { current: 0, best: 0, loggedDays: 0, todayLogged: false, firstLogged: null };

  let current = 0;
  for (let day = today; day >= first; day = addDays(day, -1)) {
    if (logged.has(day)) current++;
    else if (day === today || !isSchoolDay(day, schoolDays)) continue;
    else break;
  }

  let best = 0;
  let run = 0;
  for (let day = first; day <= today; day = addDays(day, 1)) {
    if (logged.has(day)) {
      run++;
      best = Math.max(best, run);
    } else if (day !== today && isSchoolDay(day, schoolDays)) {
      run = 0;
    }
  }

  return { current, best, loggedDays: logged.size, todayLogged: logged.has(today), firstLogged: first };
}

export const MILESTONES = [
  { days: 3, title: 'Warm-up' },
  { days: 7, title: 'One week' },
  { days: 14, title: 'Two weeks' },
  { days: 30, title: 'One month' },
  { days: 60, title: 'Two months' },
  { days: 100, title: 'Century' },
] as const;

export interface MilestoneState {
  days: number;
  title: string;
  earned: boolean;
}

/** Badges are earned by the best streak, so a fresh start never takes one away. */
export function milestoneStates(best: number): MilestoneState[] {
  return MILESTONES.map((m) => ({ ...m, earned: best >= m.days }));
}

export function nextMilestone(best: number): (typeof MILESTONES)[number] | null {
  return MILESTONES.find((m) => m.days > best) ?? null;
}

/** One kind sentence under the streak. It never mentions failing, and never about how much was spent. */
export function streakMessage(s: StreakSummary): string {
  if (s.firstLogged === null) return 'Log an expense or check in with no spending to start.';
  if (s.current > 0 && s.todayLogged) return 'You checked in today. Nice work.';
  if (s.current > 0) return 'Check in today to keep it going.';
  if (s.best > 0) return `A fresh start is waiting. Your best so far is ${s.best} ${s.best === 1 ? 'day' : 'days'}.`;
  return 'A new day, a new check-in.';
}

export type DayState = 'logged' | 'open' | 'off' | 'future' | 'before';

export interface CalendarDay {
  dateKey: DateKey;
  day: number;
  state: DayState;
  isToday: boolean;
}

/** Looks only at whether a day was checked in. A school day without a log is just "open", never "missed". */
export function dayState(key: DateKey, today: DateKey, logged: Set<DateKey>, firstLogged: DateKey | null, schoolDays: Weekday[]): DayState {
  if (logged.has(key)) return 'logged';
  if (key > today) return 'future';
  if (!firstLogged || key < firstLogged) return 'before';
  return isSchoolDay(key, schoolDays) ? 'open' : 'off';
}

/** Weeks of a month, Monday first, with null padding. */
export function monthWeeks(year: number, month: number, today: DateKey, expenses: Pick<Expense, 'dateKey'>[], schoolDays: Weekday[]): (CalendarDay | null)[][] {
  const logged = new Set<DateKey>(expenses.map((e) => e.dateKey));
  let first: DateKey | null = null;
  for (const k of logged) if (!first || k < first) first = k;

  const cells: (CalendarDay | null)[] = [];
  const lead = (weekdayOf(makeDateKey(year, month, 1)) + 6) % 7;
  for (let i = 0; i < lead; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth(year, month); d++) {
    const dateKey = makeDateKey(year, month, d);
    cells.push({ dateKey, day: d, state: dayState(dateKey, today, logged, first, schoolDays), isToday: dateKey === today });
  }
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (CalendarDay | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/** Monday to Sunday of the week holding `today`. */
export function weekDays(today: DateKey, expenses: Pick<Expense, 'dateKey'>[], schoolDays: Weekday[]): (CalendarDay & { letter: string })[] {
  const logged = new Set<DateKey>(expenses.map((e) => e.dateKey));
  let first: DateKey | null = null;
  for (const k of logged) if (!first || k < first) first = k;
  const monday = addDays(today, -((weekdayOf(today) + 6) % 7));
  return ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((letter, i) => {
    const dateKey = addDays(monday, i);
    return { letter, dateKey, day: Number(dateKey.slice(8)), state: dayState(dateKey, today, logged, first, schoolDays), isToday: dateKey === today };
  });
}
