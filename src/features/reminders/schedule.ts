import { Platform } from 'react-native';

import type { ReminderSettings } from '@/store/reminderStore';
import { loadNotifications } from './client';

export type ReminderResult = 'ok' | 'denied' | 'unsupported' | 'error';

const CHANNEL = 'check-in';

/** Gentle on purpose: a nudge to check in, never a count of what was missed. */
const BODY = 'Anything to log today? A quick check-in keeps your pouch up to date.';

/**
 * Replaces every scheduled reminder with the ones in `settings`.
 * Turning it off, or picking no days, just clears them. Reminders work on phones only.
 */
let pending: Promise<unknown> = Promise.resolve();

/** Scheduling and clearing share one queue, including Reset app data. Last change wins. */
export function applyReminders(settings: ReminderSettings): Promise<ReminderResult> {
  const snapshot = { ...settings, days: [...settings.days] };
  const result = pending.then(() => replaceReminders(snapshot));
  pending = result.catch(() => undefined);
  return result;
}

async function replaceReminders(settings: ReminderSettings): Promise<ReminderResult> {
  if (Platform.OS === 'web') return 'unsupported';
  try {
    const Notifications = await loadNotifications();
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!settings.enabled || settings.days.length === 0) return 'ok';

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CHANNEL, {
        name: 'Gentle check-ins',
        importance: Notifications.AndroidImportance.DEFAULT,
      });
    }
    const current = await Notifications.getPermissionsAsync();
    const granted = current.granted || (await Notifications.requestPermissionsAsync()).granted;
    if (!granted) return 'denied';
    for (const day of settings.days) {
      await Notifications.scheduleNotificationAsync({
        content: { title: 'Quick check-in', body: BODY },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          weekday: day + 1, // expo: 1 = Sunday; ours: 0 = Sunday
          hour: settings.hour,
          minute: settings.minute,
          channelId: CHANNEL,
        },
      });
    }
    return 'ok';
  } catch {
    return 'error';
  }
}

export async function clearReminders(): Promise<void> {
  await applyReminders({ enabled: false, hour: 0, minute: 0, days: [] });
}

export const formatTime = (hour: number, minute: number): string => {
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;
};
