import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NeuButton, NeuChip, NeuKeypad, NeuPressable, NeuSurface } from '@/components/neu';
import { AmountDisplay } from '@/components/onboarding/AmountDisplay';
import { AppText } from '@/components/ui/AppText';
import { buildTopUp, countSchoolDays } from '@/features/budget';
import { amountToText, applyKey, textToAmount } from '@/features/onboarding/amountInput';
import { useExpenseStore } from '@/store/expenseStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useWalletStore } from '@/store/walletStore';
import { getDashboardBudget } from '@/features/expenses/dashboard';
import { layout, palette } from '@/theme';
import { formatPeso } from '@/utils/currency';
import { addDays } from '@/utils/dates';
import { useToday } from '@/utils/useToday';

const MIN_DAYS = 1;
const MAX_DAYS = 60;

interface Props {
  onClose: () => void;
}

/** Add a top-up to an irregular allowance: new money, how many days it has to last, and what is left over. */
export function TopUpSheet({ onClose }: Props) {
  const insets = useSafeAreaInsets();
  const today = useToday();
  const settings = useSettingsStore((s) => s.settings);
  const saveSettings = useSettingsStore((s) => s.saveSettings);
  const expenses = useExpenseStore((s) => s.expenses);
  const addWalletEntry = useWalletStore((s) => s.addEntry);
  const entries = useWalletStore((s) => s.entries);

  const [amount, setAmount] = useState(0);
  const [days, setDays] = useState(settings?.coverDays ?? 7);
  const [carry, setCarry] = useState(true);

  if (!settings || settings.frequency !== 'irregular') return null;

  const current = getDashboardBudget(settings, expenses, today, entries);
  const leftover = current.budget.status === 'active' ? Math.max(0, current.budget.poolRemaining - current.spentToday) : 0;
  const carryOver = carry ? leftover : 0;
  const total = amount + carryOver;
  const schoolDaysInPeriod = countSchoolDays(today, addDays(today, days - 1), settings.schoolDays);
  const perSchoolDay = schoolDaysInPeriod > 0 ? Math.floor(Math.max(0, total - settings.fixedCosts) / schoolDaysInPeriod) : 0;

  const save = () => {
    if (amount <= 0) return;
    saveSettings(buildTopUp({ settings, today, amount, days, carryOver,
      preTopUpExpenseIds: expenses.filter((e) => e.dateKey <= today).map((e) => e.id),
      absorbedIncomeIds: entries.filter((e) => e.dateKey <= today).map((e) => e.id),
    }));
    addWalletEntry({ amount, note: 'Top-up', dateKey: today });
    onClose();
  };

  const change = (delta: number) => setDays((d) => Math.min(MAX_DAYS, Math.max(MIN_DAYS, d + delta)));

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <Pressable
        accessibilityLabel="Close"
        onPress={onClose}
        style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: palette.scrim }}
      >
        <Pressable
          accessible={false}
          style={{
            backgroundColor: palette.card,
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            paddingHorizontal: layout.screenPadding,
            paddingTop: 20,
            paddingBottom: insets.bottom + 16,
            gap: 14,
            width: '100%',
            maxWidth: 520,
            alignSelf: 'center',
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <AppText variant="title" accessibilityRole="header">
              Add a top-up
            </AppText>
            <NeuPressable
              onPress={onClose}
              size="sm"
              radius={24}
              accessibilityLabel="Close"
              style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}
            >
              <Ionicons name="close" size={22} color={palette.ink} />
            </NeuPressable>
          </View>

          <AmountDisplay compact value={amount} caption="new money" />

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <NeuPressable
              onPress={() => change(-1)}
              disabled={days <= MIN_DAYS}
              radius={24}
              size="sm"
              accessibilityLabel="One day fewer"
              style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}
            >
              <Ionicons name="remove" size={22} color={palette.ink} />
            </NeuPressable>
            <NeuSurface variant="inset" size="sm" radius={16} style={{ flex: 1, paddingVertical: 10, alignItems: 'center' }}>
              <AppText variant="heading" numeric accessibilityLiveRegion="polite">
                Lasts {days} {days === 1 ? 'day' : 'days'}
              </AppText>
            </NeuSurface>
            <NeuPressable
              onPress={() => change(1)}
              disabled={days >= MAX_DAYS}
              radius={24}
              size="sm"
              accessibilityLabel="One day more"
              style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}
            >
              <Ionicons name="add" size={22} color={palette.ink} />
            </NeuPressable>
          </View>

          {leftover > 0 && (
            <NeuChip
              label={`Add what is left (${formatPeso(leftover)})`}
              selected={carry}
              onPress={() => setCarry((c) => !c)}
            />
          )}

          <NeuKeypad keyHeight={44} onKey={(key) => setAmount(textToAmount(applyKey(amountToText(amount), key, 6)))} />

          <AppText variant="caption" tone="muted" style={{ textAlign: 'center' }}>
            {amount <= 0
              ? 'Enter the money you just got.'
              : schoolDaysInPeriod > 0
                ? `About ${formatPeso(perSchoolDay)} per school day, starting today.`
                : 'No school days fall within this period.'}
          </AppText>
          <NeuButton label={amount > 0 ? `Add ${formatPeso(amount)}` : 'Enter an amount'} disabled={amount <= 0} onPress={save} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}
