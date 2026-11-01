import { usePalette } from '@/theme/usePalette';
import { Ionicons } from '@expo/vector-icons';
import type { StyleProp, ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { layout, radius } from '@/theme';

import { NeuPressable } from './NeuPressable';

interface Props {
  label: string;
  onPress: () => void;
  /** Pass a boolean for a toggle (shows a check when on). Leave undefined for a plain quick-action chip. */
  selected?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export function NeuChip({ label, onPress, selected, accessibilityLabel, style }: Props) {
  const palette = usePalette();
  const on = selected === true;

  return (
    <NeuPressable
      onPress={onPress}
      selected={on}
      size="sm"
      radius={radius.pill}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityRole={selected === undefined ? 'button' : 'checkbox'}
      style={[
        {
          minHeight: layout.minTouchTarget,
          minWidth: 64,
          paddingHorizontal: 18,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
        },
        style,
      ]}
    >
      {on && <Ionicons name="checkmark" size={16} color={palette.accent} />}
      <AppText variant="label">{label}</AppText>
    </NeuPressable>
  );
}
