import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import Animated, { Easing, FadeInDown, ReduceMotion } from 'react-native-reanimated';

import { LogChip } from '@/components/dashboard/LogChip';
import { LogRipple } from '@/components/dashboard/LogRipple';
import { NeuPressable, useGridCell } from '@/components/neu';
import { AppText } from '@/components/ui/AppText';
import { PulseRing } from '@/components/ui/PulseRing';
import { categoryInfo, PRESET_CATEGORY } from '@/features/expenses/categories';
import { type Preset } from '@/features/expenses/presets';
import { palette, radius } from '@/theme';
import { formatPeso } from '@/utils/currency';

const GAP = 14;
const STAGGER = 40;
const enter = (i: number) =>
  FadeInDown.delay(Math.min(i, 8) * STAGGER)
    .duration(300)
    .easing(Easing.bezier(0.16, 1, 0.3, 1))
    .reduceMotion(ReduceMotion.System);

interface Props {
  presets: Preset[];
  /** While true, tapping a tile edits its price instead of logging it. */
  editing: boolean;
  /** Called the instant a tile is tapped. No confirmation step. */
  onLog: (preset: Preset) => void;
  /** Edit mode tap, or a long press at any time. */
  onEdit: (preset: Preset) => void;
  onOther: () => void;
  /** Preset id the tutorial wants tapped. */
  pulseId?: string | null;
}

/** Quick presets. One tap logs the expense; the tile sinks in and gives a light haptic tap while pressed. */
export function PresetGrid({ presets, editing, onLog, onEdit, onOther, pulseId }: Props) {
  const cell = useGridCell(3, GAP, 130);
  const [flash, setFlash] = useState<{ id: string; n: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  const logWithChip = (preset: Preset) => {
    onLog(preset);
    setFlash((f) => ({ id: preset.id, n: (f?.n ?? 0) + 1 }));
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setFlash(null), 600);
  };
  const tile = { width: cell, height: cell, alignItems: 'center', justifyContent: 'center', gap: 4 } as const;

  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: GAP }}>
      {presets.map((preset, i) => (
        <Animated.View key={preset.id} entering={enter(i)}>
        <NeuPressable
          onPress={() => (editing ? onEdit(preset) : logWithChip(preset))}
          onLongPress={() => onEdit(preset)}
          haptic={!editing}
          radius={radius.lg}
          accessibilityLabel={
            editing ? `Change ${preset.label} price, now ${formatPeso(preset.amount)}` : `Log ${preset.label} ${formatPeso(preset.amount)}`
          }
          accessibilityHint={editing ? undefined : 'Press and hold to change the price'}
          style={tile}
        >
          {pulseId === preset.id && <PulseRing radius={radius.lg} />}
          {flash?.id === preset.id && <LogRipple key={`r${flash.n}`} radius={radius.lg} />}
          {flash?.id === preset.id && <LogChip key={flash.n} amount={preset.amount} />}
          {editing && (
            <View
              style={{
                position: 'absolute',
                top: 8,
                right: 8,
                width: 26,
                height: 26,
                borderRadius: 13,
                backgroundColor: palette.accent,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name="pencil" size={14} color={palette.white} />
            </View>
          )}
          <View style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: `${categoryInfo(PRESET_CATEGORY[preset.id] ?? 'other').color}24` }}>
            <Ionicons name={preset.icon} size={24} color={palette.ink} />
          </View>
          <AppText variant="label">{preset.label}</AppText>
          <AppText variant="caption" tone={editing ? 'accent' : 'muted'} numeric style={editing ? { fontWeight: '700' } : undefined}>
            {formatPeso(preset.amount)}
          </AppText>
        </NeuPressable>
        </Animated.View>
      ))}

      <Animated.View entering={enter(presets.length)}>
      <NeuPressable
        onPress={onOther}
        disabled={editing}
        radius={radius.lg}
        accessibilityLabel="Log another amount"
        style={[tile, editing && { opacity: 0.4 }]}
      >
        <View style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.accentSoft }}>
          <Ionicons name="add" size={26} color={palette.accent} />
        </View>
        <AppText variant="label">Other</AppText>
        <AppText variant="caption" tone="muted">
          Any amount
        </AppText>
      </NeuPressable>
      </Animated.View>
    </View>
  );
}
