import { usePalette } from '@/theme/usePalette';
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';

type IconName = ComponentProps<typeof Ionicons>['name'];

interface Props {
  icon: IconName;
  label: string;
  /** Small gray text on the right, before the chevron. */
  value?: string;
  /** Replaces the chevron, e.g. a switch. */
  trailing?: ReactNode;
  onPress?: () => void;
  danger?: boolean;
  last?: boolean;
  accessibilityHint?: string;
}

/** One line in a settings group: icon, label, optional value, chevron. */
export function SettingsRow({ icon, label, value, trailing, onPress, danger, last, accessibilityHint }: Props) {
  const palette = usePalette();
  const color = danger ? palette.red : palette.ink;
  const content = (
    <View
      style={{
        minHeight: 60,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        paddingHorizontal: 18,
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: palette.base,
      }}
    >
      <Ionicons name={icon} size={22} color={color} />
      <AppText variant="heading" style={{ flex: 1, color }} numberOfLines={1}>
        {label}
      </AppText>
      {value ? (
        <AppText variant="caption" tone="muted" numberOfLines={1} style={{ maxWidth: 130 }}>
          {value}
        </AppText>
      ) : null}
      {trailing ?? (onPress ? <Ionicons name="chevron-forward" size={18} color={palette.inkSoft} /> : null)}
    </View>
  );

  if (!onPress) return <View accessible={!trailing}>{content}</View>;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={value ? `${label}, ${value}` : label}
      accessibilityHint={accessibilityHint}
      style={({ pressed }) => ({ backgroundColor: pressed ? palette.pressed : 'transparent' })}
    >
      {content}
    </Pressable>
  );
}
