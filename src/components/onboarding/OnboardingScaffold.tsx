import { usePalette } from '@/theme/usePalette';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NeuButton } from '@/components/neu';
import { NeuPressable } from '@/components/neu/NeuPressable';
import { NeuSurface } from '@/components/neu/NeuSurface';
import { AppText } from '@/components/ui/AppText';
import { getSteps, type StepId } from '@/features/onboarding/steps';
import { useOnboardingStore } from '@/store/onboardingStore';
import { layout } from '@/theme';

interface Props {
  step: StepId;
  title: string;
  subtitle?: string;
  children: ReactNode;
  ctaLabel: string;
  onCta: () => void;
  ctaDisabled?: boolean;
  secondaryLabel?: string;
  onSecondary?: () => void;
  /** Pinned above the action button, outside the scroll area, so it is always fully visible. */
  keypad?: ReactNode;
}

/** Shared frame for every onboarding screen: back button, progress well, title, content, and a bottom action. */
export function OnboardingScaffold({
  step,
  title,
  subtitle,
  children,
  ctaLabel,
  onCta,
  ctaDisabled,
  secondaryLabel,
  onSecondary,
  keypad,
}: Props) {
  const palette = usePalette();
  const frequency = useOnboardingStore((s) => s.frequency);
  const steps = getSteps(frequency);
  const index = Math.max(0, steps.indexOf(step));
  const progress = ((index + 1) / steps.length) * 100;

  const editing = useOnboardingStore((s) => s.mode === 'edit');
  const resetDraft = useOnboardingStore((s) => s.reset);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/frequency'));
  // While changing an existing allowance, the first step offers a way out instead of a back arrow.
  const cancelEdit = () => {
    resetDraft();
    router.replace('/settings');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: palette.base }} edges={['top', 'bottom']}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 16,
          paddingHorizontal: layout.screenPadding,
          paddingTop: 12,
          paddingBottom: 8,
        }}
      >
        {index === 0 && editing ? (
          <NeuPressable
            onPress={cancelEdit}
            size="sm"
            radius={24}
            accessibilityLabel="Cancel and keep my current allowance"
            style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}
          >
            <Ionicons name="close" size={22} color={palette.ink} />
          </NeuPressable>
        ) : index > 0 ? (
          <NeuPressable
            onPress={goBack}
            size="sm"
            radius={24}
            accessibilityLabel="Go back"
            style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}
          >
            <Ionicons name="chevron-back" size={22} color={palette.ink} />
          </NeuPressable>
        ) : (
          <View style={{ width: 48, height: 48 }} />
        )}

        <NeuSurface
          variant="inset"
          size="sm"
          radius={10}
          style={{ flex: 1, height: 16, padding: 3, justifyContent: 'center' }}
        >
          <View
            accessibilityRole="progressbar"
            accessibilityLabel={`Step ${index + 1} of ${steps.length}`}
            accessibilityValue={{ min: 0, max: steps.length, now: index + 1 }}
            style={{ height: 10, width: `${progress}%`, borderRadius: 5, backgroundColor: palette.accent }}
          />
        </NeuSurface>

        <AppText variant="caption" tone="muted" numeric style={{ minWidth: 30, textAlign: 'right' }}>
          {index + 1}/{steps.length}
        </AppText>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: layout.screenPadding, paddingTop: 16, paddingBottom: 28, gap: 24 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ gap: 8 }}>
          <AppText variant="title" accessibilityRole="header">
            {title}
          </AppText>
          {subtitle ? (
            <AppText variant="body" tone="muted">
              {subtitle}
            </AppText>
          ) : null}
        </View>
        {children}
      </ScrollView>

      <View style={{ paddingHorizontal: layout.screenPadding, paddingTop: 8, paddingBottom: 16, gap: 8 }}>
        {keypad ? <View style={{ paddingBottom: 12 }}>{keypad}</View> : null}
        <NeuButton label={ctaLabel} onPress={onCta} disabled={ctaDisabled} />
        {secondaryLabel && onSecondary ? (
          <Pressable
            onPress={onSecondary}
            accessibilityRole="button"
            style={{ minHeight: layout.minTouchTarget, alignItems: 'center', justifyContent: 'center' }}
          >
            <AppText variant="label" tone="muted" style={{ textDecorationLine: 'underline' }}>
              {secondaryLabel}
            </AppText>
          </Pressable>
        ) : null}
      </View>
    </SafeAreaView>
  );
}
