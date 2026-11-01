import { usePalette } from '@/theme/usePalette';
import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { extrudedShadow, insetShadow, radius as radii, type NeuSize } from '@/theme';

export type NeuVariant = 'extruded' | 'inset' | 'flat';

interface Props {
  /** extruded = raised card, inset = sunken well, flat = no shadow. */
  variant?: NeuVariant;
  size?: NeuSize;
  radius?: number;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

export function NeuSurface({ variant = 'extruded', size = 'md', radius = radii.lg, style, children }: Props) {
  const palette = usePalette();
  return (
    <View
      style={[
        { backgroundColor: palette.card, borderRadius: radius },
        variant === 'extruded' && { boxShadow: extrudedShadow(size) },
        variant === 'inset' && { boxShadow: insetShadow(size, 'surface', palette.line) },
        style,
      ]}
    >
      {children}
    </View>
  );
}
