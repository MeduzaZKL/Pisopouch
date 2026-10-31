import type { AllowanceEntry, Expense } from '@/types';

import { buildBuckets, buildStats, categoryTotals, percentChange, RANGES } from '../aggregate';

let n = 0;
const ex = (dateKey: string, amount: number, category?: Expense['category']): Expense => ({
  id: String(n++), label: 't', amount, createdAt: 0, dateKey, category,
});
const got = (dateKey: string, amount: number): AllowanceEntry => ({ id: String(n++), amount, note: '', dateKey, createdAt: 0 });

const TODAY = '2026-10-28'; // Wednesday
const W4 = RANGES[0];
const M3 = RANGES[2];

describe('buildBuckets', () => {
  it('builds Monday-to-Sunday weeks ending with this week', () => {
    const b = buildBuckets(W4, TODAY);
    expect(b).toHaveLength(4);
    expect(b[3]).toMatchObject({ start: '2026-10-26', end: '2026-11-01', label: 'Oct 26' });
    expect(b[0].start).toBe('2026-10-05');
  });
  it('builds calendar months across a year boundary', () => {
    const b = buildBuckets(M3, '2026-01-15');
    expect(b.map((x) => x.label)).toEqual(['Nov', 'Dec', 'Jan']);
    expect(b[0]).toMatchObject({ start: '2025-11-01', end: '2025-11-30' });
    expect(b[2].end).toBe('2026-01-31');
  });
});

describe('categoryTotals', () => {
  it('puts entries without a category under Other and sorts biggest first', () => {
    const list = categoryTotals([ex('2026-10-27', 50, 'food'), ex('2026-10-27', 30), ex('2026-10-28', 70, 'food')], '2026-10-01', '2026-10-31');
    expect(list.map((c) => [c.id, c.total])).toEqual([['food', 120], ['other', 30]]);
    expect(list[0].share).toBeCloseTo(0.8);
  });
  it('ignores expenses outside the range', () => {
    expect(categoryTotals([ex('2026-09-30', 99, 'food')], '2026-10-01', '2026-10-31')).toEqual([]);
  });
});

describe('buildStats', () => {
  it('sums spending per bucket and compares with received money only', () => {
    const s = buildStats([ex('2026-10-27', 100, 'food'), ex('2026-10-12', 40)], [got('2026-10-26', 500), got('2026-08-01', 999)], W4, TODAY);
    expect(s.buckets.map((b) => b.total)).toEqual([0, 40, 0, 100]);
    expect(s.spent).toBe(140);
    expect(s.received).toBe(500);
    expect(s.balance).toBe(360);
    expect(s.hasReceived).toBe(true);
  });
  it('never infers income: no entries means received 0 and hasReceived false', () => {
    const s = buildStats([ex('2026-10-27', 100)], [], W4, TODAY);
    expect(s.received).toBe(0);
    expect(s.hasReceived).toBe(false);
    expect(s.hasSpending).toBe(true);
  });
  it('reports an empty range', () => {
    const s = buildStats([], [], W4, TODAY);
    expect(s.hasSpending).toBe(false);
    expect(s.categories).toEqual([]);
  });
});

describe('comparison with the previous range', () => {
  it('computes change, previous category totals and the biggest day', () => {
    const s = buildStats(
      [ex('2026-10-27', 150, 'food'), ex('2026-10-27', 50, 'food'), ex('2026-10-14', 40), ex('2026-09-20', 100, 'food')],
      [], W4, TODAY,
    );
    expect(s.previousSpent).toBe(100); // Sep 7 - Oct 4
    expect(s.change).toBe(140);
    expect(s.categories[0]).toMatchObject({ id: 'food', total: 200, previous: 100 });
    expect(s.biggestDay).toEqual({ dateKey: '2026-10-27', total: 200 });
  });
  it('has no percentage when there is nothing before', () => {
    expect(percentChange(50, 0)).toBeNull();
    expect(percentChange(50, 100)).toBe(-50);
  });
  it('lists Monday to Sunday of this week', () => {
    const w = buildStats([ex('2026-10-28', 30)], [], W4, TODAY).week;
    expect(w.map((d) => d.letter).join('')).toBe('MTWTFSS');
    expect(w[2]).toMatchObject({ isToday: true, total: 30 });
    expect(w[3].future).toBe(true);
  });
});
