import { Redirect } from 'expo-router';
import { View } from 'react-native';

import { NeuDayCell, useGridCell } from '@/components/neu';
import { OnboardingScaffold } from '@/components/onboarding/OnboardingScaffold';
import { AppText } from '@/components/ui/AppText';
import { WEEK_ORDER } from '@/features/onboarding/copy';
import { useGoNext } from '@/features/onboarding/useStepNavigation';
import { useOnboardingStore } from '@/store/onboardingStore';

export default function SchoolDaysScreen() {
  const frequency = useOnboardingStore((s) => s.frequency);
  const schoolDays = useOnboardingStore((s) => s.schoolDays);
  const toggleSchoolDay = useOnboardingStore((s) => s.toggleSchoolDay);
  const goNext = useGoNext('school-days');
  const cell = useGridCell(4, 14, 90);

  if (!frequency) return <Redirect href="/frequency" />;
  const daily = frequency === 'daily';

  const count = schoolDays.length;

  return (
    <OnboardingScaffold
      step="school-days"
      title={daily ? 'Which days do you get allowance?' : 'Which days do you go to school?'}
      subtitle={
        daily
          ? 'No classes usually means no allowance. Leave out the days money doesn\'t come in.'
          : 'Your money is spread across these days. Days you leave out get nothing set aside.'
      }
      ctaLabel="Continue"
      onCta={goNext}
      ctaDisabled={count === 0}
    >
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
        {WEEK_ORDER.map(({ day, short, long }) => (
          <NeuDayCell
            key={day}
            label={short}
            accessibilityLabel={long}
            role="checkbox"
            width={cell}
            selected={schoolDays.includes(day)}
            onPress={() => toggleSchoolDay(day)}
          />
        ))}
      </View>

      <AppText variant="label" tone="muted" accessibilityLiveRegion="polite">
        {count === 0
          ? 'Pick at least one day'
          : daily
            ? `Allowance on ${count} ${count === 1 ? 'day' : 'days'} a week`
            : `${count} school ${count === 1 ? 'day' : 'days'} a week`}
      </AppText>
    </OnboardingScaffold>
  );
}
