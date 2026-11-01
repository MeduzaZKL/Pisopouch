import { usePalette } from '@/theme/usePalette';
import { useRef, useState } from 'react';
import { PanResponder, View, type AccessibilityActionEvent, type LayoutChangeEvent } from 'react-native';

const THUMB = 28;

interface Props {
  value: number;
  min?: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  label: string;
}

/** A drag-to-set slider. Screen readers can adjust it with increment/decrement. */
export function AmountSlider({ value, min = 0, max, step = 5, onChange, label }: Props) {
  const palette = usePalette();
  const [width, setWidth] = useState(0);
  const widthRef = useRef(0);
  const startX = useRef(0);
  const live = useRef({ min, max, step, onChange });
  live.current = { min, max, step, onChange };

  const snap = (x: number): number => {
    const { min: lo, max: hi, step: s } = live.current;
    const ratio = Math.min(1, Math.max(0, x / Math.max(1, widthRef.current - THUMB)));
    const raw = lo + ratio * (hi - lo);
    return Math.min(hi, Math.max(lo, Math.round(raw / s) * s));
  };

  const [pan] = useState(() =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        startX.current = e.nativeEvent.locationX - THUMB / 2;
        live.current.onChange(snap(startX.current));
      },
      onPanResponderMove: (_, g) => live.current.onChange(snap(startX.current + g.dx)),
    }),
  );

  const onLayout = (e: LayoutChangeEvent) => {
    widthRef.current = e.nativeEvent.layout.width;
    setWidth(e.nativeEvent.layout.width);
  };

  const span = Math.max(1, max - min);
  const left = ((Math.min(max, Math.max(min, value)) - min) / span) * Math.max(0, width - THUMB);

  const onAction = (e: AccessibilityActionEvent) => {
    if (e.nativeEvent.actionName === 'increment') onChange(Math.min(max, value + step));
    if (e.nativeEvent.actionName === 'decrement') onChange(Math.max(min, value - step));
  };

  return (
    <View
      {...pan.panHandlers}
      onLayout={onLayout}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ min, max, now: value, text: `${value} pesos` }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={onAction}
      style={{ height: 44, justifyContent: 'center' }}
    >
      <View style={{ height: 8, borderRadius: 4, backgroundColor: palette.base, overflow: 'hidden' }}>
        <View style={{ width: left + THUMB / 2, height: 8, backgroundColor: palette.accent }} />
      </View>
      <View
        pointerEvents="none"
        style={{ position: 'absolute', left, width: THUMB, height: THUMB, borderRadius: THUMB / 2, backgroundColor: palette.card, borderWidth: 3, borderColor: palette.accent }}
      />
    </View>
  );
}
