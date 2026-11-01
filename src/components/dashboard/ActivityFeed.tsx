import { usePalette } from '@/theme/usePalette';
import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { EnterView } from '@/components/ui/EnterView';
import { SwipeToDeleteRow } from '@/components/ui/SwipeToDeleteRow';
import { AppText } from '@/components/ui/AppText';
import { iconForPreset } from '@/features/expenses/presets';
import { extrudedShadow } from '@/theme';
import type { Expense } from '@/types';
import { formatPeso } from '@/utils/currency';

const ROW_RADIUS = 18;

const timeOf = (ms: number): string =>
  new Date(ms).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

interface Props {
  /** Today's expenses, newest first. */
  expenses: Expense[];
  onDelete: (id: string) => void;
}

/** Today's log. Swipe a row left to delete it. */
export function ActivityFeed({ expenses, onDelete }: Props) {
  const palette = usePalette();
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
        <EnterView key={expense.id}>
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
        </EnterView>
      ))}
    </View>
  );
}
