import * as Haptics from 'expo-haptics';

import { useProfileStore } from '@/store/profileStore';

/** Light tap used when a control is pressed. Respects the Settings switch. Never throws (web and simulators have no haptics). */
export function tapHaptic(): void {
  try {
    if (!useProfileStore.getState().hapticsOn) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  } catch {
    // ignore
  }
}

/** Medium bump when a swipe crosses the "release to delete" line. */
export function thresholdHaptic(): void {
  try {
    if (!useProfileStore.getState().hapticsOn) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  } catch {
    // ignore
  }
}

/** Soft confirmation once something has been logged or removed. */
export function doneHaptic(): void {
  try {
    if (!useProfileStore.getState().hapticsOn) return;
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  } catch {
    // ignore
  }
}
