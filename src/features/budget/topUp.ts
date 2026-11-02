import type { AllowanceSettings, DateKey } from '../../types';

export interface TopUpInput {
  settings: AllowanceSettings;
  today: DateKey;
  /** The new money, in whole pesos. */
  amount: number;
  /** How many days the new money has to last. */
  days: number;
  /** Unspent money from the old period to carry over (pool left after all spending). 0 to start fresh. */
  carryOver?: number;
  preTopUpExpenseIds?: string[];
  absorbedIncomeIds?: string[];
}

/**
 * A new top-up for an irregular allowance: a fresh period starting today.
 * Fixed costs are set aside again from the new total, as they are for every top-up.
 */
export function buildTopUp({ settings, today, amount, days, carryOver = 0, preTopUpExpenseIds = [], absorbedIncomeIds = [] }: TopUpInput): AllowanceSettings {
  return {
    ...settings,
    amount: Math.max(0, Math.trunc(amount)) + Math.max(0, Math.trunc(carryOver)),
    receivedOn: today,
    coverDays: Math.max(1, Math.trunc(days)),
    startingSpent: undefined,
    startedOn: undefined,
    preTopUpExpenseIds,
    absorbedIncomeIds,
  };
}
