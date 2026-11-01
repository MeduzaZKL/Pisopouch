import { usePalette } from '@/theme/usePalette';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NeuButton, NeuChip, NeuKeypad, NeuPressable } from '@/components/neu';
import { AmountDisplay } from '@/components/onboarding/AmountDisplay';
import { AppText } from '@/components/ui/AppText';
import { amountToText, applyKey, textToAmount } from '@/features/onboarding/amountInput';
import { layout } from '@/theme';
import type { AllowanceEntry, DateKey } from '@/types';
import { addDays, parseDateKey } from '@/utils/dates';
import { formatPeso } from '@/utils/currency';

export const dayText = (key: DateKey): string => {
  const { year, month, day } = parseDateKey(key);
  return new Date(year, month - 1, day).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
};

const NOTES = ['Allowance', 'Top-up', 'Gift', 'Part-time'];

interface Props {
  today: DateKey;
  /** Set when correcting an existing entry. */
  entry?: AllowanceEntry;
  absorbed?: boolean;
  onClose: () => void;
  onSave: (input: { amount: number; note: string; dateKey: DateKey; budgetEffect?: AllowanceEntry['budgetEffect'] }) => void;
}

/** Record money you actually received. It is never worked out from your expenses. */
export function ReceiveSheet({ today, entry, absorbed = false, onClose, onSave }: Props) {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const [budgetEffect, setBudgetEffect] = useState<AllowanceEntry['budgetEffect']>(entry?.budgetEffect ?? (entry ? 'included' : 'extra'));
  const [amount, setAmount] = useState(entry?.amount ?? 0);
  const [note, setNote] = useState(entry ? entry.note : 'Allowance');
  const [dateKey, setDateKey] = useState<DateKey>(entry?.dateKey ?? today);

  const save = () => {
    if (amount <= 0) return;
    onSave({ amount, note: note.trim(), dateKey, budgetEffect });
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <Pressable
          accessibilityLabel="Close"
          onPress={onClose}
          style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(16, 19, 25, 0.35)' }}
        >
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
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} bounces={false} contentContainerStyle={{ gap: 16, padding: 4 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <AppText variant="title" accessibilityRole="header">
                  {entry ? 'Correct entry' : 'Money received'}
                </AppText>
                <NeuPressable
                  onPress={onClose}
                  size="sm"
                  radius={24}
                  accessibilityLabel="Close"
                  style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}
                >
                  <Ionicons name="close" size={22} color={palette.ink} />
                </NeuPressable>
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <NeuPressable
                  onPress={() => setDateKey((d) => addDays(d, -1))}
                  radius={24}
                  size="sm"
                  accessibilityLabel="One day earlier"
                  style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}
                >
                  <Ionicons name="chevron-back" size={20} color={palette.ink} />
                </NeuPressable>
                <View style={{ flex: 1, alignItems: 'center' }} accessibilityLiveRegion="polite">
                  <AppText variant="caption" tone="muted">
                    Received on
                  </AppText>
                  <AppText variant="heading">{dateKey === today ? 'Today' : dayText(dateKey)}</AppText>
                </View>
                <NeuPressable
                  onPress={() => setDateKey((d) => (d < today ? addDays(d, 1) : d))}
                  disabled={dateKey >= today}
                  radius={24}
                  size="sm"
                  accessibilityLabel="One day later"
                  style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}
                >
                  <Ionicons name="chevron-forward" size={20} color={palette.ink} />
                </NeuPressable>
              </View>

              <View style={{ gap: 8 }}>
                <AppText variant="label">Where is it from? (optional)</AppText>
                <TextInput
                  value={note}
                  onChangeText={setNote}
                  maxLength={30}
                  placeholder="e.g. Allowance from Mama"
                  placeholderTextColor={palette.inkSoft}
                  accessibilityLabel="Where is this money from? Optional"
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
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 4 }}>
                  {NOTES.map((n) => (
                    <NeuChip key={n} label={n} selected={note === n} onPress={() => setNote(note === n ? '' : n)} />
                  ))}
                </View>
              </View>

              {absorbed ? <AppText variant="caption" tone="muted">This receipt was already carried into a top-up. Edits update history only.</AppText> : <>
              <AppText variant="label">How should this affect your budget?</AppText>
              <NeuChip label="Extra money — add to budget" selected={budgetEffect === 'extra'} onPress={() => setBudgetEffect('extra')} />
              <NeuChip label="Already included in my allowance" selected={budgetEffect !== 'extra'} onPress={() => setBudgetEffect('included')} />
              <AppText variant="caption" tone="muted">Extra money increases the budget for the period it was received in. Scheduled allowance already in your plan should be marked as included.</AppText>
              </>}
              <AmountDisplay compact value={amount} caption="received" />
              <NeuKeypad keyHeight={46} onKey={(key) => setAmount(textToAmount(applyKey(amountToText(amount), key, 6)))} />
              <NeuButton label={amount > 0 ? (entry ? `Update to ${formatPeso(amount)}` : `Save ${formatPeso(amount)}`) : 'Enter an amount'} disabled={amount <= 0} onPress={save} />
            </ScrollView>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}
