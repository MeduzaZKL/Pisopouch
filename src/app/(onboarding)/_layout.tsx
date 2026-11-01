import { usePalette } from '@/theme/usePalette';
import { Stack } from 'expo-router';

export default function OnboardingLayout() {
  const palette = usePalette();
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
