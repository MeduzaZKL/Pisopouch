import { Text, View } from 'react-native';

import { palette } from '@/theme';

export const WORDMARK_FONT = 'PixelifySans_700Bold';

interface Props {
  size?: number;
}

/** "PisoPouch" in the pixel typeface from the logo, two-tone: Piso in ink, Pouch in blue. */
export function Wordmark({ size = 32 }: Props) {
  return (
    <View accessible accessibilityRole="header" accessibilityLabel="PisoPouch">
      <Text
        style={{ fontFamily: WORDMARK_FONT, fontSize: size, lineHeight: size * 1.15, letterSpacing: 0.5, color: palette.ink }}
      >
        Piso<Text style={{ color: palette.accent }}>Pouch</Text>
      </Text>
    </View>
  );
}
