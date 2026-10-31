import type { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { View } from 'react-native';

import { OptionCard } from '@/components/neu';
import { Kuwi } from '@/components/ui/Kuwi';
import { OnboardingScaffold } from '@/components/onboarding/OnboardingScaffold';
import { useGoNext } from '@/features/onboarding/useStepNavigation';
import { useOnboardingStore } from '@/store/onboardingStore';
import type { AllowanceFrequency } from '@/types';

const OPTIONS: {
  value: AllowanceFrequency;
  title: string;
  description: string;
  icon: ComponentProps<typeof Ionicons>['name'];
}[] = [
  { value: 'daily', title: 'Every day', description: 'I get money on the days I have class', icon: 'sunny-outline' },
  { value: 'weekly', title: 'Every week', description: 'One amount that has to last the week', icon: 'calendar-outline' },
  {
    value: 'monthly',
    title: 'Every month',
    description: 'One amount that has to last the month',
    icon: 'calendar-number-outline',
  },
  { value: 'irregular', title: 'It varies', description: 'I get money whenever I can', icon: 'shuffle-outline' },
];

export default function FrequencyScreen() {
  const frequency = useOnboardingStore((s) => s.frequency);
  const setFrequency = useOnboardingStore((s) => s.setFrequency);
  const goNext = useGoNext('frequency');

  return (
    <OnboardingScaffold
      step="frequency"
      title="How do you get your allowance?"
      subtitle="Pick the closest match. You can change this later."
      ctaLabel="Continue"
      onCta={goNext}
      ctaDisabled={frequency === null}
    >
      <View style={{ alignItems: 'center', marginTop: -12, marginBottom: -4 }}>
        <Kuwi mood="happy" size={64} />
      </View>
      <View style={{ gap: 20 }} accessibilityRole="radiogroup">
        {OPTIONS.map((option) => (
          <OptionCard
            key={option.value}
            icon={option.icon}
            title={option.title}
            description={option.description}
            selected={frequency === option.value}
            onPress={() => setFrequency(option.value)}
          />
        ))}
      </View>
    </OnboardingScaffold>
  );
}
