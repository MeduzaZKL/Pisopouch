import type { Expense, Weekday } from '@/types';

import { computeStreaks, milestoneStates, monthWeeks, nextMilestone, streakMessage, weekDays } from '../streak';

let n = 0;
const ex = (dateKey: string, amount = 10): Expense => ({ id: String(n++), label: 't', amount, createdAt: 0, dateKey });
const SCHOOL: Weekday[] = [1, 2, 3, 4, 5];
// 2026-10-26 is a Monday.

describe('computeStreaks', () => {
  it('is zero with nothing logged', () => {
    expect(computeStreaks([], '2026-10-28', SCHOOL)).toMatchObject({ current: 0, best: 0, firstLogged: null });
  });
  it('counts consecutive school days and does not break on today', () => {
    const s = computeStreaks([ex('2026-10-26'), ex('2026-10-27')], '2026-10-28', SCHOOL);
    expect(s.current).toBe(2);
    expect(s.todayLogged).toBe(false);
  });
  it('a missed school day ends the current streak but keeps the best', () => {
    const s = computeStreaks([ex('2026-10-19'), ex('2026-10-20'), ex('2026-10-21'), ex('2026-10-27')], '2026-10-28', SCHOOL);
    expect(s.current).toBe(1);
    expect(s.best).toBe(3);
  });
  it('days off never break a streak', () => {
    const s = computeStreaks([ex('2026-10-23'), ex('2026-10-26')], '2026-10-26', SCHOOL); // Fri, then Mon
    expect(s.current).toBe(2);
  });
  it('an empty school-day list means every day counts', () => {
    const s = computeStreaks([ex('2026-10-24'), ex('2026-10-26')], '2026-10-26', []); // Sat missed? Sun is open
    expect(s.current).toBe(1);
  });
  it('spending more or less changes nothing', () => {
    const a = computeStreaks([ex('2026-10-27', 1), ex('2026-10-28', 1)], '2026-10-28', SCHOOL);
    const b = computeStreaks([ex('2026-10-27', 9999), ex('2026-10-28', 9999)], '2026-10-28', SCHOOL);
    expect(a).toEqual(b);
  });
});

describe('milestones and messages', () => {
  it('earns badges from the best streak', () => {
    expect(milestoneStates(9).filter((m) => m.earned).map((m) => m.days)).toEqual([3, 7]);
    expect(nextMilestone(9)?.days).toBe(14);
    expect(nextMilestone(100)).toBeNull();
  });
  it('is kind after a break', () => {
    const msg = streakMessage({ current: 0, best: 6, loggedDays: 10, todayLogged: false, firstLogged: '2026-10-01' });
    expect(msg).toMatch(/fresh start/i);
    expect(msg).not.toMatch(/fail|lost|missed|broke/i);
  });
});

describe('calendar', () => {
  it('marks logged, open, off, future and before correctly', () => {
    const weeks = monthWeeks(2026, 10, '2026-10-28', [ex('2026-10-26'), ex('2026-10-28')], SCHOOL).flat().filter(Boolean);
    const at = (d: number) => weeks.find((c) => c!.day === d)!.state;
    expect(at(26)).toBe('logged');
    expect(at(27)).toBe('open');
    expect(at(25)).toBe('before'); // before the first log
    expect(at(30)).toBe('future');
  });
  it('pads weeks to full Monday-first rows', () => {
    const weeks = monthWeeks(2026, 10, '2026-10-28', [], SCHOOL);
    expect(weeks.every((w) => w.length === 7)).toBe(true);
    expect(weeks[0][0]).toBeNull(); // Oct 1 2026 is a Thursday
    expect(weeks[0][3]?.day).toBe(1);
  });
  it('week row runs Monday to Sunday', () => {
    const w = weekDays('2026-10-28', [ex('2026-10-27')], SCHOOL);
    expect(w.map((d) => d.letter).join('')).toBe('MTWTFSS');
    expect(w[1].state).toBe('logged');
    expect(w[2].isToday).toBe(true);
  });
});
