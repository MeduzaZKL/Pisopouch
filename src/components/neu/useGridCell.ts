import { useWindowDimensions } from 'react-native';

import { layout } from '@/theme';

/**
 * Width of one cell in an evenly spaced grid, so rows line up and selecting a cell never changes its size.
 * `max` stops cells from growing huge on wide screens.
 */
export function useGridCell(columns: number, gap: number, max = 96): number {
  const { width } = useWindowDimensions();
  const usable = Math.min(width, 520) - layout.screenPadding * 2;
  return Math.min(max, Math.floor((usable - gap * (columns - 1)) / columns));
}
