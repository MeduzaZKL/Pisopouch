import { usePalette } from '@/theme/usePalette';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import type { WeekDay } from '@/features/stats/aggregate';
import { extrudedShadow } from '@/theme';
import { formatPeso } from '@/utils/currency';

const HEIGHT = 56;

interface Props {
  week: WeekDay[];
  /** Daily limit, drawn as the top of every track, so a full bar means "used the whole day". */
  limit: number;
}

/** Monday to Sunday at a glance: one track per day, today in a black circle. */
export function WeekStrip({ week, limit }: Props) {
  const palette = usePalette();
  const [picked, setPicked] = useState<string | null>(null);
  const pickedDay = week.find((d) => d.dateKey === picked);
  const total = week.reduce((t, d) => t + d.total, 0);
  const scale = Math.max(1, limit, ...week.map((d) => d.total));
  return (
    <View style={{ backgroundColor: palette.card, borderRadius: 22, padding: 16, gap: 12, boxShadow: extrudedShadow('md') }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <AppText variant="heading" accessibilityRole="header">
          This week
        </AppText>
        <AppText variant="caption" tone="muted" numeric>
          {pickedDay ? `${pickedDay.letter}: ${formatPeso(pickedDay.total)}` : `${formatPeso(total)} spent`}
        </AppText>
      </View>
      <View
        style={{ flexDirection: 'row', gap: 6 }}
      >
        {week.map((d) => {
          const h = d.total > 0 ? Math.max(6, Math.round((d.total / scale) * HEIGHT)) : 0;
          const over = limit > 0 && d.total > limit;
          return (
            <Pressable
              key={d.dateKey}
              onPress={() => setPicked(d.dateKey === picked ? null : d.dateKey)}
              accessibilityRole="button"
              accessibilityLabel={`${d.letter}, ${formatPeso(d.total)}`}
              accessibilityState={{ selected: d.dateKey === picked }}
              style={{ flex: 1, alignItems: 'center', gap: 6, opacity: picked && picked !== d.dateKey ? 0.55 : 1 }}
            >
              <View style={{ width: '100%', maxWidth: 28, height: HEIGHT, borderRadius: 14, backgroundColor: palette.base, justifyContent: 'flex-end', overflow: 'hidden', opacity: d.future ? 0.5 : 1 }}>
                <View style={{ height: h, borderRadius: 14, backgroundColor: over ? palette.red : palette.accent }} />
              </View>
              <View style={{ minWidth: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: d.isToday ? palette.ink : 'transparent' }}>
                <AppText variant="caption" style={{ color: d.isToday ? palette.base : palette.inkSoft, fontWeight: d.isToday ? '700' : '500' }}>
                  {d.letter}
                </AppText>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
