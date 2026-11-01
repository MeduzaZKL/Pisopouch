import { usePalette } from '@/theme/usePalette';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NeuButton, NeuKeypad, NeuPressable } from '@/components/neu';
import { AmountDisplay } from '@/components/onboarding/AmountDisplay';
import { AppText } from '@/components/ui/AppText';
import { amountToText, applyKey, textToAmount } from '@/features/onboarding/amountInput';
import { layout } from '@/theme';
import { formatPeso } from '@/utils/currency';

interface Props {
  /** The current goal, or null when none is set yet. */
  current: number | null;
  onSave: (amount: number) => void;
  onClear: () => void;
  onClose: () => void;
}

/** Bottom sheet for the savings goal. Same keypad as every other amount in the app. */
export function SavingsGoalSheet({ current, onSave, onClear, onClose }: Props) {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const [amount, setAmount] = useState(current ? Math.round(current) : 0);

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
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
            paddingHorizontal: layout.screenPadding,
            paddingTop: 20,
            paddingBottom: insets.bottom + 16,
            gap: 16,
            width: '100%',
            maxWidth: 520,
            alignSelf: 'center',
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View
                style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: palette.accentSoft, alignItems: 'center', justifyContent: 'center' }}
              >
                <Ionicons name="flag" size={21} color={palette.accent} />
              </View>
              <AppText variant="title" accessibilityRole="header">
                Savings goal
              </AppText>
            </View>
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

          <AmountDisplay compact value={amount} caption="how much do you want to save?" />
          <NeuKeypad keyHeight={46} onKey={(key) => setAmount(textToAmount(applyKey(amountToText(amount), key, 6)))} />

          <NeuButton
            label={amount > 0 ? `Save ${formatPeso(amount)} goal` : 'Enter an amount'}
            disabled={amount <= 0}
            onPress={() => onSave(amount)}
          />
          {current !== null && <NeuButton variant="secondary" label="Remove goal" onPress={onClear} />}
        </Pressable>
      </Pressable>
    </Modal>
  );
}
