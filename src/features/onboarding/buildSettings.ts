import type { OnboardingDraft } from '@/store/onboardingStore';
import type { AllowanceSettings, DateKey } from '@/types';

/** Weekly and monthly only: money already gone from the current period. Omitted when zero. */
function spentSoFar(draft: OnboardingDraft, today: DateKey): Pick<AllowanceSettings, 'startingSpent' | 'startedOn'> {
  return draft.alreadySpent > 0 ? { startingSpent: draft.alreadySpent, startedOn: today } : {};
}

/** Turns the onboarding draft into the settings the budget logic understands. Null until a frequency is chosen. */
export function buildSettings(draft: OnboardingDraft, today: DateKey): AllowanceSettings | null {
  const { frequency } = draft;
  if (!frequency) return null;

  const base = {
    frequency,
    amount: draft.amount,
    schoolDays: draft.schoolDays,
    fixedCosts: draft.fixedCosts,
  };

  switch (frequency) {
    case 'daily':
      return base;
    case 'weekly':
      return { ...base, payWeekday: draft.payWeekday, ...spentSoFar(draft, today) };
    case 'monthly':
      return { ...base, payDay: draft.payDay, ...spentSoFar(draft, today) };
    case 'irregular':
      return {
        ...base,
        receivedOn: draft.originalFrequency === 'irregular' && draft.receivedOn ? draft.receivedOn : today,
        coverDays: draft.coverDays,
        ...(draft.originalFrequency === 'irregular' ? {
          absorbedIncomeIds: draft.absorbedIncomeIds,
          preTopUpExpenseIds: draft.preTopUpExpenseIds,
        } : {}),
      };
  }
}
