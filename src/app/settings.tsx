import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, Switch, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TopUpSheet } from '@/components/dashboard/TopUpSheet';
import { ProfileSheet } from '@/components/settings/ProfileSheet';
import { SettingsRow } from '@/components/settings/SettingsRow';
import { Avatar } from '@/components/ui/Avatar';
import { AppText } from '@/components/ui/AppText';
import { EnterView } from '@/components/ui/EnterView';
import { TabTransition } from '@/components/ui/TabTransition';
import { TAB_BAR_CLEARANCE } from '@/components/ui/FloatingTabBar';
import { computeStats } from '@/features/profile/stats';
import { useExpenseStore, useExpensesHydrated } from '@/store/expenseStore';
import { useOnboardingStore } from '@/store/onboardingStore';
import { usePresetStore } from '@/store/presetStore';
import { useProfileStore, useProfileHydrated } from '@/store/profileStore';
import { clearReminders } from '@/features/reminders/schedule';
import { useTutorialStore } from '@/store/tutorialStore';
import { useReminderStore } from '@/store/reminderStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useWalletStore } from '@/store/walletStore';
import { accentFill, extrudedShadow, layout, palette, cardFill } from '@/theme';
import { useCountTo } from '@/utils/anim';
import { formatPeso } from '@/utils/currency';
import { Segmented } from '@/components/stats/Segmented';
import { useTheme, useThemeStore, type ThemeMode } from '@/store/themeStore';
import { useToday } from '@/utils/useToday';

const FREQUENCY: Record<string, string> = { daily: 'every day', weekly: 'every week', monthly: 'every month', irregular: 'when it comes' };

export default function SettingsScreen() {
  useTheme();
  const today = useToday();
  const expenses = useExpenseStore((s) => s.expenses);
  const zeroSpendDays = useExpenseStore((s) => s.zeroSpendDays);
  const clearExpenses = useExpenseStore((s) => s.clearExpenses);
  const expensesHydrated = useExpensesHydrated();
  const profileHydrated = useProfileHydrated();
  const hydrated = expensesHydrated && profileHydrated;
  const settings = useSettingsStore((s) => s.settings);
  const savingsGoal = useSettingsStore((s) => s.savingsGoal);
  const clearSettings = useSettingsStore((s) => s.clearSettings);
  const resetDraft = useOnboardingStore((s) => s.reset);
  const resetPresets = usePresetStore((s) => s.resetAll);
  const resetReminder = useReminderStore((s) => s.reset);
  const resetTutorial = useTutorialStore((s) => s.reset);
  const restartTour = useTutorialStore((s) => s.restartTour);
  const clearWallet = useWalletStore((s) => s.clearEntries);

  const name = useProfileStore((s) => s.name);
  const avatar = useProfileStore((s) => s.avatar);
  const themeMode = useThemeStore((s) => s.mode);
  const setThemeMode = useThemeStore((s) => s.setMode);
  const hapticsOn = useProfileStore((s) => s.hapticsOn);
  const setProfile = useProfileStore((s) => s.setProfile);
  const setHapticsOn = useProfileStore((s) => s.setHapticsOn);
  const resetProfile = useProfileStore((s) => s.reset);

  const [editing, setEditing] = useState(false);
  const [topUpOpen, setTopUpOpen] = useState(false);
  const loadAllowance = useOnboardingStore((s) => s.loadFrom);

  const stats = useMemo(() => computeStats(expenses, today, settings?.schoolDays, zeroSpendDays), [expenses, today, settings, zeroSpendDays]);
  const streak = Math.round(useCountTo(stats.streak));
  const totalDays = Math.round(useCountTo(stats.totalDays));
  const transactions = Math.round(useCountTo(stats.transactions));

  if (!hydrated) return null;

  const doReset = () => {
    resetDraft();
    clearSettings();
    clearExpenses();
    clearWallet();
    resetReminder();
    resetTutorial();
    void clearReminders();
    resetPresets();
    resetProfile();
    router.replace('/welcome');
  };

  const confirmReset = () => {
    const message = 'This clears your allowance setup, every logged expense, your recorded allowance, your prices, your savings goal and your profile.';
    if (Platform.OS === 'web') {
      if (window.confirm(`Reset app data?\n\n${message}`)) doReset();
      return;
    }
    Alert.alert('Reset app data?', message, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: doReset },
    ]);
  };

  const allowance = settings ? `${formatPeso(settings.amount)} ${FREQUENCY[settings.frequency] ?? ''}`.trim() : 'Not set';

  return (
    <TabTransition route="/settings">
    <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent' }} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: layout.screenPadding, paddingTop: 24, paddingBottom: TAB_BAR_CLEARANCE + 60, gap: 24 }}
        showsVerticalScrollIndicator={false}
      >
        <AppText variant="title" accessibilityRole="header">
          Settings
        </AppText>

        <EnterView style={{ alignItems: 'center', gap: 18, paddingTop: 4 }}>
          <Pressable
            onPress={() => setEditing(true)}
            accessibilityRole="button"
            accessibilityLabel="Change profile picture"
            style={({ pressed }) => ({
              padding: 6,
              borderRadius: 64,
              ...cardFill(),
              borderWidth: 1,
              borderColor: palette.line,
              boxShadow: extrudedShadow(pressed ? 'sm' : 'md'),
              transform: [{ scale: pressed ? 0.97 : 1 }],
            })}
          >
            <View style={{ padding: 1, borderRadius: 57, backgroundColor: palette.line }}>
              <Avatar avatar={avatar} size={112} />
            </View>
            <View
              style={{
                position: 'absolute',
                right: 0,
                bottom: 0,
                width: 42,
                height: 42,
                borderRadius: 21,
                ...accentFill(),
                borderWidth: 3,
                borderColor: palette.card,
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: extrudedShadow('md'),
              }}
            >
              <Ionicons name="camera" size={18} color={palette.white} />
            </View>
          </Pressable>
          <Pressable onPress={() => setEditing(true)} accessibilityRole="button" accessibilityLabel={`Name: ${name || 'not set'}. Edit`} hitSlop={8}>
            <AppText variant="title" tone={name ? 'text' : 'muted'}>
              {name || 'Add your name'}
            </AppText>
          </Pressable>
        </EnterView>

        <View style={{ flexDirection: 'row', justifyContent: 'space-around' }} accessibilityRole="summary">
          <Stat value={streak} label="Day streak" icon="flame" />
          <Stat value={totalDays} label="Total days" />
          <Stat value={transactions} label="Transactions" />
        </View>

        <Group title="Profile & account">
          <SettingsRow icon="create-outline" label="Edit profile" onPress={() => setEditing(true)} />
          <SettingsRow
            icon="cash-outline"
            label="Allowance"
            value={allowance}
            accessibilityHint="Change how much you get and when"
            onPress={() => {
              if (!settings) return;
              loadAllowance(settings, today);
              router.push('/frequency');
            }}
          />
          {settings?.frequency === 'irregular' && (
            <SettingsRow icon="add-circle-outline" label="Add a top-up" onPress={() => setTopUpOpen(true)} />
          )}
          <SettingsRow
            icon="flag-outline"
            label="Savings goal"
            value={savingsGoal !== null ? formatPeso(savingsGoal) : 'Not set'}
            onPress={() => router.replace({ pathname: '/home', params: { section: 'savings-goal' } })}
            accessibilityHint="Goes directly to the savings goal section on Home"
            last
          />
        </Group>

        <Group title="Preferences">
          <View style={{ padding: 16, gap: 10, borderBottomWidth: 1, borderBottomColor: palette.line }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Ionicons name="moon-outline" size={20} color={palette.ink} />
              <AppText variant="label" style={{ flex: 1 }}>
                Appearance
              </AppText>
            </View>
            <Segmented
              options={[
                { id: 'light', label: 'Light' },
                { id: 'dark', label: 'Soft dark', accessibilityLabel: 'Soft dark' },
                { id: 'system', label: 'System', accessibilityLabel: 'Match system' },
              ]}
              value={themeMode}
              onChange={(id) => setThemeMode(id as ThemeMode)}
            />
            {themeMode === 'system' && (
              <AppText variant="caption" tone="muted">
                Follows your phone, including at sunset.
              </AppText>
            )}
          </View>
          <SettingsRow
            icon="phone-portrait-outline"
            label="Haptic feedback"
            last
            trailing={
              <Switch
                value={hapticsOn}
                onValueChange={setHapticsOn}
                accessibilityLabel="Haptic feedback"
                trackColor={{ true: palette.accent, false: palette.track }}
                thumbColor={palette.white}
                {...({ activeThumbColor: palette.white } as object)}
              />
            }
            onPress={() => setHapticsOn(!hapticsOn)}
          />
        </Group>

        <Group title="Help">
          <SettingsRow
            icon="help-circle-outline"
            label="Replay tutorial"
            accessibilityHint="Shows Kuwi's tour of the app again"
            last
            onPress={restartTour}
          />
        </Group>

        <Group title="Data">
          <SettingsRow icon="trash-outline" label="Reset app data" danger onPress={confirmReset} last />
        </Group>

        <AppText variant="caption" tone="muted" style={{ textAlign: 'center' }}>
          PisoPouch · Every Piso Has a Purpose.
        </AppText>
      </ScrollView>

      {topUpOpen && <TopUpSheet onClose={() => setTopUpOpen(false)} />}

      {editing && (
        <ProfileSheet
          name={name}
          avatar={avatar}
          onClose={() => setEditing(false)}
          onSave={(n, a) => {
            setProfile(n, a);
            setEditing(false);
          }}
        />
      )}
    </SafeAreaView>
    </TabTransition>
  );
}

function Stat({ value, label, icon }: { value: number; label: string; icon?: 'flame' }) {
  return (
    <View style={{ alignItems: 'center', gap: 2, minWidth: 96 }} accessible accessibilityLabel={`${label}: ${value}`}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
        {icon && <Ionicons name={icon} size={20} color="#D9822B" />}
        <AppText variant="title" numeric>
          {value}
        </AppText>
      </View>
      <AppText variant="caption" tone="muted">
        {label}
      </AppText>
    </View>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 10 }}>
      <AppText variant="label" tone="muted" style={{ paddingLeft: 6 }} accessibilityRole="header">
        {title}
      </AppText>
      <View style={{ ...cardFill(), borderRadius: 22, overflow: 'hidden', boxShadow: extrudedShadow('md') }}>
        {children}
      </View>
    </View>
  );
}
