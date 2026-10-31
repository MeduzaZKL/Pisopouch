import type { Expense, Weekday } from '@/types';

import { computeStats } from '../stats';

const e = (dateKey: string, amount = 10): Expense => ({ id: dateKey + amount + Math.random(), label: 'x', amount, createdAt: 0, dateKey });
const MON_FRI: Weekday[] = [1, 2, 3, 4, 5];

describe('computeStats', () => {
  // 2026-10-30 is a Friday.
  it('is zero with nothing logged', () => {
    expect(computeStats([], '2026-10-30')).toEqual({ streak: 0, totalDays: 0, transactions: 0 });
  });

  it('counts consecutive days ending today', () => {
    const s = computeStats([e('2026-10-30'), e('2026-10-29'), e('2026-10-28')], '2026-10-30');
    expect(s.streak).toBe(3);
  });

  it('keeps the streak alive when today is not logged yet', () => {
    expect(computeStats([e('2026-10-29'), e('2026-10-28')], '2026-10-30').streak).toBe(2);
  });

  it('breaks on a missed day', () => {
    expect(computeStats([e('2026-10-30'), e('2026-10-28')], '2026-10-30').streak).toBe(1);
  });

  it('counts days and transactions separately', () => {
    const s = computeStats([e('2026-10-30'), e('2026-10-30'), e('2026-10-29')], '2026-10-30');
    expect(s).toEqual({ streak: 2, totalDays: 2, transactions: 3 });
  });

  it('skips empty days off, so a weekend does not break the streak', () => {
    // Fri 10-30 logged, Sat/Sun empty, Fri 10-23 logged -> Sat 24 / Sun 25 skipped, but Thu 10-29..Mon 10-26 missed
    const logged = [e('2026-10-30'), e('2026-10-29'), e('2026-10-28'), e('2026-10-27'), e('2026-10-26'), e('2026-10-23')];
    expect(computeStats(logged, '2026-10-30', MON_FRI).streak).toBe(6);
    expect(computeStats(logged, '2026-10-30').streak).toBe(5);
  });

  it('counts a log made on a day off', () => {
    expect(computeStats([e('2026-10-25'), e('2026-10-24'), e('2026-10-30'), e('2026-10-29'), e('2026-10-28'), e('2026-10-27'), e('2026-10-26')], '2026-10-30', MON_FRI).streak).toBe(7);
  });
});
