import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, type ReactNode } from 'react';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { palette } from '@/theme';
import { MOTION, useReducedMotion } from '@/utils/anim';
import { thresholdHaptic } from '@/utils/haptics';
import { swipeLock } from '@/utils/swipeLock';

import { AppText } from './AppText';

/** How far the row has moved before the red "Delete" layer starts to show. */
const REVEAL = 8;
/** Drag past this distance (or flick fast) and the row is deleted on release. */
const COMMIT = 96;
/** Past the commit line the row follows the finger at this fraction, so it feels held back. */
const RESISTANCE = 0.35;

const out = Easing.bezier(0.16, 1, 0.3, 1);
const into = Easing.bezier(0.7, 0, 0.84, 0);

interface Props {
  children: ReactNode;
  onDelete: () => void;
  radius?: number;
  accessibilityLabel?: string;
}

/**
 * Swipe a row to the left to delete it.
 * The row follows your finger, the red layer fills in, the trash icon grows and a haptic tick fires when you
 * cross the delete line. Let go past it and the row slides away, then the gap closes smoothly.
 * Runs on the UI thread (Reanimated + Gesture Handler), so it stays smooth while React is busy.
 * Screen reader users get a "Delete" action instead of the gesture.
 */
export function SwipeToDeleteRow({ children, onDelete, radius = 18, accessibilityLabel }: Props) {
  const reduced = useReducedMotion();
  const x = useSharedValue(0);
  const armed = useSharedValue(false);
  const width = useSharedValue(360);
  const height = useSharedValue(0);
  const closing = useSharedValue(false);
  const squeeze = useSharedValue(1);

  const onDeleteRef = useRef(onDelete);
  useEffect(() => {
    onDeleteRef.current = onDelete;
  }, [onDelete]);
  const finish = () => onDeleteRef.current();

  const pan = usePanGesture({
    // Only clearly horizontal drags take over, so vertical scrolling still works.
    activeOffsetX: [-10, 10],
    failOffsetY: [-12, 12],
    onBegin: () => {
      'worklet';
      scheduleOnRN(swipeLock.acquire);
    },
    onFinalize: () => {
      'worklet';
      scheduleOnRN(swipeLock.release);
    },
    onUpdate: (e) => {
      'worklet';
      if (closing.value) return;
      const t = Math.min(0, e.translationX);
      x.value = t < -COMMIT ? -COMMIT + (t + COMMIT) * RESISTANCE : t;
      const nowArmed = t < -COMMIT;
      if (nowArmed !== armed.value) {
        armed.value = nowArmed;
        scheduleOnRN(thresholdHaptic);
      }
    },
    onDeactivate: (e) => {
      'worklet';
      if (closing.value) return;
      const fast = e.velocityX < -900 && e.translationX < -40;
      const commit = e.translationX < -COMMIT || fast;
      armed.value = false;
      if (!commit) {
        x.value = withTiming(0, { duration: MOTION.base, easing: out });
        return;
      }
      closing.value = true;
      x.value = withTiming(-(width.value + 40), { duration: reduced ? MOTION.instant : MOTION.fast, easing: into }, (done) => {
        'worklet';
        if (!done) return;
        // Close the gap before the row leaves the list, so the rows below glide up instead of jumping.
        squeeze.value = withTiming(0, { duration: reduced ? MOTION.instant : MOTION.base, easing: out }, (collapsed) => {
          'worklet';
          if (collapsed) scheduleOnRN(finish);
        });
      });
    },
  });

  const frame = useAnimatedStyle(() => (closing.value ? { height: height.value * squeeze.value, opacity: squeeze.value, overflow: 'hidden' as const } : {}));

  const rowStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  const layerStyle = useAnimatedStyle(() => ({
    opacity: interpolate(x.value, [-REVEAL, -COMMIT], [0, 1], 'clamp'),
  }));

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(x.value, [-REVEAL, -COMMIT, -COMMIT * 1.4], [0.6, 1, 1.18], 'clamp') }],
  }));

  return (
    <Animated.View
      style={frame}
      onLayout={(e) => {
        if (!closing.value) {
          width.value = e.nativeEvent.layout.width;
          height.value = e.nativeEvent.layout.height;
        }
      }}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          {
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            borderRadius: radius,
            backgroundColor: palette.red,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: 8,
            paddingRight: 22,
          },
          layerStyle,
        ]}
      >
        <Animated.View style={iconStyle}>
          <Ionicons name="trash-outline" size={20} color={palette.white} />
        </Animated.View>
        <AppText variant="label" tone="onAccent">
          Delete
        </AppText>
      </Animated.View>

      <GestureDetector gesture={pan}>
        <Animated.View
          accessible
          accessibilityLabel={accessibilityLabel}
          accessibilityActions={[{ name: 'delete', label: 'Delete' }]}
          onAccessibilityAction={(event) => {
            if (event.nativeEvent.actionName === 'delete') onDeleteRef.current();
          }}
          // userSelect stops a mouse drag in the web preview from highlighting the row's text.
          style={[{ userSelect: 'none' }, rowStyle]}
        >
          {children}
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  );
}
