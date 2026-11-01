import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, type ComponentProps } from 'react';
import { Animated, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { PulseRing } from '@/components/ui/PulseRing';
import { gradient, palette } from '@/theme';
import { easeIn, easeOut, MOTION, useNative, useReducedMotion } from '@/utils/anim';

type IconName = ComponentProps<typeof Ionicons>['name'];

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
          backgroundColor: palette.tabBar,
          ...gradient(`linear-gradient(180deg, ${palette.tabBarTop}, ${palette.tabBar})`),
          boxShadow: `0px 10px 24px rgba(${palette.shadowRgb === '0,0,0' ? '0,0,0,0.5' : '30,42,68,0.35'})`,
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
  const reduced = useReducedMotion();
  const on = useRef(new Animated.Value(active ? 1 : 0)).current;
  const first = useRef(true);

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
    <Pressable
      disabled={!item.enabled}
      onPress={() => onSelect(item.key)}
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
      }}
    >
      <Animated.View
        pointerEvents="none"
        style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, borderRadius: 999, backgroundColor: palette.tabPill, ...gradient('linear-gradient(180deg, rgba(255,255,255,0.14), rgba(255,255,255,0))'), boxShadow: 'inset 0px 1px 0px rgba(255,255,255,0.12)', opacity: on }}
      />
      {pulse && <PulseRing radius={999} inset={2} />}
      <Ionicons name={(active ? item.icon.replace('-outline', '') : item.icon) as IconName} size={22} color={palette.white} />
      {active && (
        <Animated.View
          style={{
            opacity: on,
            transform: reduced ? undefined : [{ translateX: on.interpolate({ inputRange: [0, 1], outputRange: [-6, 0] }) }],
          }}
        >
          <AppText variant="label" style={{ color: palette.white }}>
            {item.label}
          </AppText>
        </Animated.View>
      )}
    </Pressable>
  );
}
