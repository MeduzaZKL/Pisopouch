import { Redirect } from 'expo-router';

import { useSettingsHydrated, useSettingsStore } from '@/store/settingsStore';
import { useTutorialHydrated, useTutorialStore } from '@/store/tutorialStore';

/** Entry point: new students start onboarding, returning students go straight to the app. */
export default function Index() {
  const hydrated = useSettingsHydrated();
  const hasSettings = useSettingsStore((s) => s.settings !== null);
  const tutorialReady = useTutorialHydrated();
  const welcomed = useTutorialStore((s) => s.welcomed);

  // Wait for saved settings to load so a returning student never flashes through onboarding.
  if (!hydrated || !tutorialReady) return null;

  return <Redirect href={hasSettings ? '/home' : welcomed ? '/frequency' : '/welcome'} />;
}
