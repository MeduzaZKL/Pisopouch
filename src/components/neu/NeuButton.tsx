import type { StyleProp, ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { accentFill, layout, palette, radius } from '@/theme';

import { NeuPressable } from './NeuPressable';

interface Props {
  label: string;
  onPress: () => void;
  /** primary = accent fill, secondary = same color as the surface. */
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function NeuButton({ label, onPress, variant = 'primary', disabled = false, style }: Props) {
  const filled = variant === 'primary' && !disabled;

  return (
    <NeuPressable
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={label}
      fill={filled ? palette.accent : disabled ? palette.pressed : palette.card}
      insetTone={filled ? 'accent' : 'surface'}
      radius={radius.lg}
      style={[
        { minHeight: layout.minTouchTarget + 8, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
        filled && accentFill(),
        style,
      ]}
    >
      <AppText variant="heading" tone={filled ? 'onAccent' : disabled ? 'muted' : 'text'}>
        {label}
      </AppText>
    </NeuPressable>
  );
}
