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
import { LEATHER_LINE, LEATHER_TEXT, LEATHER_TEXT_SOFT, WalletCard } from '@/components/wallet/WalletCard';
import { AmountSheet } from '@/components/wallet/AmountSheet';
import { ReceiveSheet } from '@/components/wallet/ReceiveSheet';
import { effectiveStartingSpent } from '@/features/budget';
import { PERIOD_LABEL } from '@/features/onboarding/copy';
import { sumReceived } from '@/features/stats/aggregate';
import { getWalletSummary } from '@/features/wallet/summary';
import { useExpenseStore, useExpensesHydrated } from '@/store/expenseStore';
import { useSettingsHydrated, useSettingsStore } from '@/store/settingsStore';
import type { AllowanceEntry } from '@/types';
import { useWalletHydrated, useWalletStore } from '@/store/walletStore';
import { extrudedShadow, layout, palette, cardFill } from '@/theme';
import { formatPeso } from '@/utils/currency';
import { addDays, makeDateKey, parseDateKey } from '@/utils/dates';
import { useTheme } from '@/store/themeStore';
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
  useTheme();
  const today = useToday();
  const hydrated = useWalletHydrated();
  const expensesReady = useExpensesHydrated();
  const settingsReady = useSettingsHydrated();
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

  if (!hydrated || !expensesReady || !settingsReady) return null;

  const fixedProblem = (amount: number): string | null =>
    settings && amount >= settings.amount ? 'That is your whole allowance. Lower it so some money is left to spend.' : null;

  return (
    <TabTransition route="/wallet">
    <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent' }} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: layout.screenPadding, paddingTop: 24, paddingBottom: TAB_BAR_CLEARANCE + 60, gap: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <AppText variant="title" accessibilityRole="header">
            Wallet
          </AppText>
          <Kuwi mood={summary.state === 'active' && summary.remaining === 0 ? 'broke' : summary.state === 'expired' ? 'broke' : 'wallet'} size={64} />
        </View>

        <TourTarget id="wallet-hero">
        <EnterView>
        <WalletCard>
          <AppText variant="caption" style={{ color: LEATHER_TEXT_SOFT }}>
            Remaining allowance
          </AppText>
          <AppText variant="display" numeric adjustsFontSizeToFit numberOfLines={1} style={{ color: LEATHER_TEXT, fontSize: 38, lineHeight: 44, textShadowColor: 'rgba(0,0,0,0.45)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 2 }}>
            {formatPeso(summary.remaining)}
          </AppText>
          {summary.state === 'active' && (
            <>
              <View style={{ height: 8, borderRadius: 4, backgroundColor: 'rgba(0,0,0,0.32)', overflow: 'hidden', marginTop: 4, boxShadow: 'inset 0px 2px 3px rgba(0,0,0,0.45)' }}>
                <View
                  style={{
                    width: `${summary.pool > 0 ? Math.round((summary.remaining / summary.pool) * 100) : 0}%`,
                    height: '100%',
                    borderRadius: 5,
                    backgroundColor: summary.remaining === 0 ? '#E8776E' : '#7FD3A3',
                  }}
                />
              </View>
              <AppText variant="caption" style={{ color: LEATHER_TEXT_SOFT }}>
                {summary.overspent ? 'You have used everything for this period. ' : ''}
                {formatPeso(summary.used)} used of {formatPeso(summary.pool)} · until {summary.periodEnd ? shortDay(summary.periodEnd) : ''}
              </AppText>
            </>
          )}
          {summary.state === 'expired' && (
            <AppText variant="caption" style={{ color: LEATHER_TEXT_SOFT }}>
              Your last allowance has run out. Add a top-up to keep tracking.
            </AppText>
          )}
          {summary.state === 'not_started' && (
            <AppText variant="caption" style={{ color: LEATHER_TEXT_SOFT }}>
              Your allowance period has not started yet.
            </AppText>
          )}
          {summary.state === 'none' && (
            <AppText variant="caption" style={{ color: LEATHER_TEXT_SOFT }}>
              Set up your allowance in Settings to see what is left.
            </AppText>
          )}
          <View style={{ height: 1, backgroundColor: LEATHER_LINE, marginVertical: 5 }} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Ionicons name="calendar-outline" size={18} color={LEATHER_TEXT_SOFT} />
            <AppText variant="label" style={{ flex: 1, color: LEATHER_TEXT }}>
              {summary.nextExpected
                ? `Next allowance ${shortDay(summary.nextExpected)} · ${
                    daysBetween(today, summary.nextExpected) === 1 ? 'tomorrow' : `in ${daysBetween(today, summary.nextExpected)} days`
                  }`
                : settings?.frequency === 'irregular'
                  ? 'Next allowance: when it arrives'
                  : 'No schedule yet'}
            </AppText>
          </View>
          <AppText variant="caption" style={{ color: LEATHER_TEXT_SOFT }}>
            {formatPeso(thisMonth)} recorded this month · {formatPeso(last30)} in 30 days
          </AppText>
        </WalletCard>
        </EnterView>
        </TourTarget>

        {settings && (
          <View style={{ ...cardFill(), borderRadius: 22, padding: 16, gap: 4, boxShadow: extrudedShadow('md') }}>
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
                <AppText variant="label" tone="muted" numeric>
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
                    <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: palette.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
                      <Ionicons name="arrow-down" size={20} color={palette.accent} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <AppText variant="heading" numberOfLines={1}>
                        {e.note || 'Money received'}
                      </AppText>
                      <AppText variant="caption" tone="muted">
                        {dayLabel(e.dateKey)}
                      </AppText>
                    </View>
                    <AppText variant="heading" numeric>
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
  return (
    <View style={{ minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <AppText variant="body" tone="muted" style={{ flex: 1 }}>
        {label}
      </AppText>
      <AppText variant="label" numeric>
        {value}
      </AppText>
      <Pressable
        onPress={onEdit}
        accessibilityRole="button"
        accessibilityLabel={`Change ${label}, now ${value}`}
        style={{ minHeight: 44, minWidth: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.base }}
      >
        <Ionicons name="pencil" size={16} color={palette.ink} />
      </Pressable>
    </View>
  );
}
