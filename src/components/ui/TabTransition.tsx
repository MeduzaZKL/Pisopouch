import { useEffect, useRef, type ReactNode } from 'react';
import { Animated } from 'react-native';

import { easeOut, MOTION, useNative, useReducedMotion } from '@/utils/anim';

/** Left-to-right order of the tab bar, so a screen knows which way it arrived from. */
export const TAB_ORDER = ['/home', '/streak', '/wallet', '/stats', '/settings'] as const;

let lastIndex = 0;

/**
 * Wrap a tab screen's content. It fades in and slides 8px from the side the tab sits on (moving to a
 * tab on the right brings the screen in from the right). 200ms, ease-out. Reduced motion: fade only.
 */
export function TabTransition({ route, children }: { route: (typeof TAB_ORDER)[number]; children: ReactNode }) {
  const reduced = useReducedMotion();
  const p = useRef(new Animated.Value(0)).current;
  const dir = useRef(0);

  if (dir.current === 0) {
    const index = TAB_ORDER.indexOf(route);
    dir.current = index === lastIndex ? 0.0001 : Math.sign(index - lastIndex);
    lastIndex = index;
  }

  useEffect(() => {
    const anim = Animated.timing(p, { toValue: 1, duration: reduced ? MOTION.instant : MOTION.base, easing: easeOut, useNativeDriver: useNative });
    anim.start();
    return () => anim.stop();
  }, [p, reduced]);

  const shift = reduced ? 0 : Math.round(dir.current) * 8;

  return (
    <Animated.View
      style={{
        flex: 1,
        opacity: p,
        transform: shift === 0 ? undefined : [{ translateX: p.interpolate({ inputRange: [0, 1], outputRange: [shift, 0] }) }],
      }}
    >
      {children}
    </Animated.View>
  );
}
