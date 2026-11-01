import { usePalette } from '@/theme/usePalette';
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { extrudedShadow, radius, ringShadow } from '@/theme';

import { NeuPressable } from './NeuPressable';

type IconName = ComponentProps<typeof Ionicons>['name'];

interface Props {
  icon: IconName;
  title: string;
  description: string;
  selected: boolean;
  onPress: () => void;
}

/** A single-choice card. Selecting it sinks the card and raises its icon out of the tray. */
export function OptionCard({ icon, title, description, selected, onPress }: Props) {
  const palette = usePalette();
  return (
    <NeuPressable
      onPress={onPress}
      selected={selected}
      radius={radius.lg}
      accessibilityRole="radio"
      accessibilityLabel={`${title}. ${description}`}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, minHeight: 88 }}
    >
      <View
        style={{
          width: 52,
          height: 52,
          borderRadius: 26,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: palette.card,
          boxShadow: selected ? ringShadow(palette.accent, 2) : extrudedShadow('sm'),
        }}
      >
        <Ionicons name={icon} size={24} color={selected ? palette.accent : palette.inkSoft} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <AppText variant="heading">{title}</AppText>
        <AppText variant="caption" tone="muted">
          {description}
        </AppText>
      </View>
      <Ionicons
        name={selected ? 'checkmark-circle' : 'ellipse-outline'}
        size={26}
        color={selected ? palette.accent : palette.inkSoft}
      />
    </NeuPressable>
  );
}
