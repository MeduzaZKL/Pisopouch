import { View } from 'react-native';

import { NeuButton, NeuSurface } from '@/components/neu';
import { AppText } from '@/components/ui/AppText';
import type { HeroModel, HeroTone } from '@/features/expenses/dashboard';
import { extrudedShadow, gradient, palette } from '@/theme';
import { useCountTo } from '@/utils/anim';
import { formatPeso } from '@/utils/currency';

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
  const shownAmount = Math.round(useCountTo(model.amount));
  const showMeter = model.tone !== 'rest' && model.tone !== 'inactive';

  return (
    <View
      accessible
      accessibilityLiveRegion="polite"
      accessibilityLabel={`${model.caption} ${formatPeso(model.amount)}. ${model.status}. ${model.detail}`}
      style={{ gap: 18 }}
    >
      {/* The card peeking out of the pouch */}
      <View>
        <View
          style={{
            marginHorizontal: 14,
            height: 72,
            borderTopLeftRadius: 18,
            borderTopRightRadius: 18,
            backgroundColor: palette.pouchFlap,
            ...gradient('linear-gradient(180deg, rgba(255,255,255,0.45), rgba(255,255,255,0))'),
            paddingHorizontal: 16,
            paddingTop: 12,
            flexDirection: 'row',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
          }}
        >
          <AppText variant="label">PisoPouch</AppText>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: fills()[model.tone] }} />
            <AppText variant="label">{model.status}</AppText>
          </View>
        </View>

        {/* The pouch */}
        <View
          style={{
            marginTop: -24,
            borderRadius: 28,
            backgroundColor: palette.pouch,
            ...gradient(`linear-gradient(155deg, ${palette.pouchTop}, ${palette.pouch} 60%)`),
            padding: 8,
            boxShadow: extrudedShadow('lg'),
          }}
        >
          <View
            style={{
              borderRadius: 21,
              borderWidth: 1.5,
              borderStyle: 'dashed',
              borderColor: POUCH_STITCH,
              paddingHorizontal: 20,
              paddingTop: 30,
              paddingBottom: 22,
              gap: 2,
            }}
          >
            <View style={{ position: 'absolute', top: 12, left: 14, width: 8, height: 8, borderRadius: 4, backgroundColor: palette.pouchHole }} />
            <View style={{ position: 'absolute', top: 12, right: 14, width: 8, height: 8, borderRadius: 4, backgroundColor: palette.pouchHole }} />
            <AppText variant="caption" style={{ color: palette.pouchTextSoft }}>
              {model.caption}
            </AppText>
            <AppText variant="display" numeric style={{ color: palette.white }}>
              {formatPeso(shownAmount)}
            </AppText>
          </View>
        </View>
      </View>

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
