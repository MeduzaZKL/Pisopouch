import { usePalette } from '@/theme/usePalette';
import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TourTarget } from '@/components/tour/TourTarget';
import { TopUpSheet } from '@/components/dashboard/TopUpSheet';
import { NeuButton } from '@/components/neu';
import { AppText } from '@/components/ui/AppText';
import { Kuwi } from '@/components/ui/Kuwi';
import { EnterView } from '@/components/ui/EnterView';
import { TAB_BAR_CLEARANCE } from '@/components/ui/FloatingTabBar';
import { TabTransition } from '@/components/ui/TabTransition';
import { SwipeToDeleteRow } from '@/components/ui/SwipeToDeleteRow';
import { AmountSheet } from '@/components/wallet/AmountSheet';
import { ReceiveSheet } from '@/components/wallet/ReceiveSheet';
import { effectiveStartingSpent } from '@/features/budget';
import { PERIOD_LABEL } from '@/features/onboarding/copy';
import { sumReceived } from '@/features/stats/aggregate';
import { getWalletSummary } from '@/features/wallet/summary';
import { useExpenseStore } from '@/store/expenseStore';
import { useSettingsStore } from '@/store/settingsStore';
import type { AllowanceEntry } from '@/types';
import { useWalletHydrated, useWalletStore } from '@/store/walletStore';
import { extrudedShadow, layout } from '@/theme';
import { formatPeso } from '@/utils/currency';
import { addDays, makeDateKey, parseDateKey } from '@/utils/dates';
import { useToday } from '@/utils/useToday';

const SHORT_FMT: Intl.DateTimeFormatOptions = { weekday: 'short', month: 'short', day: 'numeric' };
const shortDay = (key: string): string => {
  const { year, month, day } = parseDateKey(key);
  return new Date(year, month - 1, day).toLocaleDateString('en-US', SHORT_FMT);
};
const daysBetween = (from: string, to: string): number => {
  const a = parseDateKey(from);
  const b = parseDateKey(to);
  return Math.round((Date.UTC(b.year, b.month - 1, b.day) - Date.UTC(a.year, a.month - 1, a.day)) / 86_400_000);
};

const dayLabel = (key: string): string => {
  const { year, month, day } = parseDateKey(key);
  return new Date(year, month - 1, day).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export default function WalletScreen() {
  const palette = usePalette();
  const today = useToday();
  const hydrated = useWalletHydrated();
  const entries = useWalletStore((s) => s.entries);
  const addEntry = useWalletStore((s) => s.addEntry);
  const updateEntry = useWalletStore((s) => s.updateEntry);
  const removeEntry = useWalletStore((s) => s.removeEntry);
  const settings = useSettingsStore((s) => s.settings);
  const expenses = useExpenseStore((s) => s.expenses);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<AllowanceEntry | null>(null);
  const [topUpOpen, setTopUpOpen] = useState(false);
  const [adjust, setAdjust] = useState<'fixed' | 'spent' | null>(null);
  const saveSettings = useSettingsStore((s) => s.saveSettings);

  const summary = useMemo(() => getWalletSummary(settings, expenses, today, entries), [settings, expenses, today, entries]);

  const { thisMonth, last30 } = useMemo(() => {
    const { year, month } = parseDateKey(today);
    return {
      thisMonth: sumReceived(entries, makeDateKey(year, month, 1), makeDateKey(year, month, 31)),
      last30: sumReceived(entries, addDays(today, -29), today),
    };
  }, [entries, today]);

  if (!hydrated) return null;

  const fixedProblem = (amount: number): string | null =>
    settings && amount >= settings.amount ? 'That is your whole allowance. Lower it so some money is left to spend.' : null;

  return (
    <TabTransition route="/wallet">
    <SafeAreaView style={{ flex: 1, backgroundColor: palette.base }} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={{ width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: layout.screenPadding, paddingTop: 24, paddingBottom: TAB_BAR_CLEARANCE + 60, gap: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <AppText variant="title" accessibilityRole="header">
            Wallet
          </AppText>
          <Kuwi mood={summary.state === 'active' && summary.remaining === 0 ? 'broke' : summary.state === 'expired' ? 'broke' : 'wallet'} size={64} />
        </View>

        <TourTarget id="wallet-hero">
        <EnterView style={{ backgroundColor: palette.card, borderRadius: 22, padding: 20, gap: 6, boxShadow: extrudedShadow('md') }}>
          <AppText variant="caption" tone="muted">
            Remaining allowance
          </AppText>
          <AppText variant="display" numeric adjustsFontSizeToFit numberOfLines={1} style={{ width: '100%' }}>
            {formatPeso(summary.remaining)}
          </AppText>
          {summary.state === 'active' && (
            <>
              <View style={{ height: 10, borderRadius: 5, backgroundColor: palette.base, overflow: 'hidden', marginTop: 6 }}>
                <View
                  style={{
                    width: `${summary.pool > 0 ? Math.min(100, Math.max(0, Math.round((summary.remaining / summary.pool) * 100))) : 0}%`,
                    height: '100%',
                    borderRadius: 5,
                    backgroundColor: summary.remaining === 0 ? palette.red : palette.teal,
                  }}
                />
              </View>
              <AppText variant="caption" tone="muted">
                {summary.overspent ? 'You have used everything for this period. ' : ''}
                {formatPeso(summary.used)} used of {formatPeso(summary.pool)} · until {summary.periodEnd ? shortDay(summary.periodEnd) : ''}
              </AppText>
            </>
          )}
          {summary.state === 'expired' && (
            <AppText variant="caption" tone="muted">
              Your last allowance has run out. Add a top-up to keep tracking.
            </AppText>
          )}
          {summary.state === 'not_started' && (
            <AppText variant="caption" tone="muted">
              Your allowance period has not started yet.
            </AppText>
          )}
          {summary.state === 'none' && (
            <AppText variant="caption" tone="muted">
              Set up your allowance in Settings to see what is left.
            </AppText>
          )}
          <View style={{ height: 1, backgroundColor: palette.line, marginVertical: 8 }} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Ionicons name="calendar-outline" size={18} color={palette.inkSoft} />
            <AppText variant="label" style={{ flex: 1 }}>
              {summary.nextExpected
                ? `Next allowance ${shortDay(summary.nextExpected)} · ${
                    daysBetween(today, summary.nextExpected) === 1 ? 'tomorrow' : `in ${daysBetween(today, summary.nextExpected)} days`
                  }`
                : settings?.frequency === 'irregular'
                  ? 'Next allowance: when it arrives'
                  : 'No schedule yet'}
            </AppText>
          </View>
          <AppText variant="caption" tone="muted">
            {formatPeso(thisMonth)} recorded this month · {formatPeso(last30)} in 30 days
          </AppText>
        </EnterView>
        </TourTarget>

        {settings && (
          <View style={{ backgroundColor: palette.card, borderRadius: 22, padding: 16, gap: 4, boxShadow: extrudedShadow('md') }}>
            <AppText variant="heading" accessibilityRole="header">
              Budget details
            </AppText>
            <DetailRow
              label={`Fixed costs per ${PERIOD_LABEL[settings.frequency]}`}
              value={formatPeso(settings.fixedCosts)}
              onEdit={() => setAdjust('fixed')}
            />
            {(settings.frequency === 'weekly' || settings.frequency === 'monthly') && (
              <DetailRow
                label="Spent before using the app"
                value={formatPeso(effectiveStartingSpent(settings, today))}
                onEdit={() => setAdjust('spent')}
              />
            )}
          </View>
        )}

        <AppText variant="caption" tone="muted">Your allowance plan is the starting budget. Add extra money to increase it, or record planned allowance without counting it twice. For an expired irregular period, use a top-up to start a new one.</AppText>
        <NeuButton label="Record money received" onPress={() => setOpen(true)} />
        {settings?.frequency === 'irregular' && (
          <NeuButton label="Add to my budget (top-up)" variant="secondary" onPress={() => setTopUpOpen(true)} />
        )}

        <View style={{ gap: 10 }}>
          <AppText variant="label" tone="muted" style={{ paddingLeft: 6 }} accessibilityRole="header">
            History
          </AppText>
          {summary.nextExpected && (
            <View
              accessible
              accessibilityLabel={`Expected allowance, ${shortDay(summary.nextExpected)}`}
              style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, borderRadius: 18, borderWidth: 1.5, borderStyle: 'dashed', borderColor: palette.track }}
            >
              <Ionicons name="time-outline" size={20} color={palette.inkSoft} />
              <AppText variant="label" tone="muted" style={{ flex: 1 }}>
                Expected · {shortDay(summary.nextExpected)}
              </AppText>
              {settings && (
                <AppText variant="label" tone="muted" numeric numberOfLines={1} adjustsFontSizeToFit style={{ maxWidth: '40%', flexShrink: 1 }}>
                  {formatPeso(settings.amount)}
                </AppText>
              )}
            </View>
          )}
          {entries.length === 0 ? (
            <View style={{ backgroundColor: palette.card, borderRadius: 22, padding: 20, alignItems: 'center', gap: 8 }}>
              <Ionicons name="wallet-outline" size={28} color={palette.inkSoft} />
              <AppText variant="heading">Nothing recorded yet</AppText>
              <AppText variant="body" tone="muted" style={{ textAlign: 'center' }}>
                Add the allowance you get so Stats can compare it with what you spend.
              </AppText>
            </View>
          ) : (
            <View style={{ gap: 14 }}>
              {entries.map((e) => (
                <SwipeToDeleteRow
                  key={e.id}
                  radius={18}
                  accessibilityLabel={`${e.note || 'Money received'}, ${formatPeso(e.amount)}, ${dayLabel(e.dateKey)}`}
                  onDelete={() => removeEntry(e.id)}
                >
                  <Pressable
                    onPress={() => setEditing(e)}
                    accessibilityRole="button"
                    accessibilityHint="Opens it so you can correct the amount or day"
                    style={{
                      minHeight: 64,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 12,
                      paddingHorizontal: 16,
                      paddingVertical: 10,
                      borderRadius: 18,
                      backgroundColor: palette.card,
                      boxShadow: extrudedShadow('sm'),
                    }}
                  >
                    <View style={{ width: 40, height: 40, flexShrink: 0, borderRadius: 20, backgroundColor: palette.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
                      <Ionicons name="arrow-down" size={20} color={palette.accent} />
                    </View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <AppText variant="heading" numberOfLines={1}>
                        {e.note || 'Money received'}
                      </AppText>
                      <AppText variant="caption" tone="muted">
                        {dayLabel(e.dateKey)}
                      </AppText>
                    </View>
                    <AppText variant="heading" numeric numberOfLines={1} adjustsFontSizeToFit style={{ maxWidth: '45%', flexShrink: 1 }}>
                      +{formatPeso(e.amount)}
                    </AppText>
                  </Pressable>
                </SwipeToDeleteRow>
              ))}
              <AppText variant="caption" tone="muted" style={{ textAlign: 'center' }}>
                Tap a row to correct it. Swipe it left to delete.
              </AppText>
            </View>
          )}
        </View>
      </ScrollView>
      {topUpOpen && <TopUpSheet onClose={() => setTopUpOpen(false)} />}
      {editing && (
        <ReceiveSheet
          today={today}
          entry={editing}
          absorbed={settings?.absorbedIncomeIds?.includes(editing.id)}
          onClose={() => setEditing(null)}
          onSave={(input) => {
            updateEntry(editing.id, input);
            setEditing(null);
          }}
        />
      )}
      {open && (
        <ReceiveSheet
          today={today}
          onClose={() => setOpen(false)}
          onSave={(input) => {
            addEntry(input);
            setOpen(false);
          }}
        />
      )}
      {adjust === 'fixed' && settings && (
        <AmountSheet
          title="Fixed costs"
          caption={`set aside per ${PERIOD_LABEL[settings.frequency]}`}
          initial={settings.fixedCosts}
          problem={fixedProblem}
          onClose={() => setAdjust(null)}
          onSave={(amount) => {
            saveSettings({ ...settings, fixedCosts: amount });
            setAdjust(null);
          }}
        />
      )}
      {adjust === 'spent' && settings && (
        <AmountSheet
          title="Spent before the app"
          caption="already spent this period"
          initial={effectiveStartingSpent(settings, today)}
          problem={(amount) => (amount > Math.max(0, settings.amount - settings.fixedCosts) ? 'That is more than your budget for this period.' : null)}
          onClose={() => setAdjust(null)}
          onSave={(amount) => {
            const { startingSpent: _s, startedOn: _d, ...rest } = settings;
            saveSettings(amount > 0 ? { ...rest, startingSpent: amount, startedOn: today } : rest);
            setAdjust(null);
          }}
        />
      )}
    </SafeAreaView>
    </TabTransition>
  );
}

function DetailRow({ label, value, onEdit }: { label: string; value: string; onEdit: () => void }) {
  const palette = usePalette();
  return (
    <View style={{ minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <AppText variant="body" tone="muted" style={{ flex: 1 }}>
        {label}
      </AppText>
      <AppText variant="label" numeric numberOfLines={1} adjustsFontSizeToFit style={{ maxWidth: '40%', flexShrink: 1 }}>
        {value}
      </AppText>
      <Pressable
        onPress={onEdit}
        accessibilityRole="button"
        accessibilityLabel={`Change ${label}, now ${value}`}
        style={{ minHeight: 44, minWidth: 44, flexShrink: 0, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.base }}
      >
        <Ionicons name="pencil" size={16} color={palette.ink} />
      </Pressable>
    </View>
  );
}
