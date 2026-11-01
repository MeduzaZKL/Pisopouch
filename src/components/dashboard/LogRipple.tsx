import { useEffect } from 'react';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { palette } from '@/theme';
import { MOTION, useReducedMotion } from '@/utils/anim';

/** A ring that grows out of a tile and fades when it logs. Transform and opacity only. */
export function LogRipple({ radius }: { radius: number }) {
  const reduced = useReducedMotion();
  const p = useSharedValue(0);

  useEffect(() => {
    p.value = withTiming(1, { duration: MOTION.slow + 100, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  }, [p]);

  const style = useAnimatedStyle(() => ({
    opacity: 0.55 * (1 - p.value),
    transform: reduced ? [] : [{ scale: 1 + 0.16 * p.value }],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, borderRadius: radius, borderWidth: 2, borderColor: palette.teal },
        style,
      ]}
    />
  );
}
