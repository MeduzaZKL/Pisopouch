import { usePalette } from '@/theme/usePalette';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, PanResponder, Platform, View } from 'react-native';

import { easeIn, easeOut, MOTION } from '@/utils/anim';

import { AppText } from './AppText';

const NATIVE = Platform.OS !== 'web';
/** How far the row has moved before the red "Delete" layer starts to show. */
const REVEAL = 12;
/** Drag past this distance (or flick fast) and the row is deleted on release. */
const COMMIT = 96;

interface Props {
  children: ReactNode;
  onDelete: () => void;
  radius?: number;
  accessibilityLabel?: string;
}

/**
 * Swipe a row to the left to delete it. Built on the core PanResponder, so it needs no extra libraries.
 * Screen reader users get a "Delete" action instead of the gesture.
 */
export function SwipeToDeleteRow({ children, onDelete, radius = 18, accessibilityLabel }: Props) {
  const palette = usePalette();
  const x = useRef(new Animated.Value(0)).current;
  const width = useRef(0);
  const onDeleteRef = useRef(onDelete);

  useEffect(() => {
    onDeleteRef.current = onDelete;
  }, [onDelete]);

  const [pan] = useState(() => {
    const springBack = () => Animated.timing(x, { toValue: 0, duration: MOTION.base, easing: easeOut, useNativeDriver: NATIVE }).start();

    return PanResponder.create({
      // Only take over clearly horizontal drags so vertical scrolling still works.
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_, g) => x.setValue(Math.min(0, g.dx)),
      onPanResponderRelease: (_, g) => {
        const commit = g.dx < -COMMIT || (g.vx < -0.9 && g.dx < -40);
        if (!commit) {
          springBack();
          return;
        }
        Animated.timing(x, { toValue: -(width.current + 40), duration: MOTION.fast, easing: easeIn, useNativeDriver: NATIVE }).start(
          ({ finished }) => {
            if (finished) onDeleteRef.current();
          },
        );
      },
      onPanResponderTerminate: springBack,
    });
  });

  const layerOpacity = x.interpolate({ inputRange: [-REVEAL, 0], outputRange: [1, 0], extrapolate: 'clamp' });

  return (
    <View onLayout={(e) => (width.current = e.nativeEvent.layout.width)}>
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          borderRadius: radius,
          backgroundColor: palette.red,
          opacity: layerOpacity,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap: 8,
          paddingRight: 22,
        }}
      >
        <Ionicons name="trash-outline" size={20} color={palette.onAccent} />
        <AppText variant="label" tone="onAccent">
          Delete
        </AppText>
      </Animated.View>

      <Animated.View
        {...pan.panHandlers}
        accessible
        accessibilityLabel={accessibilityLabel}
        accessibilityActions={[{ name: 'delete', label: 'Delete' }]}
        onAccessibilityAction={(event) => {
          if (event.nativeEvent.actionName === 'delete') onDeleteRef.current();
        }}
        // userSelect stops a mouse drag in the web preview from highlighting the row's text.
        style={{ transform: [{ translateX: x }], userSelect: 'none' }}
      >
        {children}
      </Animated.View>
    </View>
  );
}
