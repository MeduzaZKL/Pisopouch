import { View } from 'react-native';

import { NeuSurface } from '@/components/neu/NeuSurface';
import { AppText } from '@/components/ui/AppText';
import { formatPeso } from '@/utils/currency';

interface Props {
  value: number;
  /** Shown above the number, e.g. "per week". */
  caption: string;
  /** Smaller well for screens that also need room for a pinned keypad. */
  compact?: boolean;
}

/** A sunken well that shows the amount being typed. */
export function AmountDisplay({ value, caption, compact = false }: Props) {
  const empty = value <= 0;

  return (
    <NeuSurface
      variant="inset"
      size="md"
      style={{ paddingVertical: compact ? 14 : 20, paddingHorizontal: 20, alignItems: 'center', gap: 4 }}
    >
      <View
        accessible
        accessibilityLiveRegion="polite"
        accessibilityLabel={`${formatPeso(value)} ${caption}`}
        style={{ alignItems: 'center', gap: 4 }}
      >
        <AppText variant="caption" tone="muted">
          {caption}
        </AppText>
        <AppText
          variant="display"
          numeric
          tone={empty ? 'muted' : 'text'}
          style={[{ opacity: empty ? 0.55 : 1 }, compact && { fontSize: 38, lineHeight: 44 }]}
        >
          {formatPeso(value)}
        </AppText>
      </View>
    </NeuSurface>
  );
}
