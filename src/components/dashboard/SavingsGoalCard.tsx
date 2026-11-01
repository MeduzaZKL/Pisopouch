import { usePalette } from '@/theme/usePalette';
import { Ionicons } from '@expo/vector-icons';
import { useState, type ComponentProps } from 'react';
import { View } from 'react-native';

import { NeuButton, NeuPressable, NeuSurface } from '@/components/neu';
import { AppText } from '@/components/ui/AppText';
import { Kuwi } from '@/components/ui/Kuwi';
import { useSettingsStore } from '@/store/settingsStore';

import { useCountTo } from '@/utils/anim';
import { formatPeso } from '@/utils/currency';

import { SavingsGoalSheet } from './SavingsGoalSheet';

type IconName = ComponentProps<typeof Ionicons>['name'];

const TIPS: { icon: IconName; text: string }[] = [
  { icon: 'fast-food-outline', text: 'Pack baon when you can. Set aside the amount you would have spent buying a meal.' },
  { icon: 'walk-outline', text: 'Walk for short trips when the route is safe, practical, and the weather allows.' },
  { icon: 'trending-up-outline', text: 'Break your goal into a weekly amount, then move that amount to savings first.' },
];

/** The savings goal: set it, change it, and a few small ways to reach it. */
export function SavingsGoalCard() {
  const palette = usePalette();
  const savingsGoal = useSettingsStore((s) => s.savingsGoal);
  const saveSavingsGoal = useSettingsStore((s) => s.saveSavingsGoal);
  const [sheetOpen, setSheetOpen] = useState(false);
  const shown = Math.round(useCountTo(savingsGoal ?? 0));

  return (
    <NeuSurface variant="extruded" size="md" radius={22} style={{ padding: 18, gap: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View
          style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: palette.accentSoft, alignItems: 'center', justifyContent: 'center' }}
        >
          <Ionicons name="flag" size={21} color={palette.accent} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <AppText variant="heading" accessibilityRole="header">
            Savings goal
          </AppText>
          <AppText variant="caption" tone="muted">
            {savingsGoal === null ? 'Pick an amount you want to save.' : 'What you are saving up for.'}
          </AppText>
        </View>
      </View>

      {savingsGoal === null ? (
        <View style={{ gap: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Kuwi mood="saving" size={64} />
            <AppText variant="body" tone="muted" style={{ flex: 1 }}>
              A goal gives every piso a purpose. Start with something small.
            </AppText>
          </View>
          <NeuButton label="Set a savings goal" onPress={() => setSheetOpen(true)} />
        </View>
      ) : (
        <NeuSurface variant="inset" size="sm" radius={16} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12, paddingLeft: 18, paddingRight: 12 }}>
          <AppText variant="title" numeric accessibilityLabel={`Savings goal ${formatPeso(savingsGoal)}`}>
            {formatPeso(shown)}
          </AppText>
          <NeuPressable
            onPress={() => setSheetOpen(true)}
            size="sm"
            radius={22}
            accessibilityLabel="Change savings goal"
            style={{ minHeight: 44, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 6 }}
          >
            <Ionicons name="pencil" size={15} color={palette.accent} />
            <AppText variant="label">Change</AppText>
          </NeuPressable>
        </NeuSurface>
      )}

      <View style={{ height: 1.5, borderRadius: 1, backgroundColor: palette.track }} />

      <AppText variant="label">Small ways to save</AppText>
      <View style={{ gap: 12 }}>
        {TIPS.map((tip) => (
          <View key={tip.icon} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View
              style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: palette.base, alignItems: 'center', justifyContent: 'center' }}
            >
              <Ionicons name={tip.icon} size={18} color={palette.teal} />
            </View>
            <AppText variant="caption" tone="muted" style={{ flex: 1 }}>
              {tip.text}
            </AppText>
          </View>
        ))}
      </View>

      {sheetOpen && (
        <SavingsGoalSheet
          current={savingsGoal}
          onClose={() => setSheetOpen(false)}
          onSave={(amount) => {
            saveSavingsGoal(amount);
            setSheetOpen(false);
          }}
          onClear={() => {
            saveSavingsGoal(null);
            setSheetOpen(false);
          }}
        />
      )}
    </NeuSurface>
  );
}
