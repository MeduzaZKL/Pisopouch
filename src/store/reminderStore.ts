import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { Weekday } from '@/types';

import { useHydrated } from './useHydrated';

export interface ReminderSettings {
  enabled: boolean;
  /** 0-23, local time. */
  hour: number;
  /** 0 or 30. */
  minute: number;
  days: Weekday[];
}

interface ReminderState extends ReminderSettings {
  set: (patch: Partial<ReminderSettings>) => void;
  reset: () => void;
}

const INITIAL: ReminderSettings = { enabled: false, hour: 19, minute: 0, days: [1, 2, 3, 4, 5] };

export const useReminderStore = create<ReminderState>()(
  persist(
    (set) => ({
      ...INITIAL,
      set: (patch) => set(patch),
      reset: () => set({ ...INITIAL }),
    }),
    { name: 'pisopouch-reminder', version: 1, storage: createJSONStorage(() => AsyncStorage) },
  ),
);

export const useReminderHydrated = (): boolean => useHydrated(useReminderStore);
