import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { AllowanceEntry, DateKey } from '@/types';

import { useHydrated } from './useHydrated';

interface WalletState {
  /** Money the person recorded as received, newest day first. */
  entries: AllowanceEntry[];
  addEntry: (input: { amount: number; note: string; dateKey: DateKey; budgetEffect?: AllowanceEntry['budgetEffect'] }) => AllowanceEntry;
  /** Fix the amount, note or day of an entry. */
  updateEntry: (id: string, input: { amount: number; note: string; dateKey: DateKey; budgetEffect?: AllowanceEntry['budgetEffect'] }) => void;
  removeEntry: (id: string) => void;
  clearEntries: () => void;
}

const makeId = (): string => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export const useWalletStore = create<WalletState>()(
  persist(
    (set) => ({
      entries: [],
      addEntry: (input) => {
        const entry: AllowanceEntry = { id: makeId(), createdAt: Date.now(), ...input };
        set((s) => ({
          entries: [entry, ...s.entries].sort((a, b) => (a.dateKey === b.dateKey ? b.createdAt - a.createdAt : a.dateKey < b.dateKey ? 1 : -1)),
        }));
        return entry;
      },
      updateEntry: (id, input) =>
        set((s) => ({
          entries: s.entries
            .map((e) => (e.id === id ? { ...e, ...input } : e))
            .sort((a, b) => (a.dateKey === b.dateKey ? b.createdAt - a.createdAt : a.dateKey < b.dateKey ? 1 : -1)),
        })),
      removeEntry: (id) => set((s) => ({ entries: s.entries.filter((e) => e.id !== id) })),
      clearEntries: () => set({ entries: [] }),
    }),
    { name: 'pisopouch-wallet', version: 1, storage: createJSONStorage(() => AsyncStorage) },
  ),
);

export const useWalletHydrated = (): boolean => useHydrated(useWalletStore);
