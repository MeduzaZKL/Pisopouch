import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { AllowanceSettings } from '@/types';

import { useHydrated } from './useHydrated';

interface SettingsState {
  /** null until onboarding is finished. */
  settings: AllowanceSettings | null;
  savingsGoal: number | null;
  saveSettings: (settings: AllowanceSettings) => void;
  saveSavingsGoal: (amount: number | null) => void;
  clearSettings: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      settings: null,
      savingsGoal: null,
      saveSettings: (settings) => set({ settings }),
      saveSavingsGoal: (amount) => set({ savingsGoal: amount }),
      clearSettings: () => set({ settings: null, savingsGoal: null }),
    }),
    {
      name: 'pisopouch-settings',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

/** True once saved settings have been read from disk. Wait for it before deciding where to route. */
export const useSettingsHydrated = (): boolean => useHydrated(useSettingsStore);
