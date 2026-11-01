import { create } from 'zustand';

import { effectiveStartingSpent } from '@/features/budget/startingSpent';
import type { AllowanceFrequency, AllowanceSettings, DateKey, Weekday } from '@/types';

/** What the student has entered so far. Lives only in memory until onboarding finishes. */
export interface OnboardingDraft {
  frequency: AllowanceFrequency | null;
  amount: number;
  schoolDays: Weekday[];
  fixedCosts: number;
  payWeekday: Weekday;
  payDay: number;
  coverDays: number;
  /** Original irregular-period start, retained while editing the same allowance. */
  receivedOn?: DateKey | null;
  /** Original frequency; cleared if the user switches to another frequency. */
  originalFrequency?: AllowanceFrequency | null;
  absorbedIncomeIds?: string[];
  preTopUpExpenseIds?: string[];
  /** Weekly and monthly: pesos of this period's allowance already spent before setup. */
  alreadySpent: number;
}

interface OnboardingActions {
  /** 'setup' is first-run onboarding. 'edit' is changing an existing allowance from Settings. */
  mode: 'setup' | 'edit';
  /** Fills the draft from saved settings and switches to edit mode. */
  loadFrom: (settings: AllowanceSettings, today: DateKey) => void;
  setAlreadySpent: (amount: number) => void;
  setFrequency: (frequency: AllowanceFrequency) => void;
  setAmount: (amount: number) => void;
  toggleSchoolDay: (day: Weekday) => void;
  setFixedCosts: (amount: number) => void;
  setPayWeekday: (day: Weekday) => void;
  setPayDay: (day: number) => void;
  setCoverDays: (days: number) => void;
  reset: () => void;
}

const INITIAL: OnboardingDraft = {
  frequency: null,
  amount: 0,
  schoolDays: [1, 2, 3, 4, 5],
  fixedCosts: 0,
  payWeekday: 1,
  payDay: 15,
  coverDays: 7,
  receivedOn: null,
  originalFrequency: null,
  absorbedIncomeIds: [],
  preTopUpExpenseIds: [],
  alreadySpent: 0,
};

export const useOnboardingStore = create<OnboardingDraft & OnboardingActions>()((set) => ({
  ...INITIAL,
  mode: 'setup',
  loadFrom: (settings, today) =>
    set({
      mode: 'edit',
      frequency: settings.frequency,
      originalFrequency: settings.frequency,
      absorbedIncomeIds: settings.absorbedIncomeIds ?? [],
      preTopUpExpenseIds: settings.preTopUpExpenseIds ?? [],
      amount: settings.amount,
      schoolDays: settings.schoolDays.length > 0 ? settings.schoolDays : INITIAL.schoolDays,
      fixedCosts: settings.fixedCosts,
      payWeekday: settings.payWeekday ?? INITIAL.payWeekday,
      payDay: settings.payDay ?? INITIAL.payDay,
      coverDays: settings.coverDays ?? INITIAL.coverDays,
      receivedOn: settings.receivedOn ?? null,
      alreadySpent: effectiveStartingSpent(settings, today),
    }),
  setAlreadySpent: (alreadySpent) => set({ alreadySpent }),
  // Changing frequency invalidates everything typed after it, so start over from there.
  setFrequency: (frequency) => set((s) => (s.frequency === frequency ? s : { ...INITIAL, frequency })),
  setAmount: (amount) => set({ amount }),
  toggleSchoolDay: (day) =>
    set((s) => ({
      schoolDays: s.schoolDays.includes(day)
        ? s.schoolDays.filter((d) => d !== day)
        : [...s.schoolDays, day].sort((a, b) => a - b),
    })),
  setFixedCosts: (fixedCosts) => set({ fixedCosts }),
  setPayWeekday: (payWeekday) => set({ payWeekday }),
  setPayDay: (payDay) => set({ payDay }),
  setCoverDays: (coverDays) => set({ coverDays }),
  reset: () => set({ ...INITIAL, mode: 'setup' }),
}));
