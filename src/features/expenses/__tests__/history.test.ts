import type { Expense } from '@/types';

import { buildHistory, levelFor, loggedDaysIn } from '../history';

const exp = (dateKey: string, amount: number): Expense => ({
  id: dateKey + amount,
  label: 'x',
  amount,
  createdAt: 0,
  dateKey,
});

describe('levelFor', () => {
  it('buckets spending against the limit', () => {
    expect(levelFor(0, 200)).toBe('none');
    expect(levelFor(40, 200)).toBe(1);
    expect(levelFor(100, 200)).toBe(2);
    expect(levelFor(170, 200)).toBe(3);
    expect(levelFor(200, 200)).toBe(3);
    expect(levelFor(201, 200)).toBe('over');
  });
  it('treats any spending as over when there is no limit', () => {
    expect(levelFor(5, 0)).toBe('over');
  });
});

describe('buildHistory', () => {
  // 2026-10-29 is a Thursday.
  const today = '2026-10-29';

  it('makes Monday-to-Sunday columns with today in the last one', () => {
    const cols = buildHistory([], today, 3, 200);
    expect(cols).toHaveLength(3);
    expect(cols.every((c) => c.length === 7)).toBe(true);
    expect(cols[2][0].dateKey).toBe('2026-10-26'); // Monday of this week
    expect(cols[2][3].dateKey).toBe(today);
    expect(cols[0][0].dateKey).toBe('2026-10-12');
  });

  it('marks days after today as future', () => {
    const cols = buildHistory([], today, 2, 200);
    expect(cols[1][3].future).toBe(false);
    expect(cols[1][4].future).toBe(true);
  });

  it('sums a day and sets its level', () => {
    const cols = buildHistory([exp(today, 100), exp(today, 120), exp('2026-10-27', 20)], today, 2, 200);
    expect(cols[1][3]).toMatchObject({ total: 220, level: 'over' });
    expect(cols[1][1]).toMatchObject({ total: 20, level: 1 });
  });

  it('counts logged days in a window', () => {
    const cols = buildHistory([exp(today, 10), exp('2026-10-28', 10), exp('2026-09-01', 10)], today, 8, 200);
    expect(loggedDaysIn(cols, today, 7)).toEqual({ logged: 2, of: 7 });
  });
});
