/** Nunito, a rounded sans, loaded in the root layout. One file per weight (native can't synthesise them). */
export const FONT_FILES = {
  Nunito_400Regular: require('../../assets/fonts/Nunito_400Regular.ttf'),
  Nunito_500Medium: require('../../assets/fonts/Nunito_500Medium.ttf'),
  Nunito_600SemiBold: require('../../assets/fonts/Nunito_600SemiBold.ttf'),
  Nunito_700Bold: require('../../assets/fonts/Nunito_700Bold.ttf'),
  Nunito_800ExtraBold: require('../../assets/fonts/Nunito_800ExtraBold.ttf'),
};

/** The font family for a CSS-style weight. Unknown weights fall back to regular. */
export function fontFamilyFor(weight: string | number | undefined): string {
  switch (String(weight ?? '400')) {
    case '500':
      return 'Nunito_500Medium';
    case '600':
      return 'Nunito_600SemiBold';
    case '700':
    case 'bold':
      return 'Nunito_700Bold';
    case '800':
    case '900':
      return 'Nunito_800ExtraBold';
    default:
      return 'Nunito_400Regular';
  }
}

export const typography = {
  display: { fontSize: 48, lineHeight: 54, fontWeight: '800', letterSpacing: -1.2 },
  title: { fontSize: 28, lineHeight: 34, fontWeight: '800', letterSpacing: -0.6 },
  heading: { fontSize: 17, lineHeight: 22, fontWeight: '700', letterSpacing: -0.2 },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '500' },
  label: { fontSize: 15, lineHeight: 20, fontWeight: '700' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '600' },
} as const;

/** Spread into any style that shows money so digits don't jitter as values change. */
export const tabularNums = { fontVariant: ['tabular-nums'] } as const;
