import { usePalette } from '@/theme/usePalette';
import { useEffect, useRef } from 'react';
import { Animated } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { easeOut, MOTION, useNative, useReducedMotion } from '@/utils/anim';

import { formatPeso } from '@/utils/currency';

/** A small "✓ ₱13" that pops up from a tile when it logs, rises a few pixels and fades. 300ms. */
export function LogChip({ amount }: { amount: number }) {
  const palette = usePalette();
  const reduced = useReducedMotion();
  const p = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.timing(p, { toValue: 1, duration: MOTION.slow + (reduced ? 0 : 150), easing: easeOut, useNativeDriver: useNative });
    anim.start();
    return () => anim.stop();
  }, [p, reduced]);

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        position: 'absolute',
        top: 6,
        alignSelf: 'center',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 999,
        backgroundColor: palette.teal,
        opacity: p.interpolate({ inputRange: [0, 0.2, 0.7, 1], outputRange: [0, 1, 1, 0] }),
        transform: reduced ? undefined : [{ translateY: p.interpolate({ inputRange: [0, 1], outputRange: [4, -10] }) }],
      }}
    >
      <AppText variant="caption" tone="onAccent" numeric style={{ fontWeight: '700' }}>
        ✓ {formatPeso(amount)}
      </AppText>
    </Animated.View>
  );
}
