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
  x: number;
  y: number;
  blur: number;
  spread?: number;
  color: string;
}

type BoxShadow = ViewStyle['boxShadow'];

function build(layers: Layer[]): BoxShadow {
  if (Platform.OS === 'web') {
    return layers.map((l) => `${l.x}px ${l.y}px ${l.blur}px ${l.spread ?? 0}px ${l.color}`).join(', ');
  }
  return layers.map((l) => ({
    offsetX: l.x,
    offsetY: l.y,
    blurRadius: l.blur,
    spreadDistance: l.spread ?? 0,
    color: l.color,
  }));
}

/** Raised card: a soft, low shadow. */
export function extrudedShadow(size: NeuSize = 'md'): BoxShadow {
  const { y, blur, alpha } = SIZES[size];
  return build([
    { x: 0, y, blur, color: `rgba(16,19,25,${alpha})` },
    { x: 0, y: 0, blur: 1, color: 'rgba(16,19,25,0.05)' },
  ]);
}

/** A thin ring, used for nested tiles and selected states. */
export function ringShadow(color: string = palette.line, width = 1.5): BoxShadow {
  return build([{ x: 0, y: 0, blur: 0, spread: width, color }]);
}

/** Nested tile: hairline ring plus a whisper of lift. */
export function insetShadow(_size: NeuSize = 'md', _tone: InsetTone = 'surface', line: string = palette.line): BoxShadow {
  return build([
    { x: 0, y: 0, blur: 0, spread: 1.5, color: line },
    { x: 0, y: 1, blur: 3, color: 'rgba(16,19,25,0.05)' },
  ]);
}
