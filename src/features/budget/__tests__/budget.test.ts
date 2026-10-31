import type { AllowanceSettings } from '../../../types';
import { calcDailyBudget, getPeriod, getSafeToSpend } from '../index';

const WEEKDAYS: AllowanceSettings['schoolDays'] = [1, 2, 3, 4, 5];

const weekly = (overrides: Partial<AllowanceSettings> = {}): AllowanceSettings => ({
  frequency: 'weekly',
  amount: 1000,
  schoolDays: WEEKDAYS,
  fixedCosts: 0,
  payWeekday: 1,
  ...overrides,
});

// 2026-10-26 is a Monday, 2026-10-31 a Saturday.
describe('calcDailyBudget', () => {
  it('daily allowance minus fixed costs', () => {
    const settings: AllowanceSettings = { frequency: 'daily', amount: 200, schoolDays: [], fixedCosts: 40 };
    const result = calcDailyBudget({ settings, today: '2026-10-28', spentBeforeToday: 0 });
    expect(result.status).toBe('active');
    expect(result.limit).toBe(160);
  });

  it('weekly: splits the week across school days', () => {
    const result = calcDailyBudget({ settings: weekly(), today: '2026-10-26', spentBeforeToday: 0 });
    expect(result.limit).toBe(200);
    expect(result.remainingSchoolDays).toBe(5);
    expect(result.periodStart).toBe('2026-10-26');
    expect(result.periodEnd).toBe('2026-11-01');
  });

  it('weekly: underspending raises tomorrow, rounded down to a whole peso', () => {
    // Spent 150 on Monday, so 850 is left for Tue-Fri.
    const result = calcDailyBudget({ settings: weekly(), today: '2026-10-27', spentBeforeToday: 150 });
    expect(result.limit).toBe(212);
  });

  it('weekly: overspending lowers the remaining days', () => {
    const result = calcDailyBudget({ settings: weekly(), today: '2026-10-28', spentBeforeToday: 900 });
    expect(result.remainingSchoolDays).toBe(3);
    expect(result.limit).toBe(33);
  });

  it('weekly: the last school day gets whatever is left', () => {
    const result = calcDailyBudget({ settings: weekly(), today: '2026-10-30', spentBeforeToday: 800 });
    expect(result.limit).toBe(200);
  });

  it('weekly: fixed costs are reserved first', () => {
    const result = calcDailyBudget({ settings: weekly({ fixedCosts: 250 }), today: '2026-10-26', spentBeforeToday: 0 });
    expect(result.pool).toBe(750);
    expect(result.limit).toBe(150);
  });

  it('weekly: weekends have no limit', () => {
    const result = calcDailyBudget({ settings: weekly(), today: '2026-10-31', spentBeforeToday: 600 });
    expect(result.isSchoolDay).toBe(false);
    expect(result.limit).toBe(0);
    expect(result.status).toBe('active');
  });

  it('never returns a negative limit when the pool is already spent', () => {
    const result = calcDailyBudget({ settings: weekly(), today: '2026-10-29', spentBeforeToday: 1500 });
    expect(result.limit).toBe(0);
    expect(result.poolRemaining).toBe(0);
  });

  it('monthly: payday on the 15th spans two calendar months', () => {
    const settings: AllowanceSettings = { frequency: 'monthly', amount: 3800, schoolDays: WEEKDAYS, fixedCosts: 0, payDay: 15 };
    const result = calcDailyBudget({ settings, today: '2026-10-20', spentBeforeToday: 0 });
    expect(result.periodStart).toBe('2026-10-15');
    expect(result.periodEnd).toBe('2026-11-14');
    expect(result.remainingSchoolDays).toBe(19);
    expect(result.limit).toBe(200);
  });

  it('irregular: money covers a chosen number of days', () => {
    const settings: AllowanceSettings = {
      frequency: 'irregular',
      amount: 600,
      schoolDays: WEEKDAYS,
      fixedCosts: 0,
      receivedOn: '2026-10-26',
      coverDays: 5,
    };
    expect(calcDailyBudget({ settings, today: '2026-10-26', spentBeforeToday: 0 }).limit).toBe(120);
    expect(calcDailyBudget({ settings, today: '2026-10-31', spentBeforeToday: 0 }).status).toBe('expired');
    expect(calcDailyBudget({ settings, today: '2026-10-25', spentBeforeToday: 0 }).status).toBe('not_started');
  });

  it('reports not_configured for incomplete settings', () => {
    expect(calcDailyBudget({ settings: weekly({ amount: 0 }), today: '2026-10-26', spentBeforeToday: 0 }).status).toBe('not_configured');
    expect(calcDailyBudget({ settings: weekly({ schoolDays: [] }), today: '2026-10-26', spentBeforeToday: 0 }).status).toBe('not_configured');
    const irregular: AllowanceSettings = { frequency: 'irregular', amount: 500, schoolDays: WEEKDAYS, fixedCosts: 0 };
    expect(calcDailyBudget({ settings: irregular, today: '2026-10-26', spentBeforeToday: 0 }).status).toBe('not_configured');
  });
});

describe('getPeriod', () => {
  it('clamps payday 31 to the last day of a short month', () => {
    const settings: AllowanceSettings = { frequency: 'monthly', amount: 1, schoolDays: WEEKDAYS, fixedCosts: 0, payDay: 31 };
    expect(getPeriod(settings, '2026-03-05')).toEqual({ start: '2026-02-28', end: '2026-03-30' });
  });

  it('rolls back across the new year', () => {
    const settings: AllowanceSettings = { frequency: 'monthly', amount: 1, schoolDays: WEEKDAYS, fixedCosts: 0, payDay: 15 };
    expect(getPeriod(settings, '2027-01-03')).toEqual({ start: '2026-12-15', end: '2027-01-14' });
  });

  it('weekly period follows the chosen payday weekday', () => {
    // Allowance arrives on Fridays (5).
    expect(getPeriod(weekly({ payWeekday: 5 }), '2026-10-28')).toEqual({ start: '2026-10-23', end: '2026-10-29' });
  });
});

describe('getSafeToSpend', () => {
  it('maps remaining share to a level', () => {
    expect(getSafeToSpend(200, 0).level).toBe('ok');
    expect(getSafeToSpend(200, 100).level).toBe('ok'); // 50% left
    expect(getSafeToSpend(200, 120).level).toBe('low'); // exactly 40% left is the top of the low band
    expect(getSafeToSpend(200, 130).level).toBe('low');
    expect(getSafeToSpend(200, 180).level).toBe('critical');
    expect(getSafeToSpend(200, 210)).toEqual({ left: -10, ratio: -0.05, level: 'over' });
  });

  it('treats a zero limit as critical, and any spending as over', () => {
    expect(getSafeToSpend(0, 0).level).toBe('critical');
    expect(getSafeToSpend(0, 15).level).toBe('over');
  });
});

describe('daily allowance days', () => {
  const settings: AllowanceSettings = { frequency: 'daily', amount: 200, schoolDays: [1, 2, 3, 4, 5], fixedCosts: 0 };
  it('gives the full amount on an allowance day', () => {
    // 2026-10-28 is a Wednesday
    expect(calcDailyBudget({ settings, today: '2026-10-28', spentBeforeToday: 0 }).limit).toBe(200);
  });
  it('gives nothing on a day without allowance', () => {
    // 2026-10-31 is a Saturday
    const b = calcDailyBudget({ settings, today: '2026-10-31', spentBeforeToday: 0 });
    expect(b.limit).toBe(0);
    expect(b.isSchoolDay).toBe(false);
  });
  it('treats an empty list as every day', () => {
    expect(calcDailyBudget({ settings: { ...settings, schoolDays: [] }, today: '2026-10-31', spentBeforeToday: 0 }).limit).toBe(200);
  });
});
