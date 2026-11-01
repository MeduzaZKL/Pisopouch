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
  dateKey?: string;
}

interface ExpenseState {
  /** Newest first. */
  expenses: Expense[];
  zeroSpendDays: string[];
  toggleZeroSpend: (day: string) => void;
  updateExpense: (id: string, input: NewExpense) => void;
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
      zeroSpendDays: [],
      toggleZeroSpend: (day) => set((s) => {
        if (s.zeroSpendDays.includes(day)) {
          return { zeroSpendDays: s.zeroSpendDays.filter((d) => d !== day) };
        }
        if (s.expenses.some((e) => e.dateKey === day)) return s;
        return { zeroSpendDays: [...s.zeroSpendDays, day] };
      }),
      updateExpense: (id, input) => set((s) => ({
        expenses: s.expenses.map((e) => e.id === id ? { ...e, ...input, dateKey: input.dateKey ?? e.dateKey } : e),
        zeroSpendDays: s.zeroSpendDays.filter((d) => d !== (input.dateKey ?? s.expenses.find((e) => e.id === id)?.dateKey)),
      })),
      addExpense: (input) => {
        const createdAt = Date.now();
        const expense: Expense = { id: makeId(), ...input, createdAt, dateKey: input.dateKey ?? toDateKey(new Date(createdAt)) };
        set((state) => ({ expenses: [expense, ...state.expenses], zeroSpendDays: state.zeroSpendDays.filter((d) => d !== expense.dateKey) }));
        return expense;
      },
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
