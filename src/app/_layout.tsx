import { usePalette } from '@/theme/usePalette';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useAppearanceStore, useAppearanceHydrated } from '@/store/appearanceStore';

import { MainTabBar } from '@/components/ui/MainTabBar';
import { TourOverlay } from '@/components/tour/TourOverlay';

import { FONT_FILES } from '@/theme/typography';

export default function RootLayout() {
  const palette = usePalette();
  const darkMode = useAppearanceStore((s) => s.darkMode);
  const appearanceHydrated = useAppearanceHydrated();
  // If the font fails to load, the app still opens with the system font instead of hanging.
  const [loaded, error] = useFonts({ PixelifySans_700Bold: require('../../assets/fonts/PixelifySans-Bold.ttf'), ...FONT_FILES });
  if ((!loaded && !error) || !appearanceHydrated) return null;

  return (
    <>
      <StatusBar style={darkMode ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'fade',
          contentStyle: { backgroundColor: palette.base },
        }}
      >
        {/* Tabs animate their own content (TabTransition), so the stack adds no second fade. */}
        {['home', 'streak', 'wallet', 'stats', 'settings'].map((name) => (
          <Stack.Screen key={name} name={name} options={{ animation: 'none' }} />
        ))}
      </Stack>
      <MainTabBar />
      <TourOverlay />
    </>
  );
}
