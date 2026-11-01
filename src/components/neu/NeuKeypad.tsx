import { usePalette } from '@/theme/usePalette';
import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { radius } from '@/theme';

import { NeuPressable } from './NeuPressable';

const ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['00', '0', 'back'],
] as const;

const LABELS: Record<string, string> = { '00': 'Double zero', back: 'Delete' };

interface Props {
  /** Receives '0'-'9', '00' or 'back'. */
  onKey: (key: string) => void;
  keyHeight?: number;
}

export function NeuKeypad({ onKey, keyHeight = 56 }: Props) {
  const palette = usePalette();
  return (
    <View style={{ gap: 14 }}>
      {ROWS.map((row, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 14 }}>
          {row.map((key) => (
            <NeuPressable
              key={key}
              onPress={() => onKey(key)}
              size="sm"
              radius={radius.md}
              accessibilityLabel={LABELS[key] ?? key}
              style={{ flex: 1, height: keyHeight, alignItems: 'center', justifyContent: 'center' }}
            >
              {key === 'back' ? (
                <Ionicons name="backspace-outline" size={24} color={palette.ink} />
              ) : (
                <AppText variant="title" numeric>
                  {key}
                </AppText>
              )}
            </NeuPressable>
          ))}
        </View>
      ))}
    </View>
  );
}
