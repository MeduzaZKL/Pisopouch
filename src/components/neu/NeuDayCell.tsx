import { usePalette } from '@/theme/usePalette';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';

import { NeuPressable } from './NeuPressable';

interface Props {
  label: string;
  selected: boolean;
  onPress: () => void;
  width: number;
  height?: number;
  /** 'radio' for pick-one grids, 'checkbox' for pick-many. */
  role?: 'radio' | 'checkbox';
  accessibilityLabel?: string;
}

/** A fixed-size cell for calendar-like grids. Selected cells sink and get a small accent bar. */
export function NeuDayCell({
  label,
  selected,
  onPress,
  width,
  height = 52,
  role = 'radio',
  accessibilityLabel,
}: Props) {
  const palette = usePalette();
  return (
    <NeuPressable
      onPress={onPress}
      selected={selected}
      size="sm"
      radius={14}
      accessibilityRole={role}
      accessibilityLabel={accessibilityLabel ?? label}
      style={{ width, height, alignItems: 'center', justifyContent: 'center' }}
    >
      <AppText variant="label" numeric>
        {label}
      </AppText>
      {selected && (
        <View
          style={{
            position: 'absolute',
            bottom: 7,
            width: 16,
            height: 3,
            borderRadius: 2,
            backgroundColor: palette.accent,
          }}
        />
      )}
    </NeuPressable>
  );
}
