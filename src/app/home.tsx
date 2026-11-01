import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Confetti } from '@/components/tour/Confetti';
import { KuwiBubble } from '@/components/ui/KuwiBubble';
import { WhatIfCard } from '@/components/dashboard/WhatIfCard';
import { kuwiReaction, type KuwiEvent, type KuwiReaction } from '@/features/kuwi/lines';
import { computeStreaks, MILESTONES } from '@/features/streak/streak';
import { ActivityFeed } from '@/components/dashboard/ActivityFeed';
import { PRESET_CATEGORY } from '@/features/expenses/categories';
import type { ExpenseCategory } from '@/types';
import { WeekStrip } from '@/components/dashboard/WeekStrip';
import { currentWeek } from '@/features/stats/aggregate';
import { useProfileStore } from '@/store/profileStore';
import { CustomAmountSheet } from '@/components/dashboard/CustomAmountSheet';
import { ExpenseHeatmap } from '@/components/dashboard/ExpenseHeatmap';
import { HeroBudgetCard } from '@/components/dashboard/HeroBudgetCard';
import { TourTarget } from '@/components/tour/TourTarget';
import { useCurrentStep, useTutorialHydrated, useTutorialStore } from '@/store/tutorialStore';
import { PresetGrid } from '@/components/dashboard/PresetGrid';
import { TopUpSheet } from '@/components/dashboard/TopUpSheet';
import { PresetPriceSheet } from '@/components/dashboard/PresetPriceSheet';
import { SavingsGoalCard } from '@/components/dashboard/SavingsGoalCard';
import { UndoToast, type ToastState } from '@/components/dashboard/UndoToast';
import { AppText } from '@/components/ui/AppText';
import { TAB_BAR_CLEARANCE } from '@/components/ui/FloatingTabBar';
import { TabTransition } from '@/components/ui/TabTransition';
import { Wordmark } from '@/components/ui/Wordmark';
import { Kuwi } from '@/components/ui/Kuwi';
import { estimateTypicalDailyLimit } from '@/features/budget';
import { getDashboardBudget, getHeroModel, moodForTone } from '@/features/expenses/dashboard';
import { resolvePresets, type Preset } from '@/features/expenses/presets';
import { useExpenseStore, useExpensesHydrated } from '@/store/expenseStore';
import { usePresetStore, usePresetsHydrated } from '@/store/presetStore';
import { useSettingsHydrated, useSettingsStore } from '@/store/settingsStore';
import { useWalletHydrated, useWalletStore } from '@/store/walletStore';
import { extrudedShadow, layout, palette } from '@/theme';
import { parseDateKey } from '@/utils/dates';
import { useTheme } from '@/store/themeStore';
import { useToday } from '@/utils/useToday';

export default function HomeScreen() {
  useTheme();
  const { section } = useLocalSearchParams<{ section?: string }>();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [savingsY, setSavingsY] = useState<number | null>(null);
  const [contentHeight, setContentHeight] = useState(0);

  // Wait for the actual layout, so the shortcut works with any number of expenses
  // and on smaller screens without relying on a fixed scroll distance or delay.
  useEffect(() => {
    if (section !== 'savings-goal' || savingsY === null || contentHeight <= savingsY) return;
    const frame = requestAnimationFrame(() => {
      if (!scrollRef.current) return;
      scrollRef.current.scrollTo({ y: Math.max(0, savingsY - 16), animated: false });
      router.setParams({ section: undefined });
    });
    return () => cancelAnimationFrame(frame);
  }, [section, savingsY, contentHeight]);

  const settings = useSettingsStore((s) => s.settings);
  const settingsReady = useSettingsHydrated();
  const walletReady = useWalletHydrated();
  const entries = useWalletStore((s) => s.entries);
  const expenses = useExpenseStore((s) => s.expenses);
  const zeroSpendDays = useExpenseStore((s) => s.zeroSpendDays);
  const checkIns = useMemo(() => [...expenses, ...zeroSpendDays.map((dateKey) => ({ dateKey }))], [expenses, zeroSpendDays]);
  const profileName = useProfileStore((s) => s.name);
  const addExpense = useExpenseStore((s) => s.addExpense);
  const removeExpense = useExpenseStore((s) => s.removeExpense);
  const expensesHydrated = useExpensesHydrated();
  const presetsHydrated = usePresetsHydrated();
  const hydrated = expensesHydrated && presetsHydrated;
  const today = useToday();
  const tutorialReady = useTutorialHydrated();
  const tourDone = useTutorialStore((s) => s.tourDone);
  const tourStep = useTutorialStore((s) => s.step);
  const startTour = useTutorialStore((s) => s.startTour);
  const tourStepId = useCurrentStep();

  const [toast, setToast] = useState<ToastState | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [topUpOpen, setTopUpOpen] = useState(false);
  const [editingPrices, setEditingPrices] = useState(false);
  const [priceTarget, setPriceTarget] = useState<Preset | null>(null);
  const priceOverrides = usePresetStore((s) => s.amounts);
  const setPresetAmount = usePresetStore((s) => s.setAmount);
  const resetPresetAmount = usePresetStore((s) => s.resetAmount);
  const presets = useMemo(() => resolvePresets(priceOverrides), [priceOverrides]);

  const todaysExpenses = useMemo(() => expenses.filter((e) => e.dateKey === today), [expenses, today]);
  const hero = useMemo(
    () => (settings ? getHeroModel(getDashboardBudget(settings, expenses, today, entries)) : null),
    [settings, expenses, today, entries],
  );

  // Kuwi's reactions: a mood and a short line that fade away on their own.
  const [reaction, setReaction] = useState<(KuwiReaction & { id: number }) | null>(null);
  const [party, setParty] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const reactionId = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  }, []);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const say = useCallback(
    (event: KuwiEvent) => {
      const id = ++reactionId.current;
      setReaction({ ...kuwiReaction(event, id), id });
      later(() => setReaction((r) => (r?.id === id ? null : r)), 3500);
      if (event.kind === 'milestone') {
        setParty(true);
        later(() => setParty(false), 4200);
      }
    },
    [later],
  );

  // First visit after setup: start Kuwi's tour.
  useEffect(() => {
    if (!tutorialReady || !settings || tourDone || tourStep !== null) return;
    const t = setTimeout(startTour, 700);
    return () => clearTimeout(t);
  }, [tutorialReady, settings, tourDone, tourStep, startTour]);

  if (!settingsReady || !walletReady) return null;
  if (!settings) return <Redirect href="/frequency" />;
  if (!hydrated || !hero) return null;

  const firstName = profileName.trim().split(/\s+/)[0];
  const hourNow = new Date().getHours();
  const hello = hourNow < 12 ? 'Good morning' : hourNow < 18 ? 'Good afternoon' : 'Good evening';
  const greeting = `${hello}${firstName ? `, ${firstName}` : ''} · `;
  const { year, month, day } = parseDateKey(today);
  const dateLabel = new Date(year, month - 1, day).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  /** Logs immediately. The toast gives three seconds to undo a mis-tap. */
  const log = (label: string, amount: number, presetId?: string, category?: ExpenseCategory) => {
    const expense = addExpense({ label, amount, presetId, category: category ?? (presetId ? PRESET_CATEGORY[presetId] : undefined) });
    setToast({ id: expense.id, label, amount });

    const days = settings.schoolDays;
    const before = computeStreaks(checkIns, today, days).current;
    const after = computeStreaks([...checkIns, expense], today, days).current;
    if (after > before && MILESTONES.some((m) => m.days === after)) {
      say({ kind: 'milestone', days: after });
    } else {
      const tone = getHeroModel(getDashboardBudget(settings, [...expenses, expense], today, entries)).tone;
      say({ kind: 'logged', tone, firstToday: todaysExpenses.length === 0 });
    }
  };

  const undo = () => {
    if (toast) removeExpense(toast.id);
    setToast(null);
    setReaction(null);
  };

  const remove = (id: string) => {
    removeExpense(id);
    if (toast?.id === id) setToast(null);
  };

  return (
    <TabTransition route="/home">
    <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent' }} edges={['top', 'bottom']}>
      <ScrollView
        ref={scrollRef}
        onContentSizeChange={(_, height) => setContentHeight(height)}
        decelerationRate={0.98}
        contentContainerStyle={{
          paddingHorizontal: layout.screenPadding,
          paddingTop: 24,
          paddingBottom: TAB_BAR_CLEARANCE + 60,
          gap: 28,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            tintColor={palette.accent}
            colors={[palette.accent]}
            onRefresh={() => {
              setRefreshing(true);
              later(() => {
                setRefreshing(false);
                say({ kind: 'refresh' });
              }, 600);
            }}
          />
        }
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', zIndex: 2 }}>
          <View style={{ gap: 2 }}>
            <Wordmark size={34} />
            <AppText variant="body" tone="muted">
              {greeting}
              {dateLabel}
            </AppText>
          </View>
          <View>
            <Kuwi
              mood={reaction?.mood ?? moodForTone(hero.tone)}
              size={64}
              hopKey={todaysExpenses.length}
              onPress={() =>
                say({ kind: 'tap', tone: hero.tone, streak: computeStreaks(checkIns, today, settings.schoolDays).current, loggedToday: todaysExpenses.length > 0 || zeroSpendDays.includes(today) })
              }
            />
            {reaction && (
              <View pointerEvents="none" style={{ position: 'absolute', top: 72, right: 0, width: 230, zIndex: 5, alignItems: 'flex-end' }}>
                <KuwiBubble id={reaction.id} line={reaction.line} />
              </View>
            )}
          </View>
        </View>

        <TourTarget id="hero">
          <HeroBudgetCard
            model={hero}
            action={
              settings.frequency === 'irregular' && hero.tone === 'inactive'
                ? { label: 'Add a top-up', onPress: () => setTopUpOpen(true) }
                : undefined
            }
          />
        </TourTarget>

        <TourTarget id="quicklog" style={{ gap: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <AppText variant="heading" accessibilityRole="header">
              Quick log
            </AppText>
            <Pressable
              onPress={() => setEditingPrices((v) => !v)}
              accessibilityRole="button"
              accessibilityLabel={editingPrices ? 'Done editing prices' : 'Edit prices'}
              hitSlop={8}
              style={{ minHeight: 40, paddingHorizontal: 14, borderRadius: 20, justifyContent: 'center', backgroundColor: editingPrices ? palette.accent : palette.card, boxShadow: editingPrices ? undefined : extrudedShadow('sm') }}
            >
              <AppText variant="label" tone={editingPrices ? 'onAccent' : 'text'}>
                {editingPrices ? 'Done' : 'Edit prices'}
              </AppText>
            </Pressable>
          </View>
          {editingPrices && (
            <AppText variant="caption" tone="muted">
              Tap a tile to change its price. You can also press and hold a tile any time.
            </AppText>
          )}
          <PresetGrid
            presets={presets}
            editing={editingPrices}
            onLog={(p) => log(p.label, p.amount, p.id)}
            onEdit={setPriceTarget}
            onOther={() => setSheetOpen(true)}
            pulseId={tourStepId === 'log' ? 'jeepney' : null}
          />
        </TourTarget>

        {hero.limit > 0 && (hero.tone === 'ok' || hero.tone === 'low' || hero.tone === 'critical' || hero.tone === 'over') && (
          <WhatIfCard limit={hero.limit} spentToday={hero.spentToday} onLog={(amount) => log('Other', amount)} />
        )}

        <View style={{ gap: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <AppText variant="heading" accessibilityRole="header">
              Today
            </AppText>
            <View style={{ flex: 1, height: 1.5, borderRadius: 1, backgroundColor: palette.track }} />
            <Pressable onPress={() => router.push('/history')} accessibilityRole="button" accessibilityLabel="View all expenses" style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 8 }}>
              <AppText variant="label" tone="accent">View all</AppText>
            </Pressable>
            {todaysExpenses.length > 0 && (
              <AppText variant="caption" tone="muted">
                Swipe left to delete
              </AppText>
            )}
          </View>
          <ActivityFeed expenses={todaysExpenses} onDelete={remove} />
        </View>

        <WeekStrip week={currentWeek(expenses, today)} limit={hero.limit ?? 0} />

        <View onLayout={(event) => setSavingsY(event.nativeEvent.layout.y)}>
          <SavingsGoalCard />
        </View>

        <View style={{ gap: 14 }}>
          <AppText variant="heading" accessibilityRole="header">
            Spending history
          </AppText>
          <ExpenseHeatmap expenses={expenses} today={today} typicalLimit={estimateTypicalDailyLimit(settings, today)} />
        </View>
      </ScrollView>

      {party && <Confetti count={60} />}
      <UndoToast toast={toast} onUndo={undo} onDismiss={() => setToast(null)} />

      {priceTarget && (
        <PresetPriceSheet
          key={priceTarget.id}
          preset={priceTarget}
          onClose={() => setPriceTarget(null)}
          onSave={(amount) => {
            setPresetAmount(priceTarget.id, amount);
            setPriceTarget(null);
          }}
          onReset={() => {
            resetPresetAmount(priceTarget.id);
            setPriceTarget(null);
          }}
        />
      )}

      {topUpOpen && <TopUpSheet onClose={() => setTopUpOpen(false)} />}

      <CustomAmountSheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onLog={(amount, label, category) => {
          log(label.trim() || 'Other', amount, undefined, category);
          setSheetOpen(false);
        }}
      />
    </SafeAreaView>
    </TabTransition>
  );
}
