import {
  calcDailyBudget,
  effectiveStartingSpent,
  getSafeToSpend,
  type BudgetLevel,
  type DailyBudget,
  type SafeToSpend,
} from '@/features/budget';
import type { AllowanceEntry, AllowanceSettings, DateKey, Expense } from '@/types';
import { formatPeso } from '@/utils/currency';

export interface DashboardBudget {
  budget: DailyBudget;
  spentToday: number;
  safe: SafeToSpend;
  frequency?: AllowanceSettings['frequency'];
}

const total = (expenses: Expense[]): number => expenses.reduce((sum, e) => sum + e.amount, 0);

/**
 * Today's budget with real spending applied.
 * Expenses from earlier days of the current period reduce what is left for today (rollover);
 * anything from before the period began is ignored.
 */
export function getDashboardBudget(
  settings: AllowanceSettings,
  expenses: Expense[],
  today: DateKey,
  entries: AllowanceEntry[] = [],
): DashboardBudget {
  const original = calcDailyBudget({ settings, today, spentBeforeToday: 0 });
  const periodStart = original.periodStart ?? today;
  const extra = entries.reduce((sum, entry) => entry.budgetEffect === 'extra'
    && !settings.absorbedIncomeIds?.includes(entry.id)
    && entry.dateKey >= periodStart && entry.dateKey <= today
    && original.periodEnd !== null && entry.dateKey <= original.periodEnd
    ? sum + entry.amount : sum, 0);
  const effective = { ...settings, amount: settings.amount + extra };
  const budgetExpenses = expenses.filter((e) => !settings.preTopUpExpenseIds?.includes(e.id));
  const spentBeforeToday =
    total(budgetExpenses.filter((e) => e.dateKey >= periodStart && e.dateKey < today)) +
    effectiveStartingSpent(settings, today);
  const budget = calcDailyBudget({ settings: effective, today, spentBeforeToday });
  const spentToday = total(budgetExpenses.filter((e) => e.dateKey === today));

  return { budget, spentToday, safe: getSafeToSpend(budget.limit, spentToday), frequency: settings.frequency };
}

export type HeroTone = BudgetLevel | 'rest' | 'inactive';

/** Everything the hero card needs to show, already worded. */
export interface HeroModel {
  tone: HeroTone;
  caption: string;
  amount: number;
  status: string;
  detail: string;
  /** Money spent today. */
  spentToday: number;
  /** Today's number before any spending. */
  limit: number;
  /** 0-1, how much of today's number is used. */
  usedRatio: number;
}

const STATUS: Record<BudgetLevel, string> = {
  ok: 'On track',
  low: 'Running low',
  critical: 'Almost out',
  over: "Over today's number",
};

export function getHeroModel({ budget, spentToday, safe, frequency }: DashboardBudget): HeroModel {
  if (budget.status !== 'active') {
    const caption =
      budget.status === 'expired'
        ? 'Your allowance period has ended'
        : budget.status === 'not_started'
          ? 'Your allowance has not started yet'
          : 'Allowance not set up';
    return {
      tone: 'inactive',
      caption,
      amount: 0,
      status: 'Inactive',
      detail:
        budget.status === 'expired'
          ? 'Add a top-up to keep tracking.'
          : 'Set up your allowance in Settings.',
      spentToday: 0,
      limit: 0,
      usedRatio: 0,
    };
  }

  if (!budget.isSchoolDay) {
    return {
      tone: 'rest',
      caption: frequency === 'daily' ? 'No allowance today' : 'No school today',
      amount: 0,
      status: 'Rest day',
      detail:
        spentToday > 0
          ? frequency === 'daily'
            ? `You spent ${formatPeso(spentToday)} of your own money today.`
            : `You spent ${formatPeso(spentToday)}. It comes out of your next school days.`
          : 'Nothing is set aside today.',
      spentToday,
      limit: 0,
      usedRatio: 0,
    };
  }

  const over = safe.level === 'over';
  return {
    tone: safe.level,
    caption: over ? 'Over today by' : 'Left to spend today',
    amount: over ? -safe.left : safe.left,
    status: STATUS[safe.level],
    detail: `${formatPeso(spentToday)} spent of ${formatPeso(budget.limit)}`,
    spentToday,
    limit: budget.limit,
    usedRatio: budget.limit > 0 ? Math.min(1, spentToday / budget.limit) : spentToday > 0 ? 1 : 0,
  };
}

/** Which Kuwi mood goes with the hero state. */
export function moodForTone(tone: HeroTone): 'happy' | 'worry' | 'sleep' {
  switch (tone) {
    case 'low':
    case 'critical':
    case 'over':
      return 'worry';
    case 'rest':
    case 'inactive':
      return 'sleep';
    default:
      return 'happy';
  }
}
