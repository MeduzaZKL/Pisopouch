import { useFonts } from 'expo-font';
import { useEffect } from 'react';
import { Appearance } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { MainTabBar } from '@/components/ui/MainTabBar';
import { TourOverlay } from '@/components/tour/TourOverlay';
import { useTheme, useThemeHydrated, useThemeStore } from '@/store/themeStore';
import { palette } from '@/theme';
import { FONT_FILES } from '@/theme/typography';
import { VideoDemo } from '@/features/video/useVideoDemo';

export default function RootLayout() {
  // If the font fails to load, the app still opens with the system font instead of hanging.
  const [loaded, error] = useFonts({ PixelifySans_700Bold: require('../../assets/fonts/PixelifySans-Bold.ttf'), ...FONT_FILES });
  const scheme = useTheme();
  const themeReady = useThemeHydrated();
  const sync = useThemeStore((s) => s.sync);

  // "System" follows the phone, including when it switches at sunset.
  useEffect(() => {
    const sub = Appearance.addChangeListener(() => sync());
    return () => sub.remove();
  }, [sync]);

  if ((!loaded && !error) || !themeReady) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: process.env.EXPO_PUBLIC_VIDEO_DEMO === '1' ? 'none' : 'fade',
          contentStyle: { backgroundColor: palette.base },
        }}
      >
        {/* Tabs animate their own content (TabTransition), so the stack adds no second fade. */}
        {['home', 'streak', 'wallet', 'stats', 'settings'].map((name) => (
          <Stack.Screen key={name} name={name} options={{ animation: 'none' }} />
        ))}
      </Stack>
      {process.env.EXPO_PUBLIC_VIDEO_DEMO === '1' ? <VideoDemo /> : null}
      <MainTabBar />
      <TourOverlay />
    </GestureHandlerRootView>
  );
}
