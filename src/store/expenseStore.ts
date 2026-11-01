import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { Expense, ExpenseCategory } from '@/types';
import { toDateKey } from '@/utils/dates';

import { useHydrated } from './useHydrated';

export interface NewExpense {
  label: string;
  amount: number;
  presetId?: string;
  category?: ExpenseCategory;
}

interface ExpenseState {
  /** Newest first. */
  expenses: Expense[];
  /** Logs an expense immediately and returns it, so the caller can offer Undo. */
  addExpense: (input: NewExpense) => Expense;
  removeExpense: (id: string) => void;
  clearExpenses: () => void;
}

const makeId = (): string => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export const useExpenseStore = create<ExpenseState>()(
  persist(
    (set) => ({
      expenses: [],
      addExpense: (input) => {
        const createdAt = Date.now();
        const expense: Expense = { id: makeId(), ...input, createdAt, dateKey: toDateKey(new Date(createdAt)) };
        set((state) => ({ expenses: [expense, ...state.expenses] }));
        return expense;
      },
      removeExpense: (id) => set((state) => ({ expenses: state.expenses.filter((e) => e.id !== id) })),
      clearExpenses: () => set({ expenses: [] }),
    }),
    {
      name: 'pisopouch-expenses',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

export const useExpensesHydrated = (): boolean => useHydrated(useExpenseStore);
