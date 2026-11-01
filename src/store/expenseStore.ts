import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { DateKey, Expense, ExpenseCategory } from '@/types';
import { toDateKey } from '@/utils/dates';

import { useHydrated } from './useHydrated';

export interface NewExpense {
  label: string;
  amount: number;
  presetId?: string;
  category?: ExpenseCategory;
  dateKey?: DateKey;
}

interface ExpenseState {
  /** Newest first. */
  expenses: Expense[];
  zeroSpendDays: DateKey[];
  /** Logs an expense immediately and returns it, so the caller can offer Undo. */
  addExpense: (input: NewExpense) => Expense;
  updateExpense: (id: string, input: NewExpense) => void;
  toggleZeroSpend: (dateKey: DateKey) => void;
  removeExpense: (id: string) => void;
  clearExpenses: () => void;
}

const makeId = (): string => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export const useExpenseStore = create<ExpenseState>()(
  persist(
    (set) => ({
      expenses: [],
      zeroSpendDays: [],
      addExpense: (input) => {
        const createdAt = Date.now();
        const expense: Expense = { id: makeId(), ...input, createdAt, dateKey: input.dateKey ?? toDateKey(new Date(createdAt)) };
        set((state) => ({ expenses: [expense, ...state.expenses], zeroSpendDays: state.zeroSpendDays.filter((day) => day !== expense.dateKey) }));
        return expense;
      },
      updateExpense: (id, input) => set((state) => {
        const original = state.expenses.find((e) => e.id === id);
        if (!original) return state;
        const dateKey = input.dateKey ?? original.dateKey;
        return {
          expenses: state.expenses.map((e) => e.id === id ? { ...e, ...input, dateKey } : e),
          zeroSpendDays: state.zeroSpendDays.filter((day) => day !== dateKey),
        };
      }),
      toggleZeroSpend: (dateKey) => set((state) => ({
        zeroSpendDays: state.zeroSpendDays.includes(dateKey)
          ? state.zeroSpendDays.filter((day) => day !== dateKey)
          : state.expenses.some((e) => e.dateKey === dateKey) ? state.zeroSpendDays : [...state.zeroSpendDays, dateKey],
      })),
      removeExpense: (id) => set((state) => ({ expenses: state.expenses.filter((e) => e.id !== id) })),
      clearExpenses: () => set({ expenses: [], zeroSpendDays: [] }),
    }),
    {
      name: 'pisopouch-expenses',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

export const useExpensesHydrated = (): boolean => useHydrated(useExpenseStore);
