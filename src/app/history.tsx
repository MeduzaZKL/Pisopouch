import { usePalette } from '@/theme/usePalette';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CustomAmountSheet } from '@/components/dashboard/CustomAmountSheet';
import { NeuButton, NeuChip } from '@/components/neu';
import { AppText } from '@/components/ui/AppText';
import { useExpenseStore, useExpensesHydrated } from '@/store/expenseStore';
import { categoryInfo } from '@/features/expenses/categories';
import { layout } from '@/theme';
import { formatPeso } from '@/utils/currency';
import { addDays } from '@/utils/dates';
import { useToday } from '@/utils/useToday';
import type { Expense } from '@/types';

export default function HistoryScreen() {
  const palette = usePalette();
  const today = useToday();
  const hydrated = useExpensesHydrated();
  const expenses = useExpenseStore((s) => s.expenses);
  const addExpense = useExpenseStore((s) => s.addExpense);
  const updateExpense = useExpenseStore((s) => s.updateExpense);
  const removeExpense = useExpenseStore((s) => s.removeExpense);
  const [query, setQuery] = useState('');
  const [range, setRange] = useState(0);
  const [editor, setEditor] = useState<Expense | 'new' | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const filtered = useMemo(() => expenses.filter((e) =>
    (!range || e.dateKey >= addDays(today, 1 - range)) && e.dateKey <= today &&
    (e.label + ' ' + e.dateKey + ' ' + categoryInfo(e.category ?? 'other').label).toLowerCase().includes(query.toLowerCase())
  ).sort((a, b) => b.dateKey.localeCompare(a.dateKey) || b.createdAt - a.createdAt), [expenses, range, today, query]);
  if (!hydrated) return null;
  return <SafeAreaView style={{ flex: 1, backgroundColor: palette.base }}>
    <FlatList data={filtered} keyExtractor={(e) => e.id} keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ padding: layout.screenPadding, gap: 12, paddingBottom: 40 }}
      ListHeaderComponent={<View style={{ gap: 14, marginBottom: 8 }}>
        <NeuButton variant="secondary" label="Back" onPress={() => router.canGoBack() ? router.back() : router.replace('/home')} />
        <AppText variant="title">Expense history</AppText>
        <NeuButton label="Add expense" onPress={() => setEditor('new')} />
        <TextInput value={query} onChangeText={setQuery} placeholder="Search label, category, or YYYY-MM-DD" accessibilityLabel="Search expenses" placeholderTextColor={palette.inkSoft} style={{ minHeight: 48, padding: 12, backgroundColor: palette.card, color: palette.ink, borderRadius: 12 }} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {[0, 7, 30].map((days) => <NeuChip key={days} label={days ? 'Last ' + days + ' days' : 'All time'} selected={range === days} onPress={() => setRange(days)} />)}
        </View>
        <AppText variant="caption">{filtered.length} expenses · {formatPeso(filtered.reduce((sum, e) => sum + e.amount, 0))}</AppText>
      </View>}
      ListEmptyComponent={<AppText tone="muted">No expenses match this view.</AppText>}
      renderItem={({ item }) => <View style={{ backgroundColor: palette.card, borderRadius: 18, padding: 16, gap: 10 }}>
        <Pressable accessibilityRole="button" accessibilityLabel={'Edit ' + item.label} onPress={() => setEditor(item)} style={{ minHeight: 48, gap: 4 }}>
          <AppText variant="heading">{item.label} · {formatPeso(item.amount)}</AppText>
          <AppText tone="muted" variant="caption">{item.dateKey} · {categoryInfo(item.category ?? 'other').label} · Tap to edit</AppText>
        </Pressable>
        {confirmDelete === item.id ? <View style={{ gap: 8 }}>
          <AppText>Delete this expense?</AppText>
          <NeuButton label="Delete expense" onPress={() => { removeExpense(item.id); setConfirmDelete(null); }} />
          <NeuButton variant="secondary" label="Cancel" onPress={() => setConfirmDelete(null)} />
        </View> : <NeuChip label="Delete" onPress={() => setConfirmDelete(item.id)} />}
      </View>} />
    {editor !== null && <CustomAmountSheet key={editor === 'new' ? 'new' : editor.id} visible allowDate initial={editor === 'new' ? undefined : editor} onClose={() => setEditor(null)} onLog={(amount, label, category, dateKey) => {
      const input = { amount, label: label || 'Other', category, dateKey };
      if (editor === 'new') addExpense(input); else updateExpense(editor.id, input);
      setEditor(null);
    }} />}
  </SafeAreaView>;
}
