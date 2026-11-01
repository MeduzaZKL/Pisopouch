import type { AllowanceSettings, Expense } from '@/types';

import { getWalletSummary } from '../summary';

const weekly: AllowanceSettings = { frequency: 'weekly', amount: 1000, schoolDays: [1, 2, 3, 4, 5], fixedCosts: 100, payWeekday: 1 };
const ex = (dateKey: string, amount: number): Expense => ({ id: dateKey + amount, label: 't', amount, createdAt: 0, dateKey });

describe('getWalletSummary', () => {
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
