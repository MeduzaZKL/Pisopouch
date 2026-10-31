import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { TOUR_STEPS } from '@/features/tour/steps';

import { useHydrated } from './useHydrated';

interface TutorialState {
  /** The wake-up welcome has been seen. */
  welcomed: boolean;
  /** The guided tour was finished or skipped. */
  tourDone: boolean;
  /** Current tour step, or null when no tour is showing. Not saved: closing the app ends the tour. */
  step: number | null;
  setWelcomed: () => void;
  startTour: () => void;
  goTo: (step: number) => void;
  finishTour: () => void;
  /** Used by "Replay tutorial" in Settings. */
  restartTour: () => void;
  reset: () => void;
}

export const useTutorialStore = create<TutorialState>()(
  persist(
    (set) => ({
      welcomed: false,
      tourDone: false,
      step: null,
      setWelcomed: () => set({ welcomed: true }),
      startTour: () => set({ step: 0 }),
      goTo: (step) => set({ step }),
      finishTour: () => set({ tourDone: true, step: null }),
      restartTour: () => set({ tourDone: false, step: 0 }),
      reset: () => set({ welcomed: false, tourDone: false, step: null }),
    }),
    {
      name: 'pisopouch-tutorial',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ welcomed: s.welcomed, tourDone: s.tourDone }),
    },
  ),
);

export const useTutorialHydrated = (): boolean => useHydrated(useTutorialStore);

/** Id of the tour step on screen ('limit', 'log', 'streak', 'wallet', 'stats', 'done'), or null. Screens use it to pulse what to tap. */
export const useCurrentStep = (): string | null => useTutorialStore((s) => (s.step === null ? null : (TOUR_STEPS[s.step]?.id ?? null)));
