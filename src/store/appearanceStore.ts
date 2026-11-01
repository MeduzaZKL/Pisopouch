import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { useHydrated } from './useHydrated';

interface AppearanceState {
  darkMode: boolean;
  setDarkMode: (darkMode: boolean) => void;
}

export const useAppearanceStore = create<AppearanceState>()(
  persist(
    (set) => ({ darkMode: false, setDarkMode: (darkMode) => set({ darkMode }) }),
    { name: 'pisopouch-appearance', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

export const useAppearanceHydrated = () => useHydrated(useAppearanceStore);
