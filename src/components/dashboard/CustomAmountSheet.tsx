import { usePalette } from '@/theme/usePalette';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NeuButton, NeuChip, NeuKeypad, NeuPressable } from '@/components/neu';
import { AmountDisplay } from '@/components/onboarding/AmountDisplay';
import { AppText } from '@/components/ui/AppText';
import { CATEGORIES, SUGGESTION_CATEGORY } from '@/features/expenses/categories';
import { amountToText, applyKey, textToAmount } from '@/features/onboarding/amountInput';
import { addDays } from '@/utils/dates';
import { useToday } from '@/utils/useToday';
import type { Expense, ExpenseCategory } from '@/types';
import { layout } from '@/theme';

const MAX_LABEL = 30;
const SUGGESTIONS = Object.keys(SUGGESTION_CATEGORY);

interface Props {
  visible: boolean;
  initial?: Expense;
  allowDate?: boolean;
  onClose: () => void;
  /** `label` is what the person typed, trimmed; it may be empty. */
  onLog: (amount: number, label: string, category: ExpenseCategory, dateKey?: string) => void;
}

/** Bottom sheet for amounts that don't have a tile. Same single action: type it, tap Log. */
export function CustomAmountSheet({ visible, onClose, onLog, initial, allowDate = false }: Props) {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const today = useToday();
  const [dateKey, setDateKey] = useState(initial?.dateKey ?? today);
  const [amount, setAmount] = useState(initial?.amount ?? 0);
  const [label, setLabel] = useState(initial?.label ?? '');
  const [category, setCategory] = useState<ExpenseCategory>(initial?.category ?? 'other');

  const reset = () => {
    setAmount(0);
    setLabel('');
    setCategory('other');
  };

  const close = () => {
    reset();
    onClose();
  };

  const log = () => {
    if (amount <= 0) return;
    onLog(amount, label.trim(), category, allowDate ? dateKey : undefined);
    reset();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={close}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <Pressable
        accessibilityLabel="Close"
        onPress={close}
        style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(16, 19, 25, 0.35)' }}
      >
        {/* Swallow taps inside the sheet so they don't close it. */}
        <Pressable
          accessible={false}
          style={{
            backgroundColor: palette.card,
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            paddingHorizontal: layout.screenPadding - 4,
            paddingTop: 20,
            paddingBottom: insets.bottom + 16,
            maxHeight: '94%',
            width: '100%',
            maxWidth: 520,
            alignSelf: 'center',
          }}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            bounces={false}
            contentContainerStyle={{ gap: 16, padding: 4 }}
          >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <AppText variant="title" accessibilityRole="header">
              {initial ? 'Edit expense' : 'Add expense'}
            </AppText>
            <NeuPressable
              onPress={close}
              size="sm"
              radius={24}
              accessibilityLabel="Close"
              style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}
            >
              <Ionicons name="close" size={22} color={palette.ink} />
            </NeuPressable>
          </View>

          <View style={{ gap: 8 }}>
            <AppText variant="label">What was it for? (optional)</AppText>
            <TextInput
              value={label}
              onChangeText={setLabel}
              maxLength={MAX_LABEL}
              placeholder="e.g. School project, Medicine, Gift"
              placeholderTextColor={palette.inkSoft}
              returnKeyType="done"
              accessibilityLabel="What was this expense for? Optional"
              style={{
                minHeight: layout.minTouchTarget,
                paddingHorizontal: 16,
                borderRadius: 16,
                backgroundColor: palette.base,
                color: palette.ink,
                fontSize: 16,
                fontFamily: 'Nunito_600SemiBold',
                outlineStyle: 'none',
              } as object}
            />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 8, padding: 4 }}>
              {SUGGESTIONS.map((s) => (
                <NeuChip
                  key={s}
                  label={s}
                  selected={label === s}
                  onPress={() => {
                    setLabel(label === s ? '' : s);
                    if (label !== s) setCategory(SUGGESTION_CATEGORY[s]);
                  }}
                />
              ))}
            </ScrollView>
          </View>

          <View style={{ gap: 8 }}>
            <AppText variant="label">Category</AppText>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 4 }}>
              {CATEGORIES.map((c) => (
                <NeuChip key={c.id} label={c.label} selected={category === c.id} onPress={() => setCategory(c.id)} />
              ))}
            </View>
          </View>

          {allowDate && <View style={{ gap: 8 }}>
            <AppText variant="label">Expense date: {dateKey}</AppText>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <NeuChip label="Previous day" onPress={() => setDateKey(addDays(dateKey, -1))} />
              <NeuChip label="Next day" onPress={() => setDateKey(dateKey < today ? addDays(dateKey, 1) : today)} />
              <NeuChip label="Today" onPress={() => setDateKey(today)} />
            </View>
          </View>}
          <AmountDisplay compact value={amount} caption="amount" />
          <NeuKeypad keyHeight={46} onKey={(key) => setAmount(textToAmount(applyKey(amountToText(amount), key, 5)))} />
          <NeuButton label={amount > 0 ? `${initial ? 'Save' : 'Log'} ${amount.toLocaleString('en-US')} pesos${label.trim() ? ` for ${label.trim()}` : ''}` : 'Enter an amount'} disabled={amount <= 0} onPress={log} />
          </ScrollView>
        </Pressable>
      </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}
