import { useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, useWindowDimensions, View } from 'react-native';

import { useNative } from '@/utils/anim';
import { scatter } from '@/utils/scatter';

const COLORS = ['#0E78B8', '#1E6F5C', '#E9B44C', '#7A5BC7', '#E4574B', '#9BDDAA', '#F4C62E'];

interface Piece {
  x: number;
  delay: number;
  duration: number;
  sway: number;
  spin: number;
  w: number;
  h: number;
  color: string;
  bill: boolean;
  fall: Animated.Value;
}

/** Colored paper and a few peso notes falling once from the top. Nothing is shown if the person prefers reduced motion. */
export function Confetti({ count = 70 }: { count?: number }) {
  const { width, height } = useWindowDimensions();
  const [calm, setCalm] = useState(false);

  const pieces = useMemo<Piece[]>(
    () =>
      Array.from({ length: count }, (_, i) => {
        const bill = i % 9 === 0;
        return {
          x: scatter(i * 7 + 0) * width,
          delay: scatter(i * 7 + 1) * 700,
          duration: 2400 + scatter(i * 7 + 2) * 1600,
          sway: (scatter(i * 7 + 3) - 0.5) * 120,
          spin: 360 + scatter(i * 7 + 4) * 720,
          w: bill ? 18 : 8 + scatter(i * 7 + 5) * 4,
          h: bill ? 10 : 12 + scatter(i * 7 + 6) * 6,
          color: bill ? '#2E8B57' : COLORS[i % COLORS.length],
          bill,
          fall: new Animated.Value(0),
        };
      }),
    [count, width],
  );

  useEffect(() => {
    let alive = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((v) => alive && setCalm(v));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (calm) return;
    const anims = pieces.map((p) =>
      Animated.timing(p.fall, { toValue: 1, duration: p.duration, delay: p.delay, easing: Easing.in(Easing.quad), useNativeDriver: useNative }),
    );
    anims.forEach((a) => a.start());
    return () => anims.forEach((a) => a.stop());
  }, [pieces, calm]);

  if (calm) return null;

  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden' }}>
      {pieces.map((p, i) => (
        <Animated.View
          key={i}
          style={{
            position: 'absolute',
            left: p.x,
            top: -24,
            width: p.w,
            height: p.h,
            borderRadius: p.bill ? 2 : 1.5,
            backgroundColor: p.color,
            borderWidth: p.bill ? 1.5 : 0,
            borderColor: '#9BDDAA',
            opacity: p.fall.interpolate({ inputRange: [0, 0.05, 0.85, 1], outputRange: [0, 1, 1, 0] }),
            transform: [
              { translateY: p.fall.interpolate({ inputRange: [0, 1], outputRange: [0, height + 60] }) },
              { translateX: p.fall.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, p.sway, -p.sway * 0.4] }) },
              { rotate: p.fall.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${p.spin}deg`] }) },
            ],
          }}
        />
      ))}
    </View>
  );
}
