import { Text, type TextProps } from 'react-native';

import { colors, tabularNums, typography } from '@/theme';

type Variant = keyof typeof typography;
type Tone = 'text' | 'muted' | 'accent' | 'onAccent';

const TONES: Record<Tone, string> = {
  text: colors.text,
  muted: colors.textMuted,
  accent: colors.accent, // large text only (3.8:1 on the base surface)
  onAccent: colors.onAccent,
};

interface Props extends TextProps {
  variant?: Variant;
  tone?: Tone;
  /** Tabular digits, for anything showing money. */
  numeric?: boolean;
}

export function AppText({ variant = 'body', tone = 'text', numeric = false, style, ...rest }: Props) {
  return <Text {...rest} style={[typography[variant], { color: TONES[tone] }, numeric && tabularNums, style]} />;
}
