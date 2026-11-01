import { usePalette } from '@/theme/usePalette';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, Switch, View } from 'react-native';

import { NeuPressable } from '@/components/neu';
import { AppText } from '@/components/ui/AppText';
import { formatTime } from '@/features/reminders/schedule';
import type { ReminderSettings } from '@/store/reminderStore';
import type { Weekday } from '@/types';
import { extrudedShadow } from '@/theme';

/** Monday first, matching the calendar. */
const DAYS: { day: Weekday; letter: string; name: string }[] = [
  { day: 1, letter: 'M', name: 'Monday' },
  { day: 2, letter: 'T', name: 'Tuesday' },
  { day: 3, letter: 'W', name: 'Wednesday' },
  { day: 4, letter: 'T', name: 'Thursday' },
  { day: 5, letter: 'F', name: 'Friday' },
  { day: 6, letter: 'S', name: 'Saturday' },
  { day: 0, letter: 'S', name: 'Sunday' },
];

interface Props {
  settings: ReminderSettings;
  onChange: (patch: Partial<ReminderSettings>) => void;
  /** Shown under the card, for example when notifications are blocked. */
  note?: string;
}

/** An optional, gentle nudge. Off by default; you choose the time and the days. */
export function ReminderCard({ settings, onChange, note }: Props) {
  const palette = usePalette();
  const total = settings.hour * 60 + settings.minute;
  const shift = (delta: number) => {
    const t = (total + delta + 1440) % 1440;
    onChange({ hour: Math.floor(t / 60), minute: t % 60 });
  };
  const toggleDay = (day: Weekday) =>
    onChange({ days: settings.days.includes(day) ? settings.days.filter((d) => d !== day) : [...settings.days, day] });

  return (
    <View style={{ backgroundColor: palette.card, borderRadius: 22, padding: 16, gap: 14, boxShadow: extrudedShadow('md') }}>
      <Pressable
        onPress={() => onChange({ enabled: !settings.enabled })}
        accessibilityRole="switch"
        accessibilityState={{ checked: settings.enabled }}
        accessibilityLabel="Remind me to log my spending"
        style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 }}
      >
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: palette.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="notifications-outline" size={20} color={palette.accent} />
        </View>
        <View style={{ flex: 1 }}>
          <AppText variant="heading">Gentle reminder</AppText>
          <AppText variant="caption" tone="muted">
            A quick nudge to check in. Skip it any time.
          </AppText>
        </View>
        <Switch
          value={settings.enabled}
          onValueChange={(enabled) => onChange({ enabled })}
          accessibilityLabel="Remind me to log my spending"
          trackColor={{ true: palette.accent, false: palette.track }}
          thumbColor={palette.onAccent}
          {...({ activeThumbColor: palette.onAccent } as object)}
        />
      </Pressable>

      {settings.enabled && (
        <View style={{ gap: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <NeuPressable onPress={() => shift(-30)} radius={24} size="sm" accessibilityLabel="30 minutes earlier" style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="remove" size={22} color={palette.ink} />
            </NeuPressable>
            <View style={{ flex: 1, alignItems: 'center' }} accessibilityLiveRegion="polite">
              <AppText variant="caption" tone="muted">
                Remind me at
              </AppText>
              <AppText variant="title" numeric>
                {formatTime(settings.hour, settings.minute)}
              </AppText>
            </View>
            <NeuPressable onPress={() => shift(30)} radius={24} size="sm" accessibilityLabel="30 minutes later" style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="add" size={22} color={palette.ink} />
            </NeuPressable>
          </View>

          <View style={{ flexDirection: 'row', gap: 6 }} accessibilityRole="radiogroup">
            {DAYS.map((d) => {
              const on = settings.days.includes(d.day);
              return (
                <Pressable
                  key={d.day}
                  onPress={() => toggleDay(d.day)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={d.name}
                  style={{ flex: 1, minHeight: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? palette.accent : palette.base }}
                >
                  <AppText variant="label" style={{ color: on ? palette.onAccent : palette.inkSoft }}>
                    {d.letter}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
          {settings.days.length === 0 && (
            <AppText variant="caption" tone="muted">
              Pick at least one day, or no reminder will be sent.
            </AppText>
          )}
        </View>
      )}
      {note ? (
        <AppText variant="caption" tone="muted" accessibilityLiveRegion="polite">
          {note}
        </AppText>
      ) : null}
    </View>
  );
}
