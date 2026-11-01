import { usePalette } from '@/theme/usePalette';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { monthWeeks } from '@/features/streak/streak';
import type { Expense, Weekday } from '@/types';
import { extrudedShadow } from '@/theme';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

interface Props {
  year: number;
  month: number;
  today: string;
  expenses: Pick<Expense, 'dateKey'>[];
  schoolDays: Weekday[];
  canGoBack: boolean;
  canGoForward: boolean;
  onShift: (delta: -1 | 1) => void;
}

/** Month at a glance. Filled = checked in. Plain = nothing logged, which is fine. Dotted = a day off. */
export function MonthCalendar({ year, month, today, expenses, schoolDays, canGoBack, canGoForward, onShift }: Props) {
  const palette = usePalette();
  const weeks = monthWeeks(year, month, today, expenses, schoolDays);
  const loggedCount = weeks.flat().filter((c) => c?.state === 'logged').length;

  return (
    <View style={{ backgroundColor: palette.card, borderRadius: 22, padding: 16, gap: 12, boxShadow: extrudedShadow('md') }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Arrow icon="chevron-back" label="Previous month" disabled={!canGoBack} onPress={() => onShift(-1)} />
        <View style={{ alignItems: 'center' }} accessibilityLiveRegion="polite">
          <AppText variant="heading">
            {MONTHS[month - 1]} {year}
          </AppText>
          <AppText variant="caption" tone="muted">
            {loggedCount} {loggedCount === 1 ? 'day' : 'days'} checked in
          </AppText>
        </View>
        <Arrow icon="chevron-forward" label="Next month" disabled={!canGoForward} onPress={() => onShift(1)} />
      </View>

      <View style={{ flexDirection: 'row' }}>
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((l, i) => (
          <View key={i} style={{ flex: 1, alignItems: 'center' }}>
            <AppText variant="caption" tone="muted">
              {l}
            </AppText>
          </View>
        ))}
      </View>

      <View style={{ gap: 6 }}>
        {weeks.map((week, wi) => (
          <View key={wi} style={{ flexDirection: 'row' }}>
            {week.map((c, ci) => (
              <View key={ci} style={{ flex: 1, alignItems: 'center' }}>
                {c && (
                  <View
                    accessible
                    accessibilityLabel={`${MONTHS[month - 1]} ${c.day}, ${
                      c.state === 'logged' ? 'checked in' : c.state === 'off' ? 'day off' : c.state === 'future' ? 'upcoming' : 'nothing logged'
                    }${c.isToday ? ', today' : ''}`}
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 17,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: c.state === 'logged' ? palette.accent : c.state === 'open' ? palette.base : 'transparent',
                      borderWidth: c.isToday ? 2 : c.state === 'off' ? 1.5 : 0,
                      borderStyle: c.state === 'off' && !c.isToday ? 'dashed' : 'solid',
                      borderColor: c.isToday ? palette.ink : palette.track,
                      opacity: c.state === 'future' || c.state === 'before' ? 0.4 : 1,
                    }}
                  >
                    {c.state === 'logged' ? (
                      <Ionicons name="checkmark" size={18} color={palette.onAccent} />
                    ) : (
                      <AppText variant="caption" tone="muted" numeric>
                        {c.day}
                      </AppText>
                    )}
                  </View>
                )}
              </View>
            ))}
          </View>
        ))}
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
        <Key label="Checked in" fill={palette.accent} />
        <Key label="Nothing logged" fill={palette.base} />
        <Key label="Day off" dashed />
      </View>
    </View>
  );
}

function Arrow({ icon, label, disabled, onPress }: { icon: 'chevron-back' | 'chevron-forward'; label: string; disabled: boolean; onPress: () => void }) {
  const palette = usePalette();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.base, opacity: disabled ? 0.35 : 1 }}
    >
      <Ionicons name={icon} size={20} color={palette.ink} />
    </Pressable>
  );
}

function Key({ label, fill, dashed }: { label: string; fill?: string; dashed?: boolean }) {
  const palette = usePalette();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: fill ?? 'transparent', borderWidth: dashed ? 1.5 : 0, borderStyle: 'dashed', borderColor: palette.track }} />
      <AppText variant="caption" tone="muted">
        {label}
      </AppText>
    </View>
  );
}
