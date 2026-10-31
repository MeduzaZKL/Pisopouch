import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Kuwi } from '@/components/ui/Kuwi';
import { streakMessage, type CalendarDay, type StreakSummary } from '@/features/streak/streak';
import { palette } from '@/theme';

const HERO = '#0E5F94';

interface Props {
  summary: StreakSummary;
  week: (CalendarDay & { letter: string })[];
}

/** The big number, Kuwi, and this week's check-ins. Days without a log stay quiet, never red. */
export function StreakHero({ summary, week }: Props) {
  const days = summary.current;
  return (
    <View style={{ backgroundColor: HERO, borderRadius: 26, padding: 20, gap: 14, overflow: 'hidden' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1, gap: 2 }} accessible accessibilityLabel={`Current streak, ${days} ${days === 1 ? 'day' : 'days'}`}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Ionicons name="flame" size={16} color="#FFD27A" />
            <AppText variant="caption" style={{ color: 'rgba(255,255,255,0.85)' }}>
              Current streak
            </AppText>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
            <AppText variant="display" numeric style={{ color: palette.white, fontSize: 64, lineHeight: 70 }}>
              {days}
            </AppText>
            <AppText variant="heading" style={{ color: palette.white }}>
              {days === 1 ? 'day' : 'days'}
            </AppText>
          </View>
        </View>
        <Kuwi mood={summary.todayLogged ? 'celebrate' : 'happy'} size={96} hopKey={summary.current} />
      </View>

      <AppText variant="label" style={{ color: palette.white }}>
        {streakMessage(summary)}
      </AppText>

      <View
        style={{ flexDirection: 'row', gap: 6, backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 20, padding: 10 }}
        accessibilityRole="summary"
        accessibilityLabel={`This week. ${week.map((d) => `${d.letter}: ${d.state === 'logged' ? 'checked in' : d.state === 'future' ? 'upcoming' : 'not logged'}`).join(', ')}`}
      >
        {week.map((d) => {
          const on = d.state === 'logged';
          return (
            <View key={d.dateKey} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
              <AppText variant="caption" style={{ color: d.isToday ? palette.white : 'rgba(255,255,255,0.7)', fontWeight: d.isToday ? '700' : '500' }}>
                {d.letter}
              </AppText>
              <View
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 15,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: on ? palette.white : 'rgba(255,255,255,0.15)',
                  borderWidth: d.isToday && !on ? 2 : 0,
                  borderColor: palette.white,
                  opacity: d.state === 'future' ? 0.5 : 1,
                }}
              >
                {on && <Ionicons name="checkmark" size={18} color={HERO} />}
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}
