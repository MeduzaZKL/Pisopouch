import { Ionicons } from '@expo/vector-icons';
import { Redirect } from 'expo-router';
import { View } from 'react-native';

import { NeuChip, NeuKeypad } from '@/components/neu';
import { AmountDisplay } from '@/components/onboarding/AmountDisplay';
import { OnboardingScaffold } from '@/components/onboarding/OnboardingScaffold';
import { AppText } from '@/components/ui/AppText';
import { estimateSchoolDaysPerPeriod } from '@/features/budget';
import { amountToText, applyKey, textToAmount } from '@/features/onboarding/amountInput';
import { PERIOD_LABEL } from '@/features/onboarding/copy';
import { useGoNext } from '@/features/onboarding/useStepNavigation';
import { useOnboardingStore } from '@/store/onboardingStore';
import { palette } from '@/theme';
import { formatPeso } from '@/utils/currency';
import { toDateKey } from '@/utils/dates';

/** Sample daily costs. The quick-add chips scale these to the number of school days in one allowance period. */
const QUICK_ADD = [
  { label: 'Jeepney', perDay: 13 },
  { label: 'Tricycle', perDay: 20 },
  { label: 'Mobile load', perDay: 10 },
];

const MAX_AMOUNT = 999_999;

export default function FixedCostsScreen() {
  const frequency = useOnboardingStore((s) => s.frequency);
  const amount = useOnboardingStore((s) => s.amount);
  const fixedCosts = useOnboardingStore((s) => s.fixedCosts);
  const schoolDays = useOnboardingStore((s) => s.schoolDays);
  const coverDays = useOnboardingStore((s) => s.coverDays);
  const setFixedCosts = useOnboardingStore((s) => s.setFixedCosts);
  const goNext = useGoNext('fixed-costs');

  if (!frequency) return <Redirect href="/frequency" />;

  const days = estimateSchoolDaysPerPeriod({ frequency, schoolDays, coverDays }, toDateKey(new Date()));
  const tooHigh = fixedCosts >= amount;
  const text = amountToText(fixedCosts);

  return (
    <OnboardingScaffold
      step="fixed-costs"
      title="Any fixed costs?"
      subtitle="Like jeepney fare or mobile load. We set it aside first, so you never need to log it."
      ctaLabel={fixedCosts === 0 ? 'No fixed costs, continue' : 'Continue'}
      onCta={goNext}
      ctaDisabled={tooHigh}
      keypad={<NeuKeypad keyHeight={46} onKey={(key) => setFixedCosts(textToAmount(applyKey(text, key)))} />}
    >
      <AmountDisplay compact value={fixedCosts} caption={`set aside per ${PERIOD_LABEL[frequency]}`} />

      {tooHigh ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }} accessibilityLiveRegion="polite">
          <Ionicons name="alert-circle" size={20} color={palette.red} />
          <AppText variant="label" style={{ color: palette.red, flex: 1 }}>
            That is your whole allowance. Lower it so some money is left to spend.
          </AppText>
        </View>
      ) : (
        <AppText variant="label" tone="muted" accessibilityLiveRegion="polite">
          {formatPeso(amount - fixedCosts)} left to spend per {PERIOD_LABEL[frequency]}
        </AppText>
      )}

      <View style={{ gap: 10 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
          {QUICK_ADD.map(({ label, perDay }) => {
            const add = perDay * days;
            return (
              <NeuChip
                key={label}
                label={`+${formatPeso(add)} ${label}`}
                onPress={() => setFixedCosts(Math.min(MAX_AMOUNT, fixedCosts + add))}
              />
            );
          })}
          {fixedCosts > 0 && <NeuChip label="Clear" onPress={() => setFixedCosts(0)} />}
        </View>
        {days > 1 && (
          <AppText variant="caption" tone="muted">
            Quick-add amounts cover {days} school days.
          </AppText>
        )}
      </View>
    </OnboardingScaffold>
  );
}
