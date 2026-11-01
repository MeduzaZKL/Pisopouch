import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, View } from 'react-native';

import { easeOut, MOTION, useNative, useReducedMotion } from '@/utils/anim';

/** Left-to-right order of the tab bar, so a screen knows which way it arrived from. */
export const TAB_ORDER = ['/home', '/streak', '/wallet', '/stats', '/settings'] as const;

/**
 * Fade tab content in without moving the page sideways. The outer viewport clips overflow
 * during animations; horizontal swipes stay with charts and editable rows inside the screen.
 */
export function TabTransition({ children }: { route: (typeof TAB_ORDER)[number]; children: ReactNode }) {
  const reduced = useReducedMotion();
  const p = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.timing(p, { toValue: 1, duration: reduced ? MOTION.instant : MOTION.base, easing: easeOut, useNativeDriver: useNative });
    anim.start();
    return () => anim.stop();
  }, [p, reduced]);

  return (
    <View style={{ flex: 1, width: '100%', minWidth: 0, overflow: 'hidden' }}>
      <Animated.View style={{ flex: 1, minWidth: 0, touchAction: 'pan-y', opacity: p }}>
        {children}
      </Animated.View>
    </View>
  );
}
