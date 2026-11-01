import { useTheme } from '@/store/themeStore';
import { palette } from './colors';

export function usePalette() {
  useTheme();
  return palette;
}
