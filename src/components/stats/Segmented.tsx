import { usePalette } from '@/theme/usePalette';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { layout } from '@/theme';

interface Option {
  id: string;
  label: string;
  accessibilityLabel?: string;
}

interface Props {
  options: Option[];
  value: string;
  onChange: (id: string) => void;
}

/** Gray track with a white pill under the chosen option. Fits one row down to 320px wide. */
export function Segmented({ options, value, onChange }: Props) {
  const palette = usePalette();
  return (
    <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', padding: 4, borderRadius: 18, backgroundColor: palette.pressed }}>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <Pressable
            key={o.id}
            onPress={() => onChange(o.id)}
            accessibilityRole="radio"
            accessibilityLabel={o.accessibilityLabel ?? o.label}
            accessibilityState={{ checked: on }}
            style={{
              flex: 1,
              minHeight: layout.minTouchTarget - 4,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 14,
              backgroundColor: on ? palette.card : 'transparent',
              boxShadow: on ? '0px 1px 4px rgba(16,19,25,0.12)' : undefined,
            }}
          >
            <AppText variant="label" tone={on ? 'text' : 'muted'} numberOfLines={1}>
              {o.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
