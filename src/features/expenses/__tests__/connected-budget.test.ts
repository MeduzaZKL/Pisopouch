import { getDashboardBudget } from '../dashboard';
import { getWalletSummary } from '@/features/wallet/summary';
import { computeStats } from '@/features/profile/stats';
import type { AllowanceSettings, AllowanceEntry } from '@/types';
const settings: AllowanceSettings = { frequency: 'weekly', amount: 500, fixedCosts: 50, schoolDays: [1,2,3,4,5], payWeekday: 1 };
const receipt = (patch: Partial<AllowanceEntry> = {}): AllowanceEntry => ({ id: 'receipt', amount: 100, note: 'Gift', dateKey: '2026-10-26', createdAt: 1, budgetEffect: 'extra', ...patch });
it('extra receipts increase both Home and Wallet', () => {
  expect(getDashboardBudget(settings, [], '2026-10-26', [receipt()]).budget.limit).toBe(110);
  expect(getWalletSummary(settings, [], '2026-10-26', [receipt()]).remaining).toBe(550);
});
it('legacy and included receipts do not double-count scheduled allowance', () => {
  expect(getWalletSummary(settings, [], '2026-10-26', [receipt({budgetEffect: undefined}), receipt({id:'other', budgetEffect:'included'})]).remaining).toBe(450);
});
it('future and previous-period receipts do not increase the current budget', () => {
  expect(getWalletSummary(settings, [], '2026-10-26', [receipt({dateKey:'2026-10-27'}), receipt({dateKey:'2026-10-25'})]).remaining).toBe(450);
});
it('editing or removing a receipt recalculates the budget', () => {
  expect(getWalletSummary(settings, [], '2026-10-26', [receipt({amount:40})]).remaining).toBe(490);
  expect(getWalletSummary(settings, [], '2026-10-26', []).remaining).toBe(450);
});
it('receipts carried into a top-up cannot be added a second time', () => {
  expect(getWalletSummary({...settings, absorbedIncomeIds:['receipt']}, [], '2026-10-26', [receipt()]).remaining).toBe(450);
});
it('zero-spending check-ins count in profile without adding transactions', () => {
  expect(computeStats([], '2026-10-27', [1,2,3,4,5], ['2026-10-26','2026-10-27'])).toEqual({streak:2,totalDays:2,transactions:0});
});
