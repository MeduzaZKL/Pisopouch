/** Calendar date in local time, formatted 'YYYY-MM-DD'. Avoids timezone bugs from Date math. */
export type DateKey = string;

/** 0 = Sunday ... 6 = Saturday (same as Date#getDay). */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type AllowanceFrequency = 'daily' | 'weekly' | 'monthly' | 'irregular';

export interface AllowanceSettings {
  frequency: AllowanceFrequency;
  /** Pesos received per period (per day, week or month, or per top-up if irregular). */
  amount: number;
  /** Days the student spends money at school. For a daily allowance, the days it arrives (empty = every day). */
  schoolDays: Weekday[];
  /**
   * Pesos reserved per period for fixed costs (fare, load, etc.).
   * Anything covered here should NOT also be logged as an expense,
   * or it will be counted twice.
   */
  fixedCosts: number;
  /** Weekly only: weekday the allowance arrives. Default 1 (Monday). */
  payWeekday?: Weekday;
  /** Monthly only: day of month the allowance arrives (1-31). Default 1. */
  payDay?: number;
  /** Irregular only: date the money arrived. */
  receivedOn?: DateKey;
  /** Irregular only: how many days the money must last. */
  coverDays?: number;
  /**
   * Weekly and monthly only: pesos of this allowance already spent before the app was set up.
   * Counts against the period that contained `startedOn`, and only that one.
   */
  startingSpent?: number;
  /** The day setup was finished. Pairs with `startingSpent`. */
  startedOn?: DateKey;
  /** Receipts already included in an irregular top-up's amount. */
  absorbedIncomeIds?: string[];
  /** Expenses already settled before an irregular top-up started. */
  preTopUpExpenseIds?: string[];
}

/** One logged expense. Fixed costs set aside during onboarding are never logged as expenses. */
export interface Expense {
  id: string;
  label: string;
  /** Whole or fractional pesos. */
  amount: number;
  /** Which quick preset created it, if any. */
  presetId?: string;
  /** Epoch milliseconds. */
  createdAt: number;
  /** Local calendar day it belongs to. */
  dateKey: DateKey;
  /** Spending category. Entries logged before categories existed have none and count as Other. */
  category?: ExpenseCategory;
}

export type ExpenseCategory = 'food' | 'transport' | 'load' | 'school' | 'other';

/** Money actually received (allowance, a top-up, a gift). Recorded by the person in the Wallet tab, never inferred. */
export interface AllowanceEntry {
  id: string;
  amount: number;
  note: string;
  /** Local calendar day the money arrived. */
  dateKey: DateKey;
  createdAt: number;
  /** Missing on older saves means already included in the configured allowance. */
  budgetEffect?: 'included' | 'extra';
}
