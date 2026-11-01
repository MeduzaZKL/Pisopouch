import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { NeuButton, NeuSurface } from '@/components/neu';
import { AppText } from '@/components/ui/AppText';
import type { HeroModel, HeroTone } from '@/features/expenses/dashboard';
import { extrudedShadow, gradient, palette } from '@/theme';
import { useCountTo } from '@/utils/anim';
import { formatPeso } from '@/utils/currency';

import { LeatherSleeve } from './LeatherSleeve';
import { TickMeter } from './TickMeter';

/** Status colors on the light card. Always paired with a word, never color alone. */
const fills = (): Record<HeroTone, string> => ({
  ok: palette.accent,
  low: palette.warn,
  critical: palette.red,
  over: palette.red,
  rest: palette.inkSoft,
  inactive: palette.inkSoft,
});

const POUCH_STITCH = 'rgba(255,255,255,0.28)';

/**
 * The number the whole app is built around: what is safe to spend today.
 * A leather pouch with a card tucked in it, then a raised panel with the numbers behind it.
 */
interface Props {
  model: HeroModel;
  /** A button shown when there is nothing to track, such as adding a top-up. */
  action?: { label: string; onPress: () => void };
}

export function HeroBudgetCard({ model, action }: Props) {
  const [hidden, setHidden] = useState(false);
  const shownAmount = Math.round(useCountTo(model.amount));
  const showMeter = model.tone !== 'rest' && model.tone !== 'inactive';

  return (
    <View
      style={{ gap: 18 }}
    >
      <LeatherSleeve
        card={
          <>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: palette.amber, alignItems: 'center', justifyContent: 'center' }}>
                <AppText variant="caption" style={{ color: '#3A2A00', fontSize: 13, lineHeight: 16, fontWeight: '800' }}>
                  ₱
                </AppText>
              </View>
              <AppText variant="label" style={{ color: 'rgba(255,255,255,0.9)' }}>
                PisoPouch
              </AppText>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: fills()[model.tone] }} />
              <AppText variant="label" style={{ color: 'rgba(255,255,255,0.9)' }}>
                {model.status}
              </AppText>
            </View>
          </>
        }
      >
        <AppText variant="caption" style={{ color: 'rgba(255,255,255,0.62)' }}>
          {model.caption}
        </AppText>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <AppText
            variant="display"
            numeric
            style={{ color: palette.white, flexShrink: 1 }}
            numberOfLines={1}
            adjustsFontSizeToFit
            accessibilityLiveRegion="polite"
            accessibilityLabel={`${model.caption} ${hidden ? 'hidden' : formatPeso(model.amount)}. ${model.status}. ${model.detail}`}
          >
            {hidden ? '₱•••' : formatPeso(shownAmount)}
          </AppText>
          <Pressable
            onPress={() => setHidden((v) => !v)}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show amount' : 'Hide amount'}
            hitSlop={10}
            style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' }}
          >
            <Ionicons name={hidden ? 'eye-off' : 'eye'} size={16} color="rgba(255,255,255,0.85)" />
          </Pressable>
        </View>
      </LeatherSleeve>

      {showMeter ? (
        <NeuSurface variant="extruded" size="md" radius={22} style={{ padding: 14, gap: 14 }}>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <StatTile label="Spent today" value={model.spentToday} />
            <StatTile label="Daily limit" value={model.limit} />
          </View>
          <TickMeter ratio={model.usedRatio} color={fills()[model.tone]} />
        </NeuSurface>
      ) : (
        <View style={{ gap: 12 }}>
          <AppText variant="body" tone="muted" style={{ textAlign: 'center' }}>
            {model.detail}
          </AppText>
          {action && <NeuButton label={action.label} onPress={action.onPress} />}
        </View>
      )}
    </View>
  );
}

function StatTile({ label, value }: { label: string; value: number }) {
  const shown = Math.round(useCountTo(value));
  return (
    <NeuSurface variant="inset" size="sm" radius={16} style={{ flex: 1, paddingVertical: 12, alignItems: 'center', gap: 2 }}>
      <AppText variant="caption" tone="muted">
        {label}
      </AppText>
      <AppText variant="heading" numeric>
        {formatPeso(shown)}
      </AppText>
    </NeuSurface>
  );
}
