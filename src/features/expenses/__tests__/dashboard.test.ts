import type { AllowanceSettings, Expense } from '@/types';

import { getDashboardBudget, getHeroModel } from '../dashboard';

const WEEKDAYS: AllowanceSettings['schoolDays'] = [1, 2, 3, 4, 5];

const weekly: AllowanceSettings = {
  frequency: 'weekly',
  amount: 1000,
  schoolDays: WEEKDAYS,
  fixedCosts: 0,
  payWeekday: 1,
};

const daily: AllowanceSettings = { frequency: 'daily', amount: 200, schoolDays: [], fixedCosts: 0 };

let nextId = 0;
const expense = (dateKey: string, amount: number): Expense => ({
  id: String(nextId++),
  label: 'Test',
  amount,
  createdAt: 0,
  dateKey,
});

// 2026-10-26 is a Monday.
describe('getDashboardBudget', () => {
  it('daily: only today counts', () => {
    const result = getDashboardBudget(daily, [expense('2026-10-27', 90), expense('2026-10-28', 13), expense('2026-10-28', 60)], '2026-10-28');
    expect(result.spentToday).toBe(73);
    expect(result.safe.left).toBe(127);
    expect(result.safe.level).toBe('ok');
  });

  it('weekly: earlier spending rolls into today, later spending in the week does not', () => {
    const expenses = [expense('2026-10-26', 150), expense('2026-10-27', 0), expense('2026-10-28', 40)];
    const result = getDashboardBudget(weekly, expenses, '2026-10-27');
    // 850 left for Tue-Fri.
    expect(result.budget.limit).toBe(212);
    expect(result.spentToday).toBe(0);
  });

  it('ignores expenses from before the period began', () => {
    const result = getDashboardBudget(weekly, [expense('2026-10-23', 500)], '2026-10-26');
    expect(result.budget.limit).toBe(200);
  });
});

describe('getHeroModel', () => {
  it('shows what is left on a school day', () => {
    const hero = getHeroModel(getDashboardBudget(daily, [expense('2026-10-28', 13)], '2026-10-28'));
    expect(hero).toMatchObject({ tone: 'ok', caption: 'Left to spend today', amount: 187, status: 'On track' });
    expect(hero.detail).toBe('₱13 spent of ₱200');
    expect(hero.usedRatio).toBeCloseTo(0.065);
  });

  it('warns as the number runs out', () => {
    expect(getHeroModel(getDashboardBudget(daily, [expense('2026-10-28', 130)], '2026-10-28')).tone).toBe('low');
    expect(getHeroModel(getDashboardBudget(daily, [expense('2026-10-28', 180)], '2026-10-28')).tone).toBe('critical');
  });

  it('reports the overspend as a positive amount', () => {
    const hero = getHeroModel(getDashboardBudget(daily, [expense('2026-10-28', 210)], '2026-10-28'));
    expect(hero).toMatchObject({ tone: 'over', caption: 'Over today by', amount: 10, usedRatio: 1 });
  });

  it('weekends are a rest day, and spending is explained', () => {
    const quiet = getHeroModel(getDashboardBudget(weekly, [], '2026-10-31'));
    expect(quiet).toMatchObject({ tone: 'rest', amount: 0, detail: 'Nothing is set aside today.' });

    const spent = getHeroModel(getDashboardBudget(weekly, [expense('2026-10-31', 45)], '2026-10-31'));
    expect(spent.detail).toBe('You spent ₱45. It comes out of your next school days.');
  });

  it('an ended irregular allowance is inactive', () => {
    const irregular: AllowanceSettings = {
      frequency: 'irregular',
      amount: 600,
      schoolDays: WEEKDAYS,
      fixedCosts: 0,
      receivedOn: '2026-10-26',
      coverDays: 5,
    };
    const hero = getHeroModel(getDashboardBudget(irregular, [], '2026-11-02'));
    expect(hero).toMatchObject({ tone: 'inactive', caption: 'Your allowance period has ended' });
  });
});

import { DEFAULT_PRESETS, resolvePresets } from '../presets';

describe('resolvePresets', () => {
  it('returns the defaults when nothing was changed', () => {
    expect(resolvePresets({})).toEqual(DEFAULT_PRESETS);
  });
  it('applies a changed price and leaves the rest', () => {
    const out = resolvePresets({ jeepney: 15 });
    expect(out.find((p) => p.id === 'jeepney')?.amount).toBe(15);
    expect(out.find((p) => p.id === 'meal')?.amount).toBe(60);
  });
  it('ignores prices that are not positive whole pesos', () => {
    const out = resolvePresets({ jeepney: 0, meal: -5, drink: NaN, snack: 27.9 });
    expect(out.find((p) => p.id === 'jeepney')?.amount).toBe(13);
    expect(out.find((p) => p.id === 'meal')?.amount).toBe(60);
    expect(out.find((p) => p.id === 'drink')?.amount).toBe(20);
    expect(out.find((p) => p.id === 'snack')?.amount).toBe(27);
  });
});

import { buildTopUp, effectiveStartingSpent, estimateTypicalDailyLimit } from '@/features/budget';

describe('setup in the middle of a period', () => {
  // Week runs Mon 2026-10-26 to Sun 11-01. Setup on Thursday 10-29 after spending 300 of 1000.
  const weekly: AllowanceSettings = {
    frequency: 'weekly',
    amount: 1000,
    schoolDays: WEEKDAYS,
    fixedCosts: 0,
    payWeekday: 1,
    startingSpent: 300,
    startedOn: '2026-10-29',
  };

  it('takes the money already spent out of this week only', () => {
    expect(effectiveStartingSpent(weekly, '2026-10-29')).toBe(300);
    expect(effectiveStartingSpent(weekly, '2026-10-31')).toBe(300);
    expect(effectiveStartingSpent(weekly, '2026-11-02')).toBe(0);
  });

  it('lowers today\'s number: 700 left over Thu and Fri', () => {
    expect(getDashboardBudget(weekly, [], '2026-10-29').budget.limit).toBe(350);
  });

  it('the setup estimate matches the number the dashboard will show', () => {
    expect(estimateTypicalDailyLimit(weekly, '2026-10-29')).toBe(350);
  });

  it('the next week starts clean', () => {
    expect(getDashboardBudget(weekly, [], '2026-11-02').budget.limit).toBe(200);
  });
});

describe('buildTopUp', () => {
  const irregular: AllowanceSettings = {
    frequency: 'irregular',
    amount: 600,
    schoolDays: WEEKDAYS,
    fixedCosts: 0,
    receivedOn: '2026-10-19',
    coverDays: 5,
  };

  it('starts a fresh period today', () => {
    const next = buildTopUp({ settings: irregular, today: '2026-11-02', amount: 500, days: 7 });
    expect(next).toMatchObject({ amount: 500, receivedOn: '2026-11-02', coverDays: 7 });
  });

  it('can carry over what was left', () => {
    expect(buildTopUp({ settings: irregular, today: '2026-11-02', amount: 500, days: 7, carryOver: 120 }).amount).toBe(620);
  });

  it('makes an expired allowance active again', () => {
    const expired = getDashboardBudget(irregular, [], '2026-11-02');
    expect(expired.budget.status).toBe('expired');
    const next = buildTopUp({ settings: irregular, today: '2026-11-02', amount: 500, days: 7 });
    expect(getDashboardBudget(next, [], '2026-11-02').budget.status).toBe('active');
  });
});
