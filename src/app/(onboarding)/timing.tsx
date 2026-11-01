import { usePalette } from '@/theme/usePalette';
import { Ionicons } from '@expo/vector-icons';
import { Redirect } from 'expo-router';
import { View } from 'react-native';

import { NeuDayCell, NeuPressable, NeuSurface, useGridCell } from '@/components/neu';
import { OnboardingScaffold } from '@/components/onboarding/OnboardingScaffold';
import { AppText } from '@/components/ui/AppText';
import { WEEK_ORDER } from '@/features/onboarding/copy';
import { useGoNext } from '@/features/onboarding/useStepNavigation';
import { useOnboardingStore } from '@/store/onboardingStore';

const MIN_COVER_DAYS = 1;
const MAX_COVER_DAYS = 60;

export default function TimingScreen() {
  const palette = usePalette();
  const frequency = useOnboardingStore((s) => s.frequency);
  const payWeekday = useOnboardingStore((s) => s.payWeekday);
  const payDay = useOnboardingStore((s) => s.payDay);
  const coverDays = useOnboardingStore((s) => s.coverDays);
  const setPayWeekday = useOnboardingStore((s) => s.setPayWeekday);
  const setPayDay = useOnboardingStore((s) => s.setPayDay);
  const setCoverDays = useOnboardingStore((s) => s.setCoverDays);
  const goNext = useGoNext('timing');
  const dateCell = useGridCell(7, 10, 52);
  const wideCell = useGridCell(4, 14, 90);

  // Daily allowances have no timing step.
  if (!frequency) return <Redirect href="/frequency" />;
  if (frequency === 'daily') return <Redirect href="/fixed-costs" />;

  if (frequency === 'weekly') {
    return (
      <OnboardingScaffold
        step="timing"
        title="Which day does it arrive?"
        subtitle="Your weekly budget starts over on this day."
        ctaLabel="Continue"
        onCta={goNext}
      >
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }} accessibilityRole="radiogroup">
          {WEEK_ORDER.map(({ day, short, long }) => (
            <NeuDayCell
              key={day}
              label={short}
              accessibilityLabel={long}
              width={wideCell}
              selected={payWeekday === day}
              onPress={() => setPayWeekday(day)}
            />
          ))}
        </View>
      </OnboardingScaffold>
    );
  }

  if (frequency === 'monthly') {
    return (
      <OnboardingScaffold
        step="timing"
        title="Which day of the month?"
        subtitle="Your monthly budget starts over on this day. In shorter months we use the last day."
        ctaLabel="Continue"
        onCta={goNext}
      >
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }} accessibilityRole="radiogroup">
          {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
            <NeuDayCell
              key={day}
              label={String(day)}
              accessibilityLabel={`Day ${day}`}
              width={dateCell}
              height={dateCell}
              selected={payDay === day}
              onPress={() => setPayDay(day)}
            />
          ))}
        </View>
      </OnboardingScaffold>
    );
  }

  // Irregular: how many days the money has to last.
  const change = (delta: number) => setCoverDays(Math.min(MAX_COVER_DAYS, Math.max(MIN_COVER_DAYS, coverDays + delta)));

  return (
    <OnboardingScaffold
      step="timing"
      title="How many days should it last?"
      subtitle="We will spread it over that many days, starting today."
      ctaLabel="Continue"
      onCta={goNext}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <NeuPressable
          onPress={() => change(-1)}
          disabled={coverDays <= MIN_COVER_DAYS}
          radius={30}
          accessibilityLabel="One day fewer"
          style={{ width: 60, height: 60, alignItems: 'center', justifyContent: 'center' }}
        >
          <Ionicons name="remove" size={26} color={palette.ink} />
        </NeuPressable>

        <NeuSurface variant="inset" style={{ flex: 1, paddingVertical: 18, alignItems: 'center' }}>
          <View
            accessible
            accessibilityLiveRegion="polite"
            accessibilityLabel={`${coverDays} ${coverDays === 1 ? 'day' : 'days'}`}
            style={{ alignItems: 'center' }}
          >
            <AppText variant="display" numeric>
              {coverDays}
            </AppText>
            <AppText variant="caption" tone="muted">
              {coverDays === 1 ? 'day' : 'days'}
            </AppText>
          </View>
        </NeuSurface>

        <NeuPressable
          onPress={() => change(1)}
          disabled={coverDays >= MAX_COVER_DAYS}
          radius={30}
          accessibilityLabel="One day more"
          style={{ width: 60, height: 60, alignItems: 'center', justifyContent: 'center' }}
        >
          <Ionicons name="add" size={26} color={palette.ink} />
        </NeuPressable>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }} accessibilityRole="radiogroup">
        {[3, 5, 7, 14].map((days) => (
          <NeuDayCell
            key={days}
            label={`${days} days`}
            width={wideCell}
            selected={coverDays === days}
            onPress={() => setCoverDays(days)}
          />
        ))}
      </View>
    </OnboardingScaffold>
  );
}
