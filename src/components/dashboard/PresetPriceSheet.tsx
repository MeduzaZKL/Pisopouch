import { usePalette } from '@/theme/usePalette';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NeuButton, NeuKeypad, NeuPressable } from '@/components/neu';
import { AmountDisplay } from '@/components/onboarding/AmountDisplay';
import { AppText } from '@/components/ui/AppText';
import type { Preset } from '@/features/expenses/presets';
import { DEFAULT_PRESETS } from '@/features/expenses/presets';
import { amountToText, applyKey, textToAmount } from '@/features/onboarding/amountInput';
import { layout } from '@/theme';
import { formatPeso } from '@/utils/currency';

interface Props {
  preset: Preset;
  /** Price to go back to. Defaults to the quick-log preset's own default. */
  defaultAmount?: number;
  /** Words under the number. */
  caption?: string;
  onSave: (amount: number) => void;
  onReset: () => void;
  onClose: () => void;
}

/** Bottom sheet to change one tile's price. Mount it with `key={preset.id}` so it starts from that price. */
export function PresetPriceSheet({ preset, defaultAmount: fallback, caption = 'price when you tap this tile', onSave, onReset, onClose }: Props) {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const [amount, setAmount] = useState(preset.amount);
  const defaultAmount = fallback ?? DEFAULT_PRESETS.find((p) => p.id === preset.id)?.amount ?? preset.amount;
  const changed = amount !== preset.amount;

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
                style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: palette.base, alignItems: 'center', justifyContent: 'center' }}
              >
                <Ionicons name={preset.icon} size={22} color={palette.ink} />
              </View>
              <AppText variant="title" accessibilityRole="header">
                {preset.label} price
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

          <AmountDisplay compact value={amount} caption={caption} />
          <NeuKeypad keyHeight={46} onKey={(key) => setAmount(textToAmount(applyKey(amountToText(amount), key, 4)))} />

          <NeuButton
            label={amount > 0 ? `Save ${formatPeso(amount)}` : 'Enter a price'}
            disabled={amount <= 0}
            onPress={() => onSave(amount)}
          />
          {preset.amount !== defaultAmount && (
            <NeuButton variant="secondary" label={`Reset to ${formatPeso(defaultAmount)}`} onPress={onReset} />
          )}
          {changed && amount > 0 && (
            <AppText variant="caption" tone="muted" style={{ textAlign: 'center' }}>
              Past entries keep the price they were logged at.
            </AppText>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}
