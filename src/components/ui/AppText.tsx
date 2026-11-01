import { StyleSheet, Text, type TextProps } from 'react-native';

import { colors, tabularNums, typography } from '@/theme';
import { fontFamilyFor } from '@/theme/typography';

type Variant = keyof typeof typography;
type Tone = 'text' | 'muted' | 'accent' | 'onAccent';

const tones = (): Record<Tone, string> => ({
  text: colors.text,
  muted: colors.textMuted,
  accent: colors.accent, // large text only (3.8:1 on the base surface)
  onAccent: colors.onAccent,
});

interface Props extends TextProps {
  variant?: Variant;
  tone?: Tone;
  /** Tabular digits, for anything showing money. */
  numeric?: boolean;
}

export function AppText({ variant = 'body', tone = 'text', numeric = false, style, ...rest }: Props) {
  const flat = StyleSheet.flatten([typography[variant], style]) as { fontWeight?: string; fontFamily?: string };
  // Custom fonts ship one file per weight, so pick the family from the weight and drop fontWeight.
  const font = flat.fontFamily ? undefined : { fontFamily: fontFamilyFor(flat.fontWeight), fontWeight: undefined };
  return <Text {...rest} style={[typography[variant], { color: tones()[tone] }, numeric && tabularNums, style, font]} />;
}
