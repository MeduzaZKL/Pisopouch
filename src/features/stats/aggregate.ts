import { categoryOf, CATEGORIES } from '@/features/expenses/categories';
import type { AllowanceEntry, DateKey, Expense, ExpenseCategory } from '@/types';
import { addDays, daysInMonth, makeDateKey, parseDateKey, weekdayOf } from '@/utils/dates';

export type Granularity = 'week' | 'month';

export interface RangeOption {
  id: string;
  label: string;
  /** Spoken and written form, e.g. "previous 4 weeks" is built from it. */
  long: string;
  granularity: Granularity;
  count: number;
}

export const RANGES: RangeOption[] = [
  { id: '4w', label: '4 wks', long: '4 weeks', granularity: 'week', count: 4 },
  { id: '8w', label: '8 wks', long: '8 weeks', granularity: 'week', count: 8 },
  { id: '3m', label: '3 mos', long: '3 months', granularity: 'month', count: 3 },
  { id: '6m', label: '6 mos', long: '6 months', granularity: 'month', count: 6 },
];

export interface Bucket {
  start: DateKey;
  end: DateKey;
  /** Short axis label: "Oct 6" for a week, "Oct" for a month. */
  label: string;
  /** Spoken or written form: "Week of Oct 6" / "October 2026". */
  long: string;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const inRange = (key: DateKey, start: DateKey, end: DateKey): boolean => key >= start && key <= end;

/** Monday of the week containing `key`. */
function mondayOf(key: DateKey): DateKey {
  return addDays(key, -((weekdayOf(key) + 6) % 7));
}

/** The last `count` weeks (Monday to Sunday) or calendar months, oldest first, ending with the one that holds `today`. */
export function buildBuckets(range: RangeOption, today: DateKey): Bucket[] {
  const out: Bucket[] = [];
  if (range.granularity === 'week') {
    const thisMonday = mondayOf(today);
    for (let i = range.count - 1; i >= 0; i--) {
      const start = addDays(thisMonday, -7 * i);
      const { month, day } = parseDateKey(start);
      out.push({ start, end: addDays(start, 6), label: `${MONTHS[month - 1]} ${day}`, long: `Week of ${MONTHS[month - 1]} ${day}` });
    }
    return out;
  }
  const { year, month } = parseDateKey(today);
  for (let i = range.count - 1; i >= 0; i--) {
    const index = year * 12 + (month - 1) - i;
    const y = Math.floor(index / 12);
    const m = (index % 12) + 1;
    out.push({
      start: makeDateKey(y, m, 1),
      end: makeDateKey(y, m, daysInMonth(y, m)),
      label: MONTHS[m - 1],
      long: `${MONTHS_LONG[m - 1]} ${y}`,
    });
  }
  return out;
}

export const sumExpenses = (expenses: Expense[], start: DateKey, end: DateKey): number =>
  expenses.reduce((t, e) => (inRange(e.dateKey, start, end) ? t + e.amount : t), 0);

export const sumReceived = (entries: AllowanceEntry[], start: DateKey, end: DateKey): number =>
  entries.reduce((t, e) => (inRange(e.dateKey, start, end) ? t + e.amount : t), 0);

export interface CategoryTotal {
  id: ExpenseCategory;
  total: number;
  /** Spent in this category over the previous range of the same length; 0 when there was none. */
  previous: number;
  /** 0-1 share of all spending in the range. */
  share: number;
}

/** Spending per category in the range, biggest first. Categories with nothing spent are left out. */
export function categoryTotals(expenses: Expense[], start: DateKey, end: DateKey): CategoryTotal[] {
  const sums = new Map<ExpenseCategory, number>();
  let all = 0;
  for (const e of expenses) {
    if (!inRange(e.dateKey, start, end)) continue;
    const id = categoryOf(e);
    sums.set(id, (sums.get(id) ?? 0) + e.amount);
    all += e.amount;
  }
  const order = new Map(CATEGORIES.map((c, i) => [c.id, i]));
  return [...sums.entries()]
    .map(([id, total]) => ({ id, total, previous: 0, share: all > 0 ? total / all : 0 }))
    .sort((a, b) => b.total - a.total || (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
}

/** Change from `previous` to `current` as a whole percent, or null when there is nothing to compare with. */
export function percentChange(current: number, previous: number): number | null {
  if (previous <= 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}

export interface WeekDay {
  dateKey: DateKey;
  /** M, T, W ... */
  letter: string;
  total: number;
  isToday: boolean;
  future: boolean;
}

const LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

/** Monday to Sunday of the week that holds `today`. */
export function currentWeek(expenses: Expense[], today: DateKey): WeekDay[] {
  const monday = mondayOf(today);
  return Array.from({ length: 7 }, (_, i) => {
    const dateKey = addDays(monday, i);
    return {
      dateKey,
      letter: LETTERS[weekdayOf(dateKey)],
      total: sumExpenses(expenses, dateKey, dateKey),
      isToday: dateKey === today,
      future: dateKey > today,
    };
  });
}

export interface StatsModel {
  buckets: (Bucket & { total: number })[];
  start: DateKey;
  end: DateKey;
  spent: number;
  received: number;
  /** received - spent. Negative means more went out than was recorded as received. */
  balance: number;
  categories: CategoryTotal[];
  /** Expenses exist in the range. Charts and categories need this. */
  hasSpending: boolean;
  /** At least one allowance entry exists in the range. The overview needs this to compare. */
  hasReceived: boolean;
  /** Whole days with spending; a single data point is too little for a trend. */
  daysWithSpending: number;
  /** Total spent over the range just before this one (same length). */
  previousSpent: number;
  /** Whole-percent change in spending against the previous range; null if that had no spending. */
  change: number | null;
  /** The single heaviest day in the range. */
  biggestDay: { dateKey: DateKey; total: number } | null;
  week: WeekDay[];
}

export function buildStats(expenses: Expense[], entries: AllowanceEntry[], range: RangeOption, today: DateKey): StatsModel {
  const buckets = buildBuckets(range, today).map((b) => ({ ...b, total: sumExpenses(expenses, b.start, b.end) }));
  const start = buckets[0].start;
  const end = buckets[buckets.length - 1].end;
  const spent = buckets.reduce((t, b) => t + b.total, 0);
  const received = sumReceived(entries, start, end);
  const perDay = new Map<DateKey, number>();
  for (const e of expenses) if (inRange(e.dateKey, start, end)) perDay.set(e.dateKey, (perDay.get(e.dateKey) ?? 0) + e.amount);
  let biggestDay: StatsModel['biggestDay'] = null;
  for (const [dateKey, total] of perDay) if (!biggestDay || total > biggestDay.total) biggestDay = { dateKey, total };

  const prev = buildBuckets(range, addDays(start, -1));
  const prevStart = prev[0].start;
  const prevEnd = prev[prev.length - 1].end;
  const previousSpent = sumExpenses(expenses, prevStart, prevEnd);
  const prevByCategory = new Map(categoryTotals(expenses, prevStart, prevEnd).map((c) => [c.id, c.total]));
  const categories = categoryTotals(expenses, start, end).map((c) => ({ ...c, previous: prevByCategory.get(c.id) ?? 0 }));
  return {
    buckets,
    start,
    end,
    spent,
    received,
    balance: received - spent,
    categories,
    hasSpending: spent > 0,
    hasReceived: entries.some((e) => inRange(e.dateKey, start, end)),
    daysWithSpending: perDay.size,
    previousSpent,
    change: percentChange(spent, previousSpent),
    biggestDay,
    week: currentWeek(expenses, today),
  };
}
