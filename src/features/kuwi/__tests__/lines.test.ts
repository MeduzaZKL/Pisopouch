import { kuwiReaction } from '../lines';

describe('kuwiReaction', () => {
  it('celebrates milestones', () => {
    const r = kuwiReaction({ kind: 'milestone', days: 7 });
    expect(r.mood).toBe('celebrate');
    expect(r.line).toContain('7 days');
  });
  it('worries gently when over, without blame', () => {
    const r = kuwiReaction({ kind: 'logged', tone: 'over', firstToday: false });
    expect(r.mood).toBe('worry');
    expect(r.line).not.toMatch(/fail|bad|should not|overspent/i);
  });
  it('celebrates the first log of the day when there is room', () => {
    expect(kuwiReaction({ kind: 'logged', tone: 'ok', firstToday: true }).mood).toBe('happy');
  });
  it('reminds about the streak on tap when nothing is logged today', () => {
    expect(kuwiReaction({ kind: 'tap', tone: 'ok', streak: 4, loggedToday: false }).line).toContain('4-day streak');
  });
  it('rotates lines with the seed and never throws on any seed', () => {
    const a = kuwiReaction({ kind: 'tap', tone: 'ok', streak: 0, loggedToday: true }, 0).line;
    const b = kuwiReaction({ kind: 'tap', tone: 'ok', streak: 0, loggedToday: true }, 1).line;
    expect(a).not.toBe(b);
    expect(() => kuwiReaction({ kind: 'tap', tone: 'ok', streak: 0, loggedToday: true }, -7.5)).not.toThrow();
  });
  it('sleeps on rest days', () => {
    expect(kuwiReaction({ kind: 'tap', tone: 'rest', streak: 0, loggedToday: false }).mood).toBe('sleep');
  });
});
