import { usePalette } from '@/theme/usePalette';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, type ComponentProps } from 'react';
import { Animated, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { PulseRing } from '@/components/ui/PulseRing';

import { easeIn, easeOut, MOTION, useNative, useReducedMotion } from '@/utils/anim';

type IconName = ComponentProps<typeof Ionicons>['name'];

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface TabItem {
  key: string;
  label: string;
  icon: IconName;
  /** Tabs without a screen yet stay visible but disabled. */
  enabled: boolean;
}

/** Space the bar occupies above the safe area. Floating UI (toast) sits above this. */
export const TAB_BAR_CLEARANCE = 76;

interface Props {
  items: TabItem[];
  activeKey: string;
  onSelect: (key: string) => void;
  /** The tab the tutorial wants tapped next. */
  pulseKey?: string | null;
}

/** Dark floating pill. Only the active tab shows its label. */
export function FloatingTabBar({ items, activeKey, onSelect, pulseKey }: Props) {
  const palette = usePalette();
  const insets = useSafeAreaInsets();

  return (
    <View
      pointerEvents="box-none"
      style={{ position: 'absolute', left: 0, right: 0, bottom: insets.bottom + 12, alignItems: 'center' }}
    >
      <View
        accessibilityRole="tablist"
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 4,
          padding: 6,
          borderRadius: 999,
          backgroundColor: palette.navigation,
          borderWidth: 1,
          borderColor: palette.navigationShade,
          borderTopColor: palette.navigationHighlight,
          boxShadow: `0px 10px 24px ${palette.navigationShade}, 0px 2px 5px ${palette.navigationShade}`,
        }}
      >
        {items.map((item) => (
          <TabButton
            key={item.key}
            item={item}
            active={item.key === activeKey}
            pulse={pulseKey === item.key}
            onSelect={onSelect}
          />
        ))}
      </View>
    </View>
  );
}

interface ButtonProps {
  item: TabItem;
  active: boolean;
  pulse: boolean;
  onSelect: (key: string) => void;
}

/**
 * One tab. Becoming active fades the pill in and slides the label in a few pixels (150ms, ease-out);
 * leaving fades it out (150ms, ease-in). Reduced motion keeps only a quick fade.
 */
function TabButton({ item, active, pulse, onSelect }: ButtonProps) {
  const palette = usePalette();
  const reduced = useReducedMotion();
  const on = useRef(new Animated.Value(active ? 1 : 0)).current;
  const pressScale = useRef(new Animated.Value(1)).current;
  const first = useRef(true);

  useEffect(() => {
    if (reduced) {
      pressScale.stopAnimation();
      pressScale.setValue(1);
    }
    return () => pressScale.stopAnimation();
  }, [pressScale, reduced]);

  const animatePress = (pressed: boolean) => {
    if (reduced) return;
    Animated.timing(pressScale, {
      toValue: pressed ? 0.94 : 1,
      duration: pressed ? MOTION.instant : MOTION.base,
      easing: easeOut,
      useNativeDriver: useNative,
      isInteraction: false,
    }).start();
  };

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const anim = Animated.timing(on, {
      toValue: active ? 1 : 0,
      duration: reduced ? MOTION.instant : MOTION.fast,
      easing: active ? easeOut : easeIn,
      useNativeDriver: useNative,
    });
    anim.start();
    return () => anim.stop();
  }, [active, on, reduced]);

  return (
    <AnimatedPressable
      disabled={!item.enabled}
      onPress={() => onSelect(item.key)}
      onPressIn={() => animatePress(true)}
      onPressOut={() => animatePress(false)}
      accessibilityRole="tab"
      accessibilityLabel={item.enabled ? item.label : `${item.label}, coming soon`}
      accessibilityState={{ selected: active, disabled: !item.enabled }}
      style={{
        minHeight: 48,
        minWidth: 44,
        paddingHorizontal: active ? 14 : 10,
        borderRadius: 999,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        opacity: item.enabled ? 1 : 0.4,
        transform: reduced ? undefined : [{ scale: pressScale }],
      }}
    >
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute', top: 0, right: 0, bottom: 0, left: 0,
          borderRadius: 999,
          backgroundColor: palette.navigationActive,
          borderWidth: 1,
          borderColor: palette.navigationShade,
          borderTopColor: palette.navigationHighlight,
          boxShadow: `0px 2px 5px ${palette.navigationShade}`,
          opacity: on,
          transform: reduced ? undefined : [{ scale: on.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) }],
        }}
      />
      {pulse && <PulseRing radius={999} inset={2} />}
      <Animated.View style={{ transform: reduced ? undefined : [{ translateY: on.interpolate({ inputRange: [0, 1], outputRange: [0, -1] }) }] }}>
        <Ionicons name={(active ? item.icon.replace('-outline', '') : item.icon) as IconName} size={22} color={palette.navigationText} />
      </Animated.View>
      {active && (
        <Animated.View
          style={{
            opacity: on,
            transform: reduced ? undefined : [{ translateX: on.interpolate({ inputRange: [0, 1], outputRange: [-6, 0] }) }],
          }}
        >
          <AppText variant="label" style={{ color: palette.navigationText }}>
            {item.label}
          </AppText>
        </Animated.View>
      )}
    </AnimatedPressable>
  );
}
