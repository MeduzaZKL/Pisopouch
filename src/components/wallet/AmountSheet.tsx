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
  title: string;
  caption: string;
  initial: number;
  /** Zero is a valid answer (no fixed costs, nothing spent yet). */
  allowZero?: boolean;
  /** A reason the typed amount can't be saved. Shown instead of the Save button. */
  problem?: (amount: number) => string | null;
  onSave: (amount: number) => void;
  onClose: () => void;
}

/** Bottom sheet with a keypad for changing one number. Mount it fresh each time so it starts from `initial`. */
export function AmountSheet({ title, caption, initial, allowZero = true, problem, onSave, onClose }: Props) {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const [amount, setAmount] = useState(initial);
  const issue = problem?.(amount) ?? null;
  const blocked = issue !== null || (!allowZero && amount <= 0);

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <Pressable accessibilityLabel="Close" onPress={onClose} style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(16, 19, 25, 0.35)' }}>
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
            <AppText variant="title" accessibilityRole="header" style={{ flex: 1 }}>
              {title}
            </AppText>
            <NeuPressable onPress={onClose} size="sm" radius={24} accessibilityLabel="Close" style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="close" size={22} color={palette.ink} />
            </NeuPressable>
          </View>
          <AmountDisplay compact value={amount} caption={caption} />
          {issue && (
            <AppText variant="label" style={{ color: palette.red }} accessibilityLiveRegion="polite">
              {issue}
            </AppText>
          )}
          <NeuKeypad keyHeight={46} onKey={(key) => setAmount(textToAmount(applyKey(amountToText(amount), key, 5)))} />
          <NeuButton label={`Save ${formatPeso(amount)}`} disabled={blocked} onPress={() => onSave(amount)} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}
