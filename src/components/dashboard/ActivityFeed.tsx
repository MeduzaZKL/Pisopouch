import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';
import Animated, { Easing, FadeInDown, LinearTransition, ReduceMotion } from 'react-native-reanimated';

import { SwipeToDeleteRow } from '@/components/ui/SwipeToDeleteRow';
import { AppText } from '@/components/ui/AppText';
import { iconForPreset } from '@/features/expenses/presets';
import { extrudedShadow, palette } from '@/theme';
import type { Expense } from '@/types';
import { formatPeso } from '@/utils/currency';

const ROW_RADIUS = 18;
const EASE = Easing.bezier(0.16, 1, 0.3, 1);

const timeOf = (ms: number): string =>
  new Date(ms).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

interface Props {
  /** Today's expenses, newest first. */
  expenses: Expense[];
  onDelete: (id: string) => void;
}

/** Today's log. Swipe a row left to delete it. */
export function ActivityFeed({ expenses, onDelete }: Props) {
  if (expenses.length === 0) {
    return (
      <View style={{ paddingVertical: 8 }}>
        <AppText variant="body" tone="muted">
          Nothing logged yet today. Tap a tile above to log your first expense.
        </AppText>
      </View>
    );
  }

  return (
    <View style={{ gap: 14 }}>
      {expenses.map((expense) => (
        <Animated.View
          key={expense.id}
          entering={FadeInDown.duration(300).easing(EASE).reduceMotion(ReduceMotion.System)}
          layout={LinearTransition.duration(200).easing(EASE).reduceMotion(ReduceMotion.System)}
        >
        <SwipeToDeleteRow
          radius={ROW_RADIUS}
          accessibilityLabel={`${expense.label}, ${formatPeso(expense.amount)}, ${timeOf(expense.createdAt)}`}
          onDelete={() => onDelete(expense.id)}
        >
          <View
            style={{
              height: 64,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              paddingHorizontal: 16,
              borderRadius: ROW_RADIUS,
              backgroundColor: palette.card,
              boxShadow: extrudedShadow('sm'),
            }}
          >
            <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: palette.base, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name={iconForPreset(expense.presetId)} size={20} color={palette.ink} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="heading" numberOfLines={1}>
                {expense.label}
              </AppText>
              <AppText variant="caption" tone="muted">
                {timeOf(expense.createdAt)}
              </AppText>
            </View>
            <AppText variant="heading" numeric>
              {formatPeso(expense.amount)}
            </AppText>
          </View>
        </SwipeToDeleteRow>
        </Animated.View>
      ))}
    </View>
  );
}
