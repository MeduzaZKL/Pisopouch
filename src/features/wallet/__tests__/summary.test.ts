import type { AllowanceSettings, Expense } from '@/types';

import { getWalletSummary } from '../summary';

const weekly: AllowanceSettings = { frequency: 'weekly', amount: 1000, schoolDays: [1, 2, 3, 4, 5], fixedCosts: 100, payWeekday: 1 };
const ex = (dateKey: string, amount: number): Expense => ({ id: dateKey + amount, label: 't', amount, createdAt: 0, dateKey });

describe('getWalletSummary', () => {
  const daily: AllowanceSettings = { frequency: 'daily', amount: 200, fixedCosts: 20, schoolDays: [1, 2, 3, 4, 5] };

  it('shows no allowance on a daily day off, even when personal spending is logged', () => {
    for (const expenses of [[], [ex('2026-10-31', 300)]]) {
      expect(getWalletSummary(daily, expenses, '2026-10-31')).toMatchObject({
        remaining: 0, pool: 0, used: 0, overspent: false, nextExpected: '2026-11-02',
      });
    }
  });

  it('keeps the daily budget on an allowance day and skips the weekend for the next payment', () => {
    expect(getWalletSummary(daily, [ex('2026-10-30', 50)], '2026-10-30')).toMatchObject({
      remaining: 130, pool: 180, used: 50, nextExpected: '2026-11-02',
    });
  });

  it('preserves every-day allowances from older saves with no schedule', () => {
    expect(getWalletSummary({ ...daily, schoolDays: [] }, [], '2026-10-31')).toMatchObject({
      remaining: 180, nextExpected: '2026-11-01',
    });
  });

  it('keeps weekly allowance available on a day off', () => {
    expect(getWalletSummary(weekly, [], '2026-10-31').remaining).toBe(900);
  });

  it('subtracts spending (including today) from the pool and names the next payday', () => {
    const s = getWalletSummary(weekly, [ex('2026-10-26', 200), ex('2026-10-28', 50)], '2026-10-28'); // Wed
    expect(s.state).toBe('active');
    expect(s.pool).toBe(900);
    expect(s.remaining).toBe(650);
    expect(s.used).toBe(250);
    expect(s.nextExpected).toBe('2026-11-02');
  });
  it('never goes negative and flags overspending', () => {
    const s = getWalletSummary(weekly, [ex('2026-10-28', 5000)], '2026-10-28');
    expect(s.remaining).toBe(0);
    expect(s.overspent).toBe(true);
  });
  it('has no next date for irregular allowances', () => {
    const irregular: AllowanceSettings = { frequency: 'irregular', amount: 500, schoolDays: [1, 2, 3, 4, 5], fixedCosts: 0, receivedOn: '2026-10-26', coverDays: 7 };
    expect(getWalletSummary(irregular, [], '2026-10-28').nextExpected).toBeNull();
  });
  it('reports an expired irregular allowance as zero remaining', () => {
    const irregular: AllowanceSettings = { frequency: 'irregular', amount: 500, schoolDays: [1, 2, 3, 4, 5], fixedCosts: 0, receivedOn: '2026-10-01', coverDays: 7 };
    const s = getWalletSummary(irregular, [], '2026-10-28');
    expect(s.state).toBe('expired');
    expect(s.remaining).toBe(0);
  });
  it('handles no settings', () => {
    expect(getWalletSummary(null, [], '2026-10-28').state).toBe('none');
  });
});
