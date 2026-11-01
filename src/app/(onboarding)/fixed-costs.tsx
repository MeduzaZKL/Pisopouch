import { usePalette } from '@/theme/usePalette';
import { Ionicons } from '@expo/vector-icons';
import { Redirect } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { NeuChip, NeuKeypad } from '@/components/neu';
import { AmountDisplay } from '@/components/onboarding/AmountDisplay';
import { OnboardingScaffold } from '@/components/onboarding/OnboardingScaffold';
import { PresetPriceSheet } from '@/components/dashboard/PresetPriceSheet';
import { AppText } from '@/components/ui/AppText';
import { estimateSchoolDaysPerPeriod } from '@/features/budget';
import { amountToText, applyKey, textToAmount } from '@/features/onboarding/amountInput';
import { PERIOD_LABEL } from '@/features/onboarding/copy';
import { DEFAULT_FIXED_COSTS, fixedCostKey, resolveFixedCosts, type FixedCostPreset } from '@/features/onboarding/fixedCostPresets';
import { useGoNext } from '@/features/onboarding/useStepNavigation';
import { useOnboardingStore } from '@/store/onboardingStore';
import { usePresetStore } from '@/store/presetStore';

import { formatPeso } from '@/utils/currency';
import { toDateKey } from '@/utils/dates';

/** The quick-add chips scale each per-day price to the number of school days in one allowance period. */
const MAX_AMOUNT = 999_999;

export default function FixedCostsScreen() {
  const palette = usePalette();
  const frequency = useOnboardingStore((s) => s.frequency);
  const amount = useOnboardingStore((s) => s.amount);
  const fixedCosts = useOnboardingStore((s) => s.fixedCosts);
  const schoolDays = useOnboardingStore((s) => s.schoolDays);
  const coverDays = useOnboardingStore((s) => s.coverDays);
  const setFixedCosts = useOnboardingStore((s) => s.setFixedCosts);
  const goNext = useGoNext('fixed-costs');
  const overrides = usePresetStore((s) => s.amounts);
  const setPrice = usePresetStore((s) => s.setAmount);
  const resetPrice = usePresetStore((s) => s.resetAmount);
  const [editing, setEditing] = useState(false);
  const [target, setTarget] = useState<FixedCostPreset | null>(null);
  const quickAdd = resolveFixedCosts(overrides);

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
          {quickAdd.map((item) => {
            const add = item.perDay * days;
            return editing ? (
              <NeuChip
                key={item.id}
                label={`${item.label} ${formatPeso(item.perDay)}/day`}
                accessibilityLabel={`Change ${item.label} price, now ${formatPeso(item.perDay)} per school day`}
                onPress={() => setTarget(item)}
              />
            ) : (
              <NeuChip
                key={item.id}
                label={`+${formatPeso(add)} ${item.label}`}
                onPress={() => setFixedCosts(Math.min(MAX_AMOUNT, fixedCosts + add))}
              />
            );
          })}
          {!editing && fixedCosts > 0 && <NeuChip label="Clear" onPress={() => setFixedCosts(0)} />}
          <NeuChip
            label={editing ? 'Done' : 'Edit prices'}
            accessibilityLabel={editing ? 'Done editing prices' : 'Edit prices'}
            onPress={() => setEditing((v) => !v)}
          />
        </View>
        <AppText variant="caption" tone="muted">
          {editing
            ? 'Tap one to set what it costs where you live, per school day.'
            : days > 1
              ? `Quick-add amounts cover ${days} school days. Fares differ by place, so use Edit prices to match yours.`
              : 'Fares differ by place, so use Edit prices to match yours.'}
        </AppText>
      </View>
      {target && (
        <PresetPriceSheet
          key={target.id}
          preset={{ id: target.id, label: target.label, amount: target.perDay, icon: target.icon }}
          defaultAmount={DEFAULT_FIXED_COSTS.find((d) => d.id === target.id)?.perDay}
          caption="per school day"
          onClose={() => setTarget(null)}
          onSave={(amount) => {
            setPrice(fixedCostKey(target.id), amount);
            setTarget(null);
          }}
          onReset={() => {
            resetPrice(fixedCostKey(target.id));
            setTarget(null);
          }}
        />
      )}
    </OnboardingScaffold>
  );
}
