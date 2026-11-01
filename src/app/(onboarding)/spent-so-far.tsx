import { usePalette } from '@/theme/usePalette';
import { Ionicons } from '@expo/vector-icons';
import { Redirect } from 'expo-router';
import { View } from 'react-native';

import { NeuKeypad } from '@/components/neu';
import { AmountDisplay } from '@/components/onboarding/AmountDisplay';
import { OnboardingScaffold } from '@/components/onboarding/OnboardingScaffold';
import { AppText } from '@/components/ui/AppText';
import { amountToText, applyKey, textToAmount } from '@/features/onboarding/amountInput';
import { PERIOD_LABEL } from '@/features/onboarding/copy';
import { useGoNext } from '@/features/onboarding/useStepNavigation';
import { useOnboardingStore } from '@/store/onboardingStore';

import { formatPeso } from '@/utils/currency';

export default function SpentSoFarScreen() {
  const palette = usePalette();
  const frequency = useOnboardingStore((s) => s.frequency);
  const amount = useOnboardingStore((s) => s.amount);
  const fixedCosts = useOnboardingStore((s) => s.fixedCosts);
  const alreadySpent = useOnboardingStore((s) => s.alreadySpent);
  const setAlreadySpent = useOnboardingStore((s) => s.setAlreadySpent);
  const goNext = useGoNext('spent-so-far');

  // Only weekly and monthly allowances can already be partly spent.
  if (!frequency) return <Redirect href="/frequency" />;
  if (frequency !== 'weekly' && frequency !== 'monthly') return <Redirect href="/summary" />;

  const period = PERIOD_LABEL[frequency];
  const available = Math.max(0, amount - fixedCosts);
  const tooHigh = alreadySpent > available;
  const text = amountToText(alreadySpent);

  return (
    <OnboardingScaffold
      step="spent-so-far"
      title={`Spent any of it already?`}
      subtitle={`If you got this ${period}'s allowance a few days ago, enter what is already gone so today's number is right. Leave it at zero if you just got it.`}
      ctaLabel={alreadySpent === 0 ? 'Nothing spent yet, continue' : 'Continue'}
      onCta={goNext}
      ctaDisabled={tooHigh}
      keypad={<NeuKeypad keyHeight={46} onKey={(key) => setAlreadySpent(textToAmount(applyKey(text, key)))} />}
    >
      <AmountDisplay compact value={alreadySpent} caption={`already spent this ${period}`} />

      {tooHigh ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }} accessibilityLiveRegion="polite">
          <Ionicons name="alert-circle" size={20} color={palette.red} />
          <AppText variant="label" style={{ color: palette.red, flex: 1 }}>
            That is more than the {formatPeso(available)} you have to spend. Lower it.
          </AppText>
        </View>
      ) : (
        <AppText variant="label" tone="muted" accessibilityLiveRegion="polite">
          {formatPeso(available - alreadySpent)} left to spend this {period}
        </AppText>
      )}
    </OnboardingScaffold>
  );
}
