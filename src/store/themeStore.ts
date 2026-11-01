import AsyncStorage from '@react-native-async-storage/async-storage';
import { Appearance } from 'react-native';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { applyScheme, currentScheme, type Scheme } from '@/theme/colors';

import { useHydrated } from './useHydrated';

export type ThemeMode = 'light' | 'dark' | 'system';

/** The scheme a mode means right now. "System" follows the phone. */
export const resolveScheme = (mode: ThemeMode, system: string | null | undefined): Scheme =>
  mode === 'system' ? (system === 'dark' ? 'dark' : 'light') : mode;

interface ThemeState {
  mode: ThemeMode;
  /** Bumped every time the colours change, so screens re-render and read the new palette. */
  version: number;
  setMode: (mode: ThemeMode) => void;
  /** Re-reads the mode and the phone's setting, and applies the result. */
  sync: () => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      mode: 'system',
      version: 0,
      setMode: (mode) => {
        applyScheme(resolveScheme(mode, Appearance.getColorScheme()));
        set((s) => ({ mode, version: s.version + 1 }));
      },
      sync: () => {
        applyScheme(resolveScheme(get().mode, Appearance.getColorScheme()));
        set((s) => ({ version: s.version + 1 }));
      },
    }),
    {
      name: 'pisopouch-theme',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ mode: s.mode }),
      onRehydrateStorage: () => (state) => state?.sync(),
    },
  ),
);

export const useThemeHydrated = (): boolean => useHydrated(useThemeStore);

/**
 * Call this at the top of any screen or layout so it re-renders when the theme changes.
 * Returns the scheme in use.
 */
export function useTheme(): Scheme {
  useThemeStore((s) => s.version);
  return currentScheme();
}
