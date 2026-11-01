import { usePalette } from '@/theme/usePalette';
import { View } from 'react-native';

import { useCountTo } from '@/utils/anim';

const TICKS = 28;

interface Props {
  /** 0-1, how much is used. */
  ratio: number;
  color: string;
}

/**
 * Segmented meter: solid ticks are spent, pale ticks are what is left.
 * Ticks (not a smooth bar) keep the used/left split readable without relying on color alone.
 */
export function TickMeter({ ratio, color }: Props) {
  const palette = usePalette();
  const target = ratio <= 0 ? 0 : Math.max(1, Math.round(ratio * TICKS));
  const filled = Math.round(useCountTo(target));
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ flexDirection: 'row', gap: 3, height: 26 }}
    >
      {Array.from({ length: TICKS }, (_, i) => (
        <View
          key={i}
          style={{
            flex: 1,
            borderRadius: 3,
            backgroundColor: i < filled ? color : palette.track,
          }}
        />
      ))}
    </View>
  );
}

