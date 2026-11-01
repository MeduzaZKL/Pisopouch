import { usePalette } from '@/theme/usePalette';
import { useRef, useState, type ReactNode } from 'react';
import { Animated, Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import {
  extrudedShadow,
  insetShadow,
  radius as radii,
  ringShadow,
  type InsetTone,
  type NeuSize } from '@/theme';
import { easeIn, easeOut, MOTION, useNative } from '@/utils/anim';
import { tapHaptic } from '@/utils/haptics';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface Props extends Omit<PressableProps, 'style' | 'children'> {
  children: ReactNode;
  /** A selected control gets a blue ring. */
  selected?: boolean;
  size?: NeuSize;
  radius?: number;
  /** Background of the control. Defaults to the white card color. */
  fill?: string;
  insetTone?: InsetTone;
  haptic?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * The core tappable control. A white card when idle. A finger landing shrinks it slightly (100ms) and
 * dims it; letting go eases it back (150ms) with no overshoot. A selected control gets a blue ring.
 */
export function NeuPressable({
  children,
  selected = false,
  size = 'md',
  radius = radii.lg,
  fill,
  insetTone = 'surface',
  haptic = true,
  disabled,
  onPressIn,
  onPressOut,
  style,
  ...rest
}: Props) {
  const palette = usePalette();
  fill ??= palette.card;
  const scale = useRef(new Animated.Value(1)).current;
  const [pressed, setPressed] = useState(false);

  const to = (value: number, duration: number, easing: (t: number) => number) =>
    Animated.timing(scale, { toValue: value, duration, easing, useNativeDriver: useNative }).start();

  return (
    <AnimatedPressable
      accessibilityRole="button"
      {...rest}
      disabled={disabled}
      accessibilityState={{ selected, disabled: !!disabled }}
      onPressIn={(event) => {
        setPressed(true);
        to(0.96, MOTION.instant, easeOut);
        if (haptic) tapHaptic();
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        setPressed(false);
        to(1, MOTION.fast, easeOut);
        onPressOut?.(event);
      }}
      style={[
        {
          backgroundColor: pressed && fill === palette.card ? palette.pressed : fill,
          borderRadius: radius,
          boxShadow: selected
            ? ringShadow(palette.accent, 2)
            : pressed
              ? insetShadow(size, insetTone, palette.line)
              : extrudedShadow(size),
          opacity: pressed && fill !== palette.card ? 0.88 : 1,
          transform: [{ scale }],
        },
        style,
      ]}
    >
      {children}
    </AnimatedPressable>
  );
}
