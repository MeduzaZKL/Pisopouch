import { router } from 'expo-router';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, PanResponder } from 'react-native';

import { swipeLock } from '@/utils/swipeLock';

import { pageFill } from '@/theme';
import { useCurrentStep } from '@/store/tutorialStore';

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
  const [direction] = useState(() => Math.sign(TAB_ORDER.indexOf(route) - lastIndex));
  const touring = useCurrentStep() !== null;
  const live = useRef({ route, touring });
  live.current = { route, touring };

  // Swipe sideways to move to the next or previous tab. Rows and charts that scroll or swipe
  // sideways claim the gesture first, and it is off while the tutorial is running.
  const [pan] = useState(() =>
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => !live.current.touring && !swipeLock.active && Math.abs(g.dx) > 24 && Math.abs(g.dx) > Math.abs(g.dy) * 2,
      onPanResponderRelease: (_, g) => {
        if (live.current.touring || swipeLock.active) return;
        const at = TAB_ORDER.indexOf(live.current.route);
        const next = g.dx < -60 || g.vx < -0.6 ? at + 1 : g.dx > 60 || g.vx > 0.6 ? at - 1 : at;
        if (next !== at && next >= 0 && next < TAB_ORDER.length) router.replace(TAB_ORDER[next]);
      },
    }),
  );

  useEffect(() => { lastIndex = TAB_ORDER.indexOf(route); }, [route]);

  useEffect(() => {
    const anim = Animated.timing(p, { toValue: 1, duration: reduced ? MOTION.instant : MOTION.base, easing: easeOut, useNativeDriver: useNative });
    anim.start();
    return () => anim.stop();
  }, [p, reduced]);

  const shift = reduced ? 0 : direction * 8;

  return (
    <Animated.View
      {...pan.panHandlers}
      style={{
        flex: 1,
        ...pageFill(),
        touchAction: 'pan-y',
        opacity: process.env.EXPO_PUBLIC_VIDEO_DEMO === '1' ? 1 : p,
        transform: process.env.EXPO_PUBLIC_VIDEO_DEMO === '1' || shift === 0 ? undefined : [{ translateX: p.interpolate({ inputRange: [0, 1], outputRange: [shift, 0] }) }],
      }}
    >
      {children}
    </Animated.View>
  );
}
