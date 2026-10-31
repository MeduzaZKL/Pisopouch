import { Redirect, router } from 'expo-router';
import { View } from 'react-native';

import { NeuSurface } from '@/components/neu';
import { OnboardingScaffold } from '@/components/onboarding/OnboardingScaffold';
import { AppText } from '@/components/ui/AppText';
import { estimateSchoolDaysPerPeriod, estimateTypicalDailyLimit } from '@/features/budget';
import { buildSettings } from '@/features/onboarding/buildSettings';
import { PERIOD_LABEL, dayNames } from '@/features/onboarding/copy';
import { useOnboardingStore } from '@/store/onboardingStore';
import { useSettingsStore } from '@/store/settingsStore';
import { formatPeso } from '@/utils/currency';
import { toDateKey } from '@/utils/dates';

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
      <AppText variant="body" tone="muted" style={{ flex: 1 }}>
        {label}
      </AppText>
      <AppText variant="heading" numeric>
        {value}
      </AppText>
    </View>
  );
}

export default function SummaryScreen() {
  const draft = useOnboardingStore();
  const saveSettings = useSettingsStore((s) => s.saveSettings);
  const editing = draft.mode === 'edit';

  const today = toDateKey(new Date());
  const settings = buildSettings(draft, today);

  if (!settings) return <Redirect href="/frequency" />;

  const period = PERIOD_LABEL[settings.frequency];
  const typical = estimateTypicalDailyLimit(settings, today);
  const toSpend = Math.max(0, settings.amount - settings.fixedCosts);
  const days = estimateSchoolDaysPerPeriod(settings, today);

  const start = () => {
    saveSettings(settings);
    // Leave edit mode without clearing the draft, so this screen does not bounce back to the first step.
    useOnboardingStore.setState({ mode: 'setup' });
    router.replace(editing ? '/settings' : '/home');
  };

  return (
    <OnboardingScaffold
      step="summary"
      title={editing ? 'Check your changes' : 'You are all set'}
      subtitle={
        editing
          ? 'Your logged expenses stay. Only the allowance changes.'
          : 'This is your starting point. The number adjusts every day as you spend.'
      }
      ctaLabel={editing ? 'Save changes' : 'Start tracking'}
      onCta={start}
    >
      <NeuSurface variant="inset" size="lg" style={{ paddingVertical: 28, paddingHorizontal: 20, alignItems: 'center' }}>
        <View
          accessible
          accessibilityLabel={`Your typical daily number is ${formatPeso(typical)}`}
          style={{ alignItems: 'center', gap: 4 }}
        >
          <AppText variant="caption" tone="muted">
            Your typical daily number
          </AppText>
          <AppText variant="display" numeric>
            {formatPeso(typical)}
          </AppText>
          <AppText variant="caption" tone="muted">
            {settings.frequency === 'daily' ? 'per allowance day' : 'per school day'}
          </AppText>
        </View>
      </NeuSurface>

      <NeuSurface style={{ padding: 20, gap: 14 }}>
        <Row label="Allowance" value={`${formatPeso(settings.amount)} / ${period}`} />
        <Row label="Set aside for fixed costs" value={`-${formatPeso(settings.fixedCosts)}`} />
        <Row label="Left to spend" value={formatPeso(Math.max(0, toSpend - (settings.startingSpent ?? 0)))} />
        {(settings.startingSpent ?? 0) > 0 && (
          <Row label="Already spent this period" value={`-${formatPeso(settings.startingSpent ?? 0)}`} />
        )}
        {settings.frequency !== 'daily' ? (
          <Row label="Spread over" value={`${days} school ${days === 1 ? 'day' : 'days'}`} />
        ) : (
          <Row label="Allowance days" value={dayNames(settings.schoolDays)} />
        )}
      </NeuSurface>

      <AppText variant="label" tone="muted" style={{ textAlign: 'center' }}>
        Every Piso Has a Purpose.
      </AppText>
    </OnboardingScaffold>
  );
}
