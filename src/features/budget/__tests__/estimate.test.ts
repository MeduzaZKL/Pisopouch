import type { AllowanceSettings } from '../../../types';
import { estimateSchoolDaysPerPeriod, estimateTypicalDailyLimit } from '../estimate';

const WEEKDAYS: AllowanceSettings['schoolDays'] = [1, 2, 3, 4, 5];

describe('estimateSchoolDaysPerPeriod', () => {
  it('daily is always one day', () => {
    expect(estimateSchoolDaysPerPeriod({ frequency: 'daily', schoolDays: [] }, '2026-10-28')).toBe(1);
  });

  it('weekly counts the chosen school days', () => {
    expect(estimateSchoolDaysPerPeriod({ frequency: 'weekly', schoolDays: WEEKDAYS }, '2026-10-28')).toBe(5);
  });

  it('monthly scales a week to about 4.33 weeks', () => {
    expect(estimateSchoolDaysPerPeriod({ frequency: 'monthly', schoolDays: WEEKDAYS }, '2026-10-28')).toBe(22);
  });

  it('irregular counts school days inside the window, starting today', () => {
    // Monday 2026-10-26 for 7 days -> Mon-Fri = 5 school days.
    expect(
      estimateSchoolDaysPerPeriod({ frequency: 'irregular', schoolDays: WEEKDAYS, coverDays: 7 }, '2026-10-26'),
    ).toBe(5);
  });

  it('irregular falls back to calendar days when the window has no school days', () => {
    // Saturday and Sunday only.
    expect(
      estimateSchoolDaysPerPeriod({ frequency: 'irregular', schoolDays: WEEKDAYS, coverDays: 2 }, '2026-10-31'),
    ).toBe(2);
  });
});

describe('estimateTypicalDailyLimit', () => {
  it('weekly: pool over school days, rounded down', () => {
    const settings: AllowanceSettings = { frequency: 'weekly', amount: 1000, schoolDays: WEEKDAYS, fixedCosts: 130 };
    expect(estimateTypicalDailyLimit(settings, '2026-10-28')).toBe(174);
  });

  it('daily: amount minus fixed costs', () => {
    const settings: AllowanceSettings = { frequency: 'daily', amount: 200, schoolDays: [], fixedCosts: 26 };
    expect(estimateTypicalDailyLimit(settings, '2026-10-28')).toBe(174);
  });

  it('never goes negative', () => {
    const settings: AllowanceSettings = { frequency: 'daily', amount: 100, schoolDays: [], fixedCosts: 150 };
    expect(estimateTypicalDailyLimit(settings, '2026-10-28')).toBe(0);
  });
});
