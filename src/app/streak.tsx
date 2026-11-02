import { useMemo, useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NeuButton } from '@/components/neu';
import type { Weekday } from '@/types';
import { MonthCalendar } from '@/components/streak/MonthCalendar';
import { Milestones } from '@/components/streak/Milestones';
import { ReminderCard } from '@/components/streak/ReminderCard';
import { TourTarget } from '@/components/tour/TourTarget';
import { StreakHero } from '@/components/streak/StreakHero';
import { AppText } from '@/components/ui/AppText';
import { EnterView } from '@/components/ui/EnterView';
import { TAB_BAR_CLEARANCE } from '@/components/ui/FloatingTabBar';
import { TabTransition } from '@/components/ui/TabTransition';
import { applyReminders, type ReminderResult } from '@/features/reminders/schedule';
import { computeStreaks, weekDays } from '@/features/streak/streak';
import { useExpenseStore, useExpensesHydrated } from '@/store/expenseStore';
import { useReminderHydrated, useReminderStore, type ReminderSettings } from '@/store/reminderStore';
import { useSettingsStore } from '@/store/settingsStore';
import { extrudedShadow, layout, palette } from '@/theme';
import { parseDateKey } from '@/utils/dates';
import { useTheme } from '@/store/themeStore';
import { useToday } from '@/utils/useToday';

const NO_DAYS: Weekday[] = [];

const NOTES: Partial<Record<ReminderResult, string>> = {
  denied: 'Notifications are turned off for PisoPouch. You can allow them in your phone settings.',
  unsupported: 'Reminders work on your phone. Your choices are saved here.',
  error: 'Could not set the reminder just now. Try again in a moment.',
};

export default function StreakScreen() {
  useTheme();
  const today = useToday();
  const expensesReady = useExpensesHydrated();
  const remindersReady = useReminderHydrated();
  const hydrated = expensesReady && remindersReady;
  const expenses = useExpenseStore((s) => s.expenses);
  const zeroSpendDays = useExpenseStore((s) => s.zeroSpendDays);
  const toggleZeroSpend = useExpenseStore((s) => s.toggleZeroSpend);
  const checkIns = useMemo(() => [...expenses, ...zeroSpendDays.map((dateKey) => ({ dateKey }))], [expenses, zeroSpendDays]);
  const reminderRequest = useRef(0);
  const schoolDays = useSettingsStore((s) => s.settings?.schoolDays) ?? NO_DAYS;
  const reminder = useReminderStore();
  const setReminder = useReminderStore((s) => s.set);
  const [note, setNote] = useState<ReminderResult>('ok');

  const { year: ty, month: tm } = parseDateKey(today);
  const [shown, setShown] = useState<{ year: number; month: number }>({ year: ty, month: tm });

  const summary = useMemo(() => computeStreaks(checkIns, today, schoolDays), [checkIns, today, schoolDays]);
  const week = useMemo(() => weekDays(today, checkIns, schoolDays), [today, checkIns, schoolDays]);

  if (!hydrated) return null;

  const first = summary.firstLogged ? parseDateKey(summary.firstLogged) : null;
  const index = shown.year * 12 + shown.month;
  const canGoBack = first ? index > first.year * 12 + first.month : false;
  const canGoForward = index < ty * 12 + tm;

  const change = (patch: Partial<ReminderSettings>) => {
    setReminder(patch);
    const next: ReminderSettings = { enabled: reminder.enabled, hour: reminder.hour, minute: reminder.minute, days: reminder.days, ...patch };
    // Turning it on for the first time: start with the person's school days.
    if (patch.enabled && next.days.length === 0 && schoolDays.length > 0) {
      next.days = schoolDays;
      setReminder({ days: schoolDays });
    }
    const request = ++reminderRequest.current;
    void applyReminders(next).then((result) => { if (request === reminderRequest.current) setNote(result); });
  };

  return (
    <TabTransition route="/streak">
    <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent' }} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: layout.screenPadding, paddingTop: 24, paddingBottom: TAB_BAR_CLEARANCE + 60, gap: 22 }}
        showsVerticalScrollIndicator={false}
      >
        <AppText variant="title" accessibilityRole="header">
          Streak
        </AppText>

        <TourTarget id="streak-hero">
          <EnterView>
            <StreakHero summary={summary} week={week} />
          </EnterView>
        </TourTarget>
        {!expenses.some((e) => e.dateKey === today) && (
          <NeuButton variant="secondary" label={zeroSpendDays.includes(today) ? 'Undo no-spending check-in' : 'No spending today — check in'} onPress={() => toggleZeroSpend(today)} />
        )}

        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Stat label="Best streak" value={summary.best} unit={summary.best === 1 ? 'day' : 'days'} />
          <Stat label="Days checked in" value={summary.loggedDays} unit={summary.loggedDays === 1 ? 'day' : 'days'} />
        </View>
        <AppText variant="caption" tone="muted" style={{ marginTop: -10 }}>
          Your streak counts days you log, not how much you spend. Days off never break it.
        </AppText>

        <Section title="Activity">
          <MonthCalendar
            year={shown.year}
            month={shown.month}
            today={today}
            expenses={checkIns}
            schoolDays={schoolDays}
            canGoBack={canGoBack}
            canGoForward={canGoForward}
            onShift={(d) => {
              const i = index + d;
              setShown({ year: Math.floor((i - 1) / 12), month: ((i - 1) % 12) + 1 });
            }}
          />
        </Section>

        <Section title="Badges">
          <Milestones best={summary.best} current={summary.current} />
        </Section>

        <Section title="Reminders">
          <ReminderCard
            settings={{ enabled: reminder.enabled, hour: reminder.hour, minute: reminder.minute, days: reminder.days }}
            onChange={change}
            note={NOTES[note]}
          />
        </Section>
      </ScrollView>
    </SafeAreaView>
    </TabTransition>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 10 }}>
      <AppText variant="label" tone="muted" style={{ paddingLeft: 6 }} accessibilityRole="header">
        {title}
      </AppText>
      {children}
    </View>
  );
}

function Stat({ label, value, unit }: { label: string; value: number; unit: string }) {
  return (
    <View
      accessible
      accessibilityLabel={`${label}, ${value} ${unit}`}
      style={{ flex: 1, backgroundColor: palette.card, borderRadius: 20, padding: 14, gap: 4, boxShadow: extrudedShadow('sm') }}
    >
      <AppText variant="caption" tone="muted">
        {label}
      </AppText>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
        <AppText variant="title" numeric>
          {value}
        </AppText>
        <AppText variant="caption" tone="muted">
          {unit}
        </AppText>
      </View>
    </View>
  );
}
