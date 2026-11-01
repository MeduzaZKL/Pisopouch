import { usePalette } from '@/theme/usePalette';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { AmountSlider } from '@/components/ui/AmountSlider';
import { AppText } from '@/components/ui/AppText';
import { getSafeToSpend } from '@/features/budget';
import { extrudedShadow } from '@/theme';
import { formatPeso } from '@/utils/currency';
import { tapHaptic } from '@/utils/haptics';

interface Props {
  limit: number;
  spentToday: number;
  onLog: (amount: number) => void;
}

const STEP = 5;

/** "What if I spend ₱X?" Drag, see what is left today before logging anything. Nothing is saved until Log it. */
export function WhatIfCard({ limit, spentToday, onLog }: Props) {
  const palette = usePalette();
  const max = Math.max(100, Math.ceil((limit + 50) / STEP) * STEP);
  const [amount, setAmount] = useState(0);
  const value = Math.min(amount, max);
  const after = getSafeToSpend(limit, spentToday + value);
  const color = after.level === 'over' ? palette.red : after.level === 'ok' ? palette.teal : palette.ink;
  const message =
    value === 0
      ? `You have ${formatPeso(Math.max(0, limit - spentToday))} left today. Drag to try an amount.`
      : after.level === 'over'
        ? `${formatPeso(-after.left)} over today's number. Tomorrow's number would adjust.`
        : `${formatPeso(after.left)} would be left today.`;

  const nudge = (d: number) => {
    tapHaptic();
    setAmount(Math.min(max, Math.max(0, value + d)));
  };

  return (
    <View style={{ backgroundColor: palette.card, borderRadius: 22, padding: 16, gap: 8, boxShadow: extrudedShadow('md') }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <AppText variant="heading" accessibilityRole="header">
          What if I spend…
        </AppText>
        <AppText variant="title" numeric>
          {formatPeso(value)}
        </AppText>
      </View>
      <AmountSlider value={value} max={max} step={STEP} onChange={setAmount} label="Amount to try" />
      <View accessibilityLiveRegion="polite">
        <AppText variant="caption" style={{ color }}>
          {message}
        </AppText>
      </View>
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
        <Step label="Less" onPress={() => nudge(-STEP)} text="−5" />
        <Step label="More" onPress={() => nudge(STEP)} text="+5" />
        <View style={{ flex: 1 }} />
        <Pressable
          disabled={value === 0}
          onPress={() => {
            onLog(value);
            setAmount(0);
          }}
          accessibilityRole="button"
          accessibilityLabel={`Log ${formatPeso(value)}`}
          style={{ minHeight: 44, paddingHorizontal: 18, borderRadius: 22, justifyContent: 'center', backgroundColor: value === 0 ? palette.base : palette.accent }}
        >
          <AppText variant="label" tone={value === 0 ? 'muted' : 'onAccent'}>
            Log it
          </AppText>
        </Pressable>
      </View>
    </View>
  );
}

function Step({ label, text, onPress }: { label: string; text: string; onPress: () => void }) {
  const palette = usePalette();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label} ${STEP} pesos`}
      style={{ minHeight: 44, minWidth: 48, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.base }}
    >
      <AppText variant="label">{text}</AppText>
    </Pressable>
  );
}
