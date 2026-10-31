import { router } from 'expo-router';

import { useOnboardingStore } from '@/store/onboardingStore';

import { getNextStep, stepHref, type StepId } from './steps';

/** Returns a function that moves to the step after `current`, honoring the shorter daily flow. */
export function useGoNext(current: StepId): () => void {
  const frequency = useOnboardingStore((s) => s.frequency);

  return () => {
    const next = getNextStep(current, frequency);
    if (next) router.push(stepHref(next));
  };
}
