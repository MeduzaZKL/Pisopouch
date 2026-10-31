import { Redirect } from 'expo-router';
import { View } from 'react-native';

import { NeuChip, NeuKeypad } from '@/components/neu';
import { AmountDisplay } from '@/components/onboarding/AmountDisplay';
import { OnboardingScaffold } from '@/components/onboarding/OnboardingScaffold';
import { amountToText, applyKey, textToAmount } from '@/features/onboarding/amountInput';
import { PERIOD_LABEL } from '@/features/onboarding/copy';
import { useGoNext } from '@/features/onboarding/useStepNavigation';
import { useOnboardingStore } from '@/store/onboardingStore';
import type { AllowanceFrequency } from '@/types';
import { formatPeso } from '@/utils/currency';

const COPY: Record<AllowanceFrequency, { title: string; subtitle: string; suggestions: number[] }> = {
  daily: {
    title: 'How much do you get each day?',
    subtitle: 'Include everything you are given for the day.',
    suggestions: [150, 175, 200],
  },
  weekly: {
    title: 'How much do you get each week?',
    subtitle: 'The whole amount that has to last the week.',
    suggestions: [750, 1000, 1500],
  },
  monthly: {
    title: 'How much do you get each month?',
    subtitle: 'The whole amount that has to last the month.',
    suggestions: [3000, 4000, 5000],
  },
  irregular: {
    title: 'How much did you just receive?',
    subtitle: 'Enter the amount you have right now. You can add another top-up later.',
    suggestions: [300, 500, 1000],
  },
};

export default function AmountScreen() {
  const frequency = useOnboardingStore((s) => s.frequency);
  const amount = useOnboardingStore((s) => s.amount);
  const setAmount = useOnboardingStore((s) => s.setAmount);
  const goNext = useGoNext('amount');

  if (!frequency) return <Redirect href="/frequency" />;

  const copy = COPY[frequency];
  const text = amountToText(amount);

  return (
    <OnboardingScaffold
      step="amount"
      title={copy.title}
      subtitle={copy.subtitle}
      ctaLabel="Continue"
      onCta={goNext}
      ctaDisabled={amount <= 0}
      keypad={<NeuKeypad keyHeight={50} onKey={(key) => setAmount(textToAmount(applyKey(text, key)))} />}
    >
      <AmountDisplay value={amount} caption={`per ${PERIOD_LABEL[frequency]}`} />

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
        {copy.suggestions.map((value) => (
          <NeuChip key={value} label={formatPeso(value)} onPress={() => setAmount(value)} />
        ))}
      </View>
    </OnboardingScaffold>
  );
}
