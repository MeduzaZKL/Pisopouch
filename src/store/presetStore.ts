import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { useHydrated } from './useHydrated';

interface PresetState {
  /** Prices the user changed, by preset id. A preset not listed here uses its default price. */
  amounts: Record<string, number>;
  setAmount: (id: string, amount: number) => void;
  resetAmount: (id: string) => void;
  resetAll: () => void;
}

export const usePresetStore = create<PresetState>()(
  persist(
    (set) => ({
      amounts: {},
      setAmount: (id, amount) => set((s) => ({ amounts: { ...s.amounts, [id]: Math.trunc(amount) } })),
      resetAmount: (id) =>
        set((s) => {
          const { [id]: _removed, ...rest } = s.amounts;
          return { amounts: rest };
        }),
      resetAll: () => set({ amounts: {} }),
    }),
    {
      name: 'pisopouch-presets',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

export const usePresetsHydrated = (): boolean => useHydrated(usePresetStore);
