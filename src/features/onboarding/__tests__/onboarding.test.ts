import type { OnboardingDraft } from '@/store/onboardingStore';

import { amountToText, applyKey, textToAmount } from '../amountInput';
import { buildSettings } from '../buildSettings';
import { getNextStep, getSteps } from '../steps';

describe('applyKey', () => {
  it('appends digits', () => {
    expect(applyKey('', '1')).toBe('1');
    expect(applyKey('1', '5')).toBe('15');
    expect(applyKey('15', '00')).toBe('1500');
  });

  it('ignores leading zeros', () => {
    expect(applyKey('', '0')).toBe('');
    expect(applyKey('', '00')).toBe('');
  });

  it('deletes the last digit', () => {
    expect(applyKey('150', 'back')).toBe('15');
    expect(applyKey('', 'back')).toBe('');
  });

  it('stops at the max length', () => {
    expect(applyKey('99999', '9')).toBe('999999');
    expect(applyKey('999999', '9')).toBe('999999');
    expect(applyKey('99999', '00')).toBe('99999');
  });

  it('ignores unknown keys', () => {
    expect(applyKey('12', '.')).toBe('12');
  });
});

describe('amount text conversion', () => {
  it('round-trips and treats zero as empty', () => {
    expect(amountToText(0)).toBe('');
    expect(amountToText(150)).toBe('150');
    expect(textToAmount('')).toBe(0);
    expect(textToAmount('150')).toBe(150);
  });
});

describe('steps', () => {
  it('daily skips timing but asks which days the allowance arrives', () => {
    expect(getSteps('daily')).toEqual(['frequency', 'amount', 'school-days', 'fixed-costs', 'summary']);
    expect(getNextStep('amount', 'daily')).toBe('school-days');
  });

  it('weekly and monthly also ask what is already spent', () => {
    for (const frequency of ['weekly', 'monthly'] as const) {
      expect(getSteps(frequency)).toHaveLength(7);
      expect(getNextStep('fixed-costs', frequency)).toBe('spent-so-far');
      expect(getNextStep('spent-so-far', frequency)).toBe('summary');
    }
  });

  it('irregular starts today, so it has no spent-so-far step', () => {
    expect(getSteps('irregular')).toHaveLength(6);
    expect(getNextStep('fixed-costs', 'irregular')).toBe('summary');
  });

  it('the summary has no next step', () => {
    expect(getNextStep('summary', 'weekly')).toBeNull();
  });
});

describe('buildSettings', () => {
  const draft: OnboardingDraft = {
    frequency: 'weekly',
    amount: 1000,
    schoolDays: [1, 2, 3, 4, 5],
    fixedCosts: 130,
    payWeekday: 1,
    payDay: 15,
    coverDays: 7,
    alreadySpent: 0,
  };

  it('returns null before a frequency is chosen', () => {
    expect(buildSettings({ ...draft, frequency: null }, '2026-10-28')).toBeNull();
  });

  it('weekly keeps the pay weekday only', () => {
    expect(buildSettings(draft, '2026-10-28')).toEqual({
      frequency: 'weekly',
      amount: 1000,
      schoolDays: [1, 2, 3, 4, 5],
      fixedCosts: 130,
      payWeekday: 1,
    });
  });

  it('monthly keeps the pay day only', () => {
    expect(buildSettings({ ...draft, frequency: 'monthly' }, '2026-10-28')).toMatchObject({ payDay: 15 });
  });

  it('irregular starts today and covers the chosen days', () => {
    expect(buildSettings({ ...draft, frequency: 'irregular', coverDays: 5 }, '2026-10-28')).toMatchObject({
      receivedOn: '2026-10-28',
      coverDays: 5,
    });
  });

  it('weekly and monthly remember money already spent, with the day of setup', () => {
    expect(buildSettings({ ...draft, alreadySpent: 300 }, '2026-10-28')).toMatchObject({ startingSpent: 300, startedOn: '2026-10-28' });
    expect(buildSettings({ ...draft, frequency: 'monthly', alreadySpent: 300 }, '2026-10-28')).toMatchObject({ startingSpent: 300 });
  });

  it('daily and irregular ignore already-spent', () => {
    expect(buildSettings({ ...draft, frequency: 'daily', alreadySpent: 300 }, '2026-10-28')).not.toHaveProperty('startingSpent');
    expect(buildSettings({ ...draft, frequency: 'irregular', alreadySpent: 300 }, '2026-10-28')).not.toHaveProperty('startingSpent');
  });

  it('daily keeps the chosen allowance days', () => {
    expect(buildSettings({ ...draft, frequency: 'daily' }, '2026-10-28')?.schoolDays).toEqual(draft.schoolDays);
  });

  it('irregular keeps its original start date while editing the same allowance', () => {
    const edited = { ...draft, frequency: 'irregular' as const, originalFrequency: 'irregular' as const, receivedOn: '2026-10-20' };
    expect(buildSettings(edited, '2026-10-28')?.receivedOn).toBe('2026-10-20');
  });

  it('irregular starts today when switched from another frequency or newly set up', () => {
    const switched = { ...draft, frequency: 'irregular' as const, originalFrequency: 'weekly' as const, receivedOn: '2026-10-20' };
    expect(buildSettings(switched, '2026-10-28')?.receivedOn).toBe('2026-10-28');
  });
});
