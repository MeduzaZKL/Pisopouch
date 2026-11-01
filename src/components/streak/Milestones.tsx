import { usePalette } from '@/theme/usePalette';
import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { milestoneStates, nextMilestone } from '@/features/streak/streak';
import { extrudedShadow } from '@/theme';

interface Props {
  best: number;
  current: number;
}

/** Badges are earned by the best streak, so a fresh start never takes one away. */
export function Milestones({ best, current }: Props) {
  const palette = usePalette();
  const states = milestoneStates(best);
  const next = nextMilestone(best);
  return (
    <View style={{ backgroundColor: palette.card, borderRadius: 22, padding: 16, gap: 14, boxShadow: extrudedShadow('md') }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {states.map((m) => (
          <View
            key={m.days}
            accessible
            accessibilityLabel={`${m.title}, ${m.days} days, ${m.earned ? 'earned' : 'not yet'}`}
            style={{ flexGrow: 1, flexBasis: '28%', minWidth: 88, alignItems: 'center', gap: 6, paddingVertical: 12, borderRadius: 18, backgroundColor: m.earned ? palette.accentSoft : palette.base }}
          >
            <View style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: m.earned ? palette.accent : palette.track }}>
              <Ionicons name={m.earned ? 'ribbon' : 'lock-closed'} size={m.earned ? 22 : 18} color={m.earned ? palette.onAccent : palette.ink} />
            </View>
            <AppText variant="label" numeric>
              {m.days} days
            </AppText>
            <AppText variant="caption" tone="muted" numberOfLines={1}>
              {m.title}
            </AppText>
          </View>
        ))}
      </View>
      <AppText variant="caption" tone="muted">
        {next
          ? `Next badge: ${next.days} days. ${Math.max(0, next.days - current)} more ${Math.max(0, next.days - current) === 1 ? 'day' : 'days'} of check-ins to go.`
          : 'You have every badge. Thank you for checking in.'}
      </AppText>
    </View>
  );
}
