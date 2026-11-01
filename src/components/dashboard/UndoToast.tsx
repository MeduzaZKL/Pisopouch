import { usePalette } from '@/theme/usePalette';
import { useEffect, useRef } from 'react';
import { Animated, Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NeuPressable } from '@/components/neu';
import { AppText } from '@/components/ui/AppText';
import { TAB_BAR_CLEARANCE } from '@/components/ui/FloatingTabBar';
import { extrudedShadow, radius } from '@/theme';
import { easeOut, MOTION } from '@/utils/anim';
import { formatPeso } from '@/utils/currency';

/** How long the Undo toast stays up. */
export const UNDO_MS = 3000;

export interface ToastState {
  /** The logged expense this toast can undo. */
  id: string;
  label: string;
  amount: number;
}

interface Props {
  toast: ToastState | null;
  onUndo: () => void;
  onDismiss: () => void;
}

/** Bottom-right "logged" confirmation with an Undo button. Disappears on its own after UNDO_MS. */
export function UndoToast({ toast, onUndo, onDismiss }: Props) {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const progress = useRef(new Animated.Value(0)).current;
  const dismissRef = useRef(onDismiss);

  useEffect(() => {
    dismissRef.current = onDismiss;
  }, [onDismiss]);

  const id = toast?.id;
  useEffect(() => {
    if (!id) return;
    progress.setValue(0);
    Animated.timing(progress, { toValue: 1, duration: MOTION.base, easing: easeOut, useNativeDriver: Platform.OS !== 'web' }).start();
    const timer = setTimeout(() => dismissRef.current(), UNDO_MS);
    return () => clearTimeout(timer);
  }, [id, progress]);

  if (!toast) return null;

  return (
    <View
      pointerEvents="box-none"
      style={{ position: 'absolute', right: 16, bottom: insets.bottom + 12 + TAB_BAR_CLEARANCE, left: 16, alignItems: 'flex-end' }}
    >
      <Animated.View
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        style={{
          opacity: progress,
          transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
          flexDirection: 'row',
          alignItems: 'center',
          gap: 14,
          maxWidth: 340,
          paddingVertical: 8,
          paddingLeft: 18,
          paddingRight: 8,
          borderRadius: radius.lg,
          backgroundColor: palette.card,
          boxShadow: extrudedShadow('md'),
        }}
      >
        <AppText variant="label" numeric numberOfLines={1} style={{ flexShrink: 1 }}>
          {toast.label} {formatPeso(toast.amount)} logged
        </AppText>
        <NeuPressable
          onPress={onUndo}
          size="sm"
          radius={radius.md}
          fill={palette.accent}
          insetTone="accent"
          accessibilityLabel={`Undo ${toast.label} ${formatPeso(toast.amount)}`}
          style={{ minHeight: 48, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center' }}
        >
          <AppText variant="label" tone="onAccent">
            Undo
          </AppText>
        </NeuPressable>
      </Animated.View>
    </View>
  );
}
