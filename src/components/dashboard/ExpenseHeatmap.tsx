import { usePalette } from '@/theme/usePalette';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, View, useWindowDimensions } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { NeuSurface } from '@/components/neu';
import { buildHistory, loggedDaysIn, type HeatCell, type HeatLevel } from '@/features/expenses/history';
import { layout } from '@/theme';
import type { DateKey, Expense } from '@/types';
import { easeOut, MOTION, useNative } from '@/utils/anim';
import { EnterView } from '@/components/ui/EnterView';
import { formatPeso } from '@/utils/currency';
import { parseDateKey } from '@/utils/dates';

const WEEKS = 15;
const GAP = 4;
const LABEL_W = 16;
const DAY_LABELS = ['M', '', 'W', '', 'F', '', ''];

const monthShort = (key: DateKey) =>
  new Date(2000, parseDateKey(key).month - 1, 1).toLocaleDateString('en-US', { month: 'short' });

const longDate = (key: DateKey) => {
  const { year, month, day } = parseDateKey(key);
  return new Date(year, month - 1, day).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
};

interface Props {
  expenses: Expense[];
  today: DateKey;
  /** What a typical day allows. Colors are relative to this. */
  typicalLimit: number;
}

/** A GitHub-style grid of the last 15 weeks: one square per day, colored by how much was spent. */
export function ExpenseHeatmap({ expenses, today, typicalLimit }: Props) {
  const palette = usePalette();
  // Blue ramps up with spending; red means past the limit.
  const FILL: Record<HeatLevel, string> = {
    none: palette.heatmapEmpty,
    1: palette.heatmapLow,
    2: palette.accentMedium,
    3: palette.accent,
    over: palette.red,
  };
  const { width } = useWindowDimensions();
  const [picked, setPicked] = useState<DateKey | null>(null);
  const reveal = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(reveal, { toValue: 1, duration: MOTION.slow, easing: easeOut, useNativeDriver: useNative }).start();
  }, [reveal]);

  const columns = useMemo(() => buildHistory(expenses, today, WEEKS, typicalLimit), [expenses, today, typicalLimit]);
  const summary = useMemo(() => loggedDaysIn(columns, today, 30), [columns, today]);

  const inner = Math.min(width, 520) - layout.screenPadding * 2 - 32; // card padding
  const cell = Math.max(10, Math.floor((inner - LABEL_W - GAP * WEEKS) / WEEKS));

  const byKey = useMemo(() => {
    const m = new Map<DateKey, HeatCell>();
    columns.flat().forEach((c) => m.set(c.dateKey, c));
    return m;
  }, [columns]);

  const focus = byKey.get(picked ?? today);
  const describe = (c: HeatCell) => {
    if (c.total === 0) return `${longDate(c.dateKey)}: nothing logged`;
    const diff = c.total - typicalLimit;
    const tail =
      typicalLimit > 0 ? (diff > 0 ? `, ${formatPeso(diff)} over` : `, ${formatPeso(-diff)} under`) : '';
    return `${longDate(c.dateKey)}: ${formatPeso(c.total)} spent${tail}`;
  };

  return (
    <NeuSurface variant="extruded" size="md" radius={22} style={{ padding: 16, gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <AppText variant="label">Last {WEEKS} weeks</AppText>
        <AppText variant="caption" tone="muted">
          Logged {summary.logged} of last {summary.of} days
        </AppText>
      </View>

      <View style={{ flexDirection: 'row', gap: GAP }}>
        <View style={{ width: LABEL_W, paddingTop: 16 + GAP, gap: GAP }}>
          {DAY_LABELS.map((l, i) => (
            <View key={i} style={{ height: cell, justifyContent: 'center' }}>
              <AppText variant="caption" tone="muted" style={{ fontSize: 10, lineHeight: 12 }}>
                {l}
              </AppText>
            </View>
          ))}
        </View>

        {columns.map((column, w) => {
          const first = column[0].dateKey;
          const prev = w > 0 ? columns[w - 1][0].dateKey : null;
          const showMonth = prev === null || parseDateKey(first).month !== parseDateKey(prev).month;
          return (
            <Animated.View
              key={first}
              style={{
                width: cell,
                gap: GAP,
                opacity: reveal.interpolate({ inputRange: [(w / WEEKS) * 0.7, (w / WEEKS) * 0.7 + 0.3], outputRange: [0, 1], extrapolate: 'clamp' }),
                transform: [
                  { scale: reveal.interpolate({ inputRange: [(w / WEEKS) * 0.7, (w / WEEKS) * 0.7 + 0.3], outputRange: [0.4, 1], extrapolate: 'clamp' }) },
                ],
              }}
            >
              <View style={{ height: 16, overflow: 'visible' }}>
                {showMonth && (
                  <AppText
                    variant="caption"
                    tone="muted"
                    style={{ position: 'absolute', left: 0, width: 36, fontSize: 10, lineHeight: 14 }}
                  >
                    {monthShort(first)}
                  </AppText>
                )}
              </View>
              {column.map((c) =>
                c.future ? (
                  <View key={c.dateKey} style={{ width: cell, height: cell }} />
                ) : (
                  <Pressable
                    key={c.dateKey}
                    onPress={() => setPicked(c.dateKey)}
                    accessibilityRole="button"
                    accessibilityLabel={describe(c)}
                    hitSlop={2}
                    style={{
                      width: cell,
                      height: cell,
                      borderRadius: 4,
                      backgroundColor: FILL[c.level],
                      boxShadow: c.dateKey === (picked ?? today) ? `0 0 0 2px ${palette.ink}` : undefined,
                    }}
                  />
                ),
              )}
            </Animated.View>
          );
        })}
      </View>

      {focus && (
        <EnterView key={focus.dateKey}>
          <AppText variant="label" accessibilityLiveRegion="polite">
            {describe(focus)}
          </AppText>
        </EnterView>
      )}

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 6 }}>
        <AppText variant="caption" tone="muted">
          Less
        </AppText>
        {(['none', 1, 2, 3] as HeatLevel[]).map((l) => (
          <View key={String(l)} style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: FILL[l] }} />
        ))}
        <AppText variant="caption" tone="muted">
          More
        </AppText>
        <View style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: FILL.over, marginLeft: 8 }} />
        <AppText variant="caption" tone="muted">
          Over limit
        </AppText>
      </View>
    </NeuSurface>
  );
}
