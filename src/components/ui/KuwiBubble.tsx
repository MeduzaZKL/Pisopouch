import { usePalette } from '@/theme/usePalette';
import { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { easeOut, MOTION, useNative, useReducedMotion } from '@/utils/anim';
import { extrudedShadow } from '@/theme';

interface Props {
  /** Changes whenever a new line should appear (so the same text can show twice). */
  id: number;
  line: string;
}

/** A speech bubble that fades in and rises 6px (200ms). Spoken aloud to screen readers. */
export function KuwiBubble({ id, line }: Props) {
  const palette = usePalette();
  const reduced = useReducedMotion();
  const p = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    p.setValue(0);
    const anim = Animated.timing(p, { toValue: 1, duration: reduced ? MOTION.instant : MOTION.base, easing: easeOut, useNativeDriver: useNative });
    anim.start();
    return () => anim.stop();
  }, [id, p, reduced]);

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={{
        opacity: p,
        transform: reduced ? undefined : [{ translateY: p.interpolate({ inputRange: [0, 1], outputRange: [6, 0] }) }],
        maxWidth: 230,
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 18,
        backgroundColor: palette.card,
        boxShadow: extrudedShadow('md'),
      }}
    >
      <AppText variant="caption" style={{ color: palette.ink }}>
        {line}
      </AppText>
      {/* little tail pointing up at Kuwi */}
      <View style={{ position: 'absolute', top: -5, right: 26, width: 12, height: 12, backgroundColor: palette.card, transform: [{ rotate: '45deg' }] }} />
    </Animated.View>
  );
}
