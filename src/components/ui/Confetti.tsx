import { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, useWindowDimensions, View } from 'react-native';

import { useNative } from '@/utils/anim';
import { scatter } from '@/utils/scatter';

const COLORS = ['#0E78B8', '#E9B44C', '#1E6F5C', '#7A5BC7', '#E4574B', '#F2BE45'];
const COUNT = 48;

interface Props {
  /** Change this to fire another burst. */
  burstKey: number | string;
}

/** A burst of paper that falls from the top and fades. Built on Animated, no extra library. Ignores taps. */
export function Confetti({ burstKey }: Props) {
  const { width, height } = useWindowDimensions();
  const t = useRef(new Animated.Value(0)).current;

  const pieces = useMemo(() => {
    return Array.from({ length: COUNT }, (_, i) => ({
      x: scatter(i * 6 + 0) * width,
      drift: (scatter(i * 6 + 1) - 0.5) * 120,
      delay: scatter(i * 6 + 2) * 0.25,
      size: 7 + scatter(i * 6 + 3) * 7,
      round: i % 3 === 0,
      spin: (scatter(i * 6 + 4) > 0.5 ? 1 : -1) * (360 + scatter(i * 6 + 5) * 540),
      color: COLORS[i % COLORS.length],
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, burstKey]);

  useEffect(() => {
    t.setValue(0);
    const anim = Animated.timing(t, { toValue: 1, duration: 2800, easing: Easing.out(Easing.quad), useNativeDriver: useNative });
    anim.start();
    return () => anim.stop();
  }, [t, burstKey]);

  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden' }}>
      {pieces.map((p, i) => {
        const start = p.delay;
        return (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              top: -20,
              left: p.x,
              width: p.size,
              height: p.round ? p.size : p.size * 1.6,
              borderRadius: p.round ? p.size / 2 : 2,
              backgroundColor: p.color,
              opacity: t.interpolate({ inputRange: [0, start, 0.8, 1], outputRange: [0, 1, 1, 0], extrapolate: 'clamp' }),
              transform: [
                { translateY: t.interpolate({ inputRange: [0, start, 1], outputRange: [0, 0, height + 40], extrapolate: 'clamp' }) },
                { translateX: t.interpolate({ inputRange: [0, 1], outputRange: [0, p.drift] }) },
                { rotate: t.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${p.spin}deg`] }) },
              ],
            }}
          />
        );
      })}
    </View>
  );
}
