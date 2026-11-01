import { getDashboardBudget } from '@/features/expenses/dashboard';
import { getWalletSummary } from '@/features/wallet/summary';
import { buildTopUp } from '../topUp';
import type { AllowanceSettings, Expense } from '@/types';

const daily: AllowanceSettings = { frequency: 'daily', amount: 100, fixedCosts: 10, schoolDays: [1, 2, 3, 4, 5] };
const spent: Expense = { id: 'old', label: 'Lunch', amount: 100, dateKey: '2026-10-27', createdAt: 1 };
const irregular: AllowanceSettings = { ...daily, frequency: 'irregular', amount: 500, fixedCosts: 0, receivedOn: '2026-10-26', coverDays: 7 };

it('shows no daily allowance on Saturday and skips the weekend payday', () => {
  expect(getWalletSummary(daily, [], '2026-10-31')).toMatchObject({ remaining: 0, pool: 0, used: 0, overspent: false, nextExpected: '2026-11-02' });
  expect(getWalletSummary(daily, [], '2026-10-30')).toMatchObject({ remaining: 90, nextExpected: '2026-11-02' });
});

it('preserves every-day legacy schedules and weekly weekend balances', () => {
  expect(getWalletSummary({ ...daily, schoolDays: [] }, [], '2026-10-31')).toMatchObject({ remaining: 90, nextExpected: '2026-11-01' });
  expect(getWalletSummary({ ...daily, frequency: 'weekly' }, [], '2026-10-31').remaining).toBe(90);
});

it.each([false, true])('starts a top-up after earlier spending (carry: %s)', (carry) => {
  const previous = getDashboardBudget(irregular, [spent], '2026-10-27');
  const leftover = previous.budget.poolRemaining - previous.spentToday;
  const next = buildTopUp({ settings: irregular, today: '2026-10-27', amount: 200, days: 7,
    carryOver: carry ? leftover : 0, preTopUpExpenseIds: [spent.id],
  });
  expect(getWalletSummary(next, [spent], '2026-10-27').remaining).toBe(carry ? 600 : 200);
  const later = { ...spent, id: 'new', amount: 50 };
  expect(getWalletSummary(next, [later, spent], '2026-10-27').remaining).toBe(carry ? 550 : 150);
  expect(getWalletSummary(next, [later, spent], '2026-10-28').remaining).toBe(carry ? 550 : 150);
});

it('does not count a carried extra receipt twice after a top-up', () => {
  const receipt = { id: 'gift', amount: 100, note: 'Gift', dateKey: '2026-10-27', createdAt: 1, budgetEffect: 'extra' as const };
  const previous = getWalletSummary(irregular, [spent], '2026-10-27', [receipt]);
  const next = buildTopUp({ settings: irregular, today: '2026-10-27', amount: 200, days: 7,
    carryOver: previous.remaining, preTopUpExpenseIds: [spent.id], absorbedIncomeIds: [receipt.id],
  });
  expect(getWalletSummary(next, [spent], '2026-10-27', [receipt]).remaining).toBe(700);
});
