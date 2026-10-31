import type { AllowanceFrequency } from '@/types';

export type StepId = 'frequency' | 'amount' | 'timing' | 'school-days' | 'fixed-costs' | 'spent-so-far' | 'summary';

/**
 * Daily allowances skip "when does it arrive", but still ask which days the money comes: no classes
 * usually means no allowance.
 * Irregular top-ups start today, so nothing is spent yet. Weekly and monthly allowances can be
 * set up mid-period, so they also ask how much is already gone.
 */
export function getSteps(frequency: AllowanceFrequency | null): StepId[] {
  if (frequency === 'daily') return ['frequency', 'amount', 'school-days', 'fixed-costs', 'summary'];
  if (frequency === 'weekly' || frequency === 'monthly')
    return ['frequency', 'amount', 'timing', 'school-days', 'fixed-costs', 'spent-so-far', 'summary'];
  return ['frequency', 'amount', 'timing', 'school-days', 'fixed-costs', 'summary'];
}

export function getNextStep(current: StepId, frequency: AllowanceFrequency | null): StepId | null {
  const steps = getSteps(frequency);
  const index = steps.indexOf(current);
  return index >= 0 && index < steps.length - 1 ? steps[index + 1] : null;
}

/** Route for a step. Route groups like (onboarding) are not part of the URL. */
export function stepHref(step: StepId) {
  switch (step) {
    case 'frequency':
      return '/frequency';
    case 'amount':
      return '/amount';
    case 'timing':
      return '/timing';
    case 'school-days':
      return '/school-days';
    case 'fixed-costs':
      return '/fixed-costs';
    case 'spent-so-far':
      return '/spent-so-far';
    case 'summary':
      return '/summary';
  }
}
