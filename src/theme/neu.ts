import { Platform, type ViewStyle } from 'react-native';

import { palette } from './colors';

/**
 * Surface helpers. Flat, light cards: white on a light-gray page, separated by a very soft shadow.
 * Nested tiles and selected states use a thin ring instead of depth.
 *
 * Native uses React Native's `boxShadow` object syntax; web gets the equivalent CSS string.
 * (File and helper names keep the early "neu" naming; nothing here is neumorphic any more.)
 */

export type NeuSize = 'sm' | 'md' | 'lg';
export type InsetTone = 'surface' | 'accent';

const SIZES: Record<NeuSize, { y: number; blur: number; alpha: number }> = {
  sm: { y: 1, blur: 3, alpha: 0.07 },
  md: { y: 2, blur: 10, alpha: 0.07 },
  lg: { y: 8, blur: 24, alpha: 0.1 },
};

interface Layer {
  inset?: boolean;
  x: number;
  y: number;
  blur: number;
  spread?: number;
  color: string;
}

type BoxShadow = ViewStyle['boxShadow'];

function build(layers: Layer[]): BoxShadow {
  if (Platform.OS === 'web') {
    return layers.map((l) => `${l.inset ? 'inset ' : ''}${l.x}px ${l.y}px ${l.blur}px ${l.spread ?? 0}px ${l.color}`).join(', ');
  }
  return layers.map((l) => ({
    ...(l.inset ? { inset: true } : null),
    offsetX: l.x,
    offsetY: l.y,
    blurRadius: l.blur,
    spreadDistance: l.spread ?? 0,
    color: l.color,
  }));
}

const isDark = (): boolean => palette.shadowRgb === '0,0,0';

/**
 * Raised card: a tight contact shadow, a wide soft one, and a faint light edge along the top so it
 * reads as a lifted piece of paper rather than a flat box.
 */
export function extrudedShadow(size: NeuSize = 'md'): BoxShadow {
  const { y, blur, alpha } = SIZES[size];
  const dark = isDark();
  const tint = dark ? '0,0,0' : '34,48,82';
  return build([
    { x: 0, y: 1, blur: 2, color: `rgba(${palette.shadowRgb},${Math.min(0.6, alpha * 0.8 * palette.shadowBoost)})` },
    { x: 0, y: y * 3, blur: blur * 2.4, spread: -2, color: `rgba(${tint},${dark ? 0.45 : alpha * 1.6})` },
    { inset: true, x: 0, y: 1, blur: 0, color: dark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.95)' },
  ]);
}

/** A gradient as a style, for web (CSS) and native (RN background images). */
export function gradient(css: string): ViewStyle {
  return (Platform.OS === 'web' ? { backgroundImage: css } : { experimental_backgroundImage: css }) as ViewStyle;
}

/** Fill for cards: white with a barely-there fade to a cool gray at the bottom. */
export function cardFill(): ViewStyle {
  return { backgroundColor: palette.card, ...gradient(`linear-gradient(180deg, ${palette.cardTop}, ${palette.cardBottom})`) };
}

/** Fill for primary buttons: the accent, a little lighter at the top. */
export function accentFill(): ViewStyle {
  return { backgroundColor: palette.accent, ...gradient(`linear-gradient(180deg, ${palette.accentTop}, ${palette.accent})`) };
}

/** Page background: the flat base with a soft blue glow fading down from the top. */
export function pageFill(): ViewStyle {
  return { backgroundColor: palette.base, ...gradient(`linear-gradient(180deg, ${palette.glow} 0px, ${palette.base} 340px)`) };
}

/** A thin ring, used for nested tiles and selected states. */
export function ringShadow(color: string = palette.line, width = 1.5): BoxShadow {
  return build([{ x: 0, y: 0, blur: 0, spread: width, color }]);
}

/** Nested tile: hairline ring plus a whisper of lift. */
export function insetShadow(_size: NeuSize = 'md', _tone: InsetTone = 'surface'): BoxShadow {
  return build([
    { x: 0, y: 0, blur: 0, spread: 1.5, color: palette.line },
    { x: 0, y: 1, blur: 3, color: `rgba(${palette.shadowRgb},${Math.min(0.5, 0.05 * palette.shadowBoost)})` },
  ]);
}
