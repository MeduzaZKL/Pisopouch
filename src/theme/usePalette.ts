import { useAppearanceStore } from '@/store/appearanceStore';

import { darkPalette, palette } from './colors';

/** Subscribe to appearance so mounted screens and sheets update without remounting. */
export function usePalette() {
  return useAppearanceStore((s) => s.darkMode) ? darkPalette : palette;
}
