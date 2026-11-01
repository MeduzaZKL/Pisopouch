import { Stack } from 'expo-router';

import { useTheme } from '@/store/themeStore';
import { palette } from '@/theme';

export default function OnboardingLayout() {
  useTheme();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: palette.base },
      }}
    />
  );
}
