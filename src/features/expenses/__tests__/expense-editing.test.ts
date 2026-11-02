import { useExpenseStore } from '@/store/expenseStore';
jest.mock('@react-native-async-storage/async-storage', () => jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'));
beforeEach(() => useExpenseStore.getState().clearExpenses());
it('editing preserves identity and updates the date, amount, and category', () => {
 const store = useExpenseStore.getState();
 const e = store.addExpense({label:'Lunch',amount:50,dateKey:'2026-10-26'});
 store.updateExpense(e.id,{label:'Fare',amount:20,category:'transport',dateKey:'2026-10-25'});
 expect(useExpenseStore.getState().expenses[0]).toMatchObject({id:e.id,createdAt:e.createdAt,label:'Fare',amount:20,category:'transport',dateKey:'2026-10-25'});
});
it('logging or moving spending onto a check-in date clears the no-spending claim', () => {
 const store = useExpenseStore.getState();
 store.toggleZeroSpend('2026-10-26');
 const e = store.addExpense({label:'Lunch',amount:50,dateKey:'2026-10-26'});
 expect(useExpenseStore.getState().zeroSpendDays).toEqual([]);
 store.toggleZeroSpend('2026-10-25');
 store.updateExpense(e.id,{label:'Lunch',amount:50,dateKey:'2026-10-25'});
 expect(useExpenseStore.getState().zeroSpendDays).toEqual([]);
});
it('check-ins toggle, reject days with expenses, and clear on reset', () => {
 const store = useExpenseStore.getState();
 store.toggleZeroSpend('2026-10-26'); store.toggleZeroSpend('2026-10-26');
 expect(useExpenseStore.getState().zeroSpendDays).toEqual([]);
 store.addExpense({label:'Lunch',amount:50,dateKey:'2026-10-26'});store.toggleZeroSpend('2026-10-26');
 expect(useExpenseStore.getState().zeroSpendDays).toEqual([]);
 store.toggleZeroSpend('2026-10-25');store.clearExpenses();
 expect(useExpenseStore.getState().zeroSpendDays).toEqual([]);
});
