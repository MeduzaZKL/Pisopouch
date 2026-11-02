import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, View, type StyleProp, type ViewStyle } from 'react-native';

import { easeOut, MOTION, useNative, useReducedMotion } from '@/utils/anim';

interface Props {
  children: ReactNode;
  /** Milliseconds to wait before the entrance starts. */
  delay?: number;
  style?: StyleProp<ViewStyle>;
}

/** Fades its content in while it rises a few pixels. Opacity only when reduced motion is on. */
export function EnterView({ children, delay = 0, style }: Props) {
  const reduced = useReducedMotion();
  const p = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.timing(p, {
      toValue: 1,
      delay,
      duration: reduced ? MOTION.instant : MOTION.base,
      easing: easeOut,
      useNativeDriver: useNative,
    });
    anim.start();
    return () => anim.stop();
  }, [p, delay, reduced]);

  if (process.env.EXPO_PUBLIC_VIDEO_DEMO === '1') return <View style={style}>{children}</View>;

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: p,
          transform: reduced ? undefined : [{ translateY: p.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
