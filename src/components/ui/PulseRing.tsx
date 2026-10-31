import { useEffect, useRef } from 'react';
import { Animated } from 'react-native';

import { useNative, useReducedMotion } from '@/utils/anim';

interface Props {
  radius: number;
  color?: string;
  /** Grow the ring a little past the edge of what it highlights. */
  inset?: number;
}

/** A soft ring that breathes around whatever the tutorial wants you to tap. It never blocks taps. */
export function PulseRing({ radius, color = '#E9B44C', inset = 4 }: Props) {
  const reduced = useReducedMotion();
  const p = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduced) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(p, { toValue: 1, duration: 700, useNativeDriver: useNative }),
        Animated.timing(p, { toValue: 0, duration: 700, useNativeDriver: useNative }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [p, reduced]);

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        top: -inset,
        left: -inset,
        right: -inset,
        bottom: -inset,
        borderRadius: radius + inset,
        borderWidth: 3,
        borderColor: color,
        opacity: p.interpolate({ inputRange: [0, 1], outputRange: [1, 0.35] }),
        transform: [{ scale: p.interpolate({ inputRange: [0, 1], outputRange: [1, 1.05] }) }],
      }}
    />
  );
}
