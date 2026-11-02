import { router, useRootNavigationState } from 'expo-router';
import { useEffect } from 'react';

import { useExpenseStore } from '@/store/expenseStore';
import { useOnboardingStore } from '@/store/onboardingStore';
import { usePresetStore } from '@/store/presetStore';
import { useProfileStore } from '@/store/profileStore';
import { useReminderStore } from '@/store/reminderStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useThemeStore } from '@/store/themeStore';
import { useTutorialStore } from '@/store/tutorialStore';
import { useWalletStore } from '@/store/walletStore';
import type { Expense } from '@/types';
import { toDateKey } from '@/utils/dates';

type DemoMessage = { type: 'pisopouch-frame'; id: string; scene: 'amount' | 'dashboard' | 'warning' | 'streak'; frame: number };
const stores = [useExpenseStore, usePresetStore, useProfileStore, useReminderStore, useSettingsStore, useThemeStore, useTutorialStore, useWalletStore];

// This branch is removed from regular builds. Demo fixtures never touch saved data.
if (process.env.EXPO_PUBLIC_VIDEO_DEMO === '1') {
  for (const store of stores) store.persist.setOptions({ storage: { getItem: () => null, setItem: () => {}, removeItem: () => {} } });
}

const spendAt = (scene: DemoMessage['scene'], frame: number) => {
  if (scene === 'dashboard') return Math.round(Math.max(0, Math.min(1, (frame - 60) / 22)) * 15);
  if (scene === 'warning') return 15 + Math.round(Math.max(0, Math.min(1, (frame - 25) / 55)) * 110);
  return 15;
};

/** Drives real screens and real budget calculations; this contains no replacement UI. */
export function useVideoDemo() {
  const navigation = useRootNavigationState();
  useEffect(() => {
    if (process.env.EXPO_PUBLIC_VIDEO_DEMO !== '1' || typeof window === 'undefined' || !navigation?.key) return;
    let disposed = false;
    let serial = 0;
    const init = async () => {
      await Promise.all(stores.map((store) => store.persist.rehydrate()));
      if (disposed) return;
      useThemeStore.getState().setMode('light');
      useProfileStore.setState({ name: 'Karl', hapticsOn: false, avatar: { kind: 'kuwi', mood: 'happy' } });
      useTutorialStore.setState({ welcomed: true, tourDone: true, step: null });
      usePresetStore.setState({ amounts: { jeepney: 15 } });
      useWalletStore.setState({ entries: [] });
      useSettingsStore.setState({ settings: { frequency: 'daily', amount: 160, fixedCosts: 0, schoolDays: [0, 1, 2, 3, 4, 5, 6] } });
      useExpenseStore.setState({ expenses: [], zeroSpendDays: [] });
    };
    const initialized = init();
    const onMessage = async (event: MessageEvent<DemoMessage>) => {
      if (event.origin !== window.location.origin || event.source !== window.parent || event.data?.type !== 'pisopouch-frame') return;
      const data = event.data;
      if (!['amount', 'dashboard', 'warning', 'streak'].includes(data.scene) || !Number.isFinite(data.frame) || typeof data.id !== 'string') return;
      const current = ++serial;
      await initialized;
      if (disposed || current !== serial) return;
      const today = toDateKey(new Date());
      const spent = spendAt(data.scene, data.frame);
      const expenses: Expense[] = spent ? [{ id: 'video-jeepney', label: 'Jeepney', amount: Math.min(15, spent), presetId: 'jeepney', category: 'transport', createdAt: 1, dateKey: today }] : [];
      if (spent > 15) expenses.push({ id: 'video-essentials', label: 'Lunch & school supplies', amount: spent - 15, category: 'food', createdAt: 2, dateKey: today });
      // Give the real streak screen a week of check-ins using this week's dates.
      const zeroSpendDays = Array.from({ length: 6 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - i - 1); return toDateKey(d); });
      useExpenseStore.setState({ expenses, zeroSpendDays });
      useOnboardingStore.setState({ frequency: 'weekly', amount: Number('1000'.slice(0, Math.floor(Math.max(0, Math.min(4, (data.frame - 18) / 10))))) || 0, fixedCosts: 200, schoolDays: [1, 2, 3, 4, 5], payWeekday: 1, alreadySpent: 0, mode: 'setup' });
      const route = data.scene === 'amount' ? data.frame < 95 ? '/amount' : '/summary' : data.scene === 'streak' ? '/streak' : '/home';
      const activePath = () => window.location.pathname.split('/live-app').at(-1)?.replace(/\/$/, '') || '/';
      if (activePath() !== route) router.replace(route);
      // Wait for navigation, React commits, fonts and decoded app assets before acknowledging.
      for (let i = 0; i < 120 && activePath() !== route; i++) await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      // Expo loads route chunks asynchronously. The URL can change before the screen mounts.
      const readySelector = route === '/home' ? '[aria-label^="Left to spend today"]' : route === '/summary' ? '[aria-label^="Your typical daily number"]' : route === '/amount' ? '[aria-label="1"]' : '[aria-label^="Current streak,"]';
      for (let i = 0; i < 180 && !document.querySelector(readySelector); i++) await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      if (!document.querySelector(readySelector)) { window.parent.postMessage({ type: 'pisopouch-error', id: data.id, message: `Screen not ready: ${route}` }, window.location.origin); return; }
      await document.fonts.ready;
      await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      await Promise.all(Array.from(document.images).map((img) => img.decode().catch(() => {})));
      if (!disposed && current === serial) window.parent.postMessage({ type: 'pisopouch-ready', id: data.id }, window.location.origin);
    };
    window.addEventListener('message', onMessage);
    return () => { disposed = true; serial++; window.removeEventListener('message', onMessage); };
  }, [navigation?.key]);
}

export function VideoDemo() {
  useVideoDemo();
  return null;
}
