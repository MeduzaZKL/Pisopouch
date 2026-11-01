import { usePalette } from '@/theme/usePalette';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, View, type DimensionValue } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TourTarget } from '@/components/tour/TourTarget';
import { Segmented } from '@/components/stats/Segmented';
import { AppText } from '@/components/ui/AppText';
import { Kuwi } from '@/components/ui/Kuwi';
import { EnterView } from '@/components/ui/EnterView';
import { TAB_BAR_CLEARANCE } from '@/components/ui/FloatingTabBar';
import { TabTransition } from '@/components/ui/TabTransition';
import { categoryInfo } from '@/features/expenses/categories';
import { buildStats, percentChange, RANGES } from '@/features/stats/aggregate';
import { useExpenseStore, useExpensesHydrated } from '@/store/expenseStore';
import { useWalletHydrated, useWalletStore } from '@/store/walletStore';
import { extrudedShadow, layout } from '@/theme';
import { formatPeso } from '@/utils/currency';
import { parseDateKey } from '@/utils/dates';
import { useToday } from '@/utils/useToday';

const CHART_HEIGHT = 140;
const WEEK_HEIGHT = 84;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const short = (key: string): string => {
  const { month, day } = parseDateKey(key);
  return `${MONTHS[month - 1]} ${day}`;
};

export default function StatsScreen() {
  const palette = usePalette();
  const today = useToday();
  const expensesHydrated = useExpensesHydrated();
  const walletHydrated = useWalletHydrated();
  const hydrated = expensesHydrated && walletHydrated;
  const expenses = useExpenseStore((s) => s.expenses);
  const entries = useWalletStore((s) => s.entries);
  const [rangeId, setRangeId] = useState('4w');
  const [picked, setPicked] = useState<number | null>(null);

  const range = RANGES.find((r) => r.id === rangeId) ?? RANGES[0];
  const stats = useMemo(() => buildStats(expenses, entries, range, today), [expenses, entries, range, today]);

  const transactions = useMemo(() => expenses.filter((e) => e.dateKey >= stats.start && e.dateKey <= stats.end).length, [expenses, stats.start, stats.end]);
  const [pickedDay, setPickedDay] = useState<string | null>(null);

  if (!hydrated) return null;

  const selected = Math.min(picked ?? stats.buckets.length - 1, stats.buckets.length - 1);
  const bucket = stats.buckets[selected];
  const max = Math.max(1, ...stats.buckets.map((b) => b.total));
  const average = stats.buckets.length > 0 ? Math.round(stats.spent / stats.buckets.length) : 0;
  const weekMax = Math.max(1, ...stats.week.map((d) => d.total));
  const weekTotal = stats.week.reduce((t, d) => t + d.total, 0);
  const unit = range.granularity === 'week' ? 'week' : 'month';

  return (
    <TabTransition route="/stats">
    <SafeAreaView style={{ flex: 1, backgroundColor: palette.base }} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={{ width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: layout.screenPadding, paddingTop: 24, paddingBottom: TAB_BAR_CLEARANCE + 60, gap: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <AppText variant="title" accessibilityRole="header">
            Stats
          </AppText>
          <Kuwi mood="stats" size={64} />
        </View>

        <Pressable onPress={() => router.push('/history')} accessibilityRole="button" style={{ minHeight: 48, justifyContent: 'center', padding: 12, backgroundColor: palette.card, borderRadius: 16 }}>
          <AppText variant="label">View and edit expense history →</AppText>
        </Pressable>
        <Segmented
          options={RANGES.map((r) => ({ id: r.id, label: r.label, accessibilityLabel: `Last ${r.long}` }))}
          value={rangeId}
          onChange={(id) => {
            setRangeId(id);
            setPicked(null);
          }}
        />

        {/* Total, like the Insights reference: one big number and how it moved */}
        <TourTarget id="stats-total">
        <EnterView style={{ backgroundColor: palette.card, borderRadius: 22, padding: 18, gap: 4, boxShadow: extrudedShadow('md') }}>
          <AppText variant="caption" tone="muted">
            Total spending · {short(stats.start)} to {short(stats.end)}
          </AppText>
          <AppText variant="display" numeric adjustsFontSizeToFit numberOfLines={1} style={{ width: '100%' }}>
            {formatPeso(stats.spent)}
          </AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginTop: 4 }}>
            <Delta pct={stats.change} />
            <AppText variant="caption" tone="muted">
              vs previous {range.long}
            </AppText>
          </View>
        </EnterView>
        </TourTarget>

        {/* Trends */}
        <Card title="Trends">
          {!stats.hasSpending ? (
            <Empty icon="bar-chart-outline" title="Not enough data yet" body="Log a few expenses on Home and your spending trend will show up here." />
          ) : (
            <View style={{ gap: 12 }}>
              <View accessibilityLiveRegion="polite">
                <AppText variant="caption" tone="muted">
                  {bucket.long}
                </AppText>
                <AppText variant="display" numeric adjustsFontSizeToFit numberOfLines={1} style={{ width: '100%', fontSize: 36, lineHeight: 42 }}>
                  {formatPeso(bucket.total)}
                </AppText>
              </View>
              <View
                style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: CHART_HEIGHT + 22 }}
                accessibilityRole="summary"
                accessibilityLabel={`Spending per ${unit}. ${stats.buckets.map((b) => `${b.long}: ${formatPeso(b.total)}`).join('. ')}`}
              >
                {average > 0 && (
                  <View
                    pointerEvents="none"
                    style={{ position: 'absolute', left: 0, right: 0, bottom: 22 + Math.round((average / max) * CHART_HEIGHT), borderTopWidth: 1.5, borderColor: palette.ink, borderStyle: 'dashed', opacity: 0.45 }}
                  />
                )}
                {stats.buckets.map((b, i) => {
                  const h = b.total > 0 ? Math.max(6, Math.round((b.total / max) * CHART_HEIGHT)) : 3;
                  const on = i === selected;
                  return (
                    <Pressable
                      key={b.start}
                      onPress={() => setPicked(i)}
                      accessibilityRole="button"
                      accessibilityLabel={`${b.long}, ${formatPeso(b.total)}`}
                      accessibilityState={{ selected: on }}
                      style={{ flex: 1, minWidth: 0, alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}
                    >
                      <View style={{ width: '100%', maxWidth: 40, height: CHART_HEIGHT, borderRadius: 10, backgroundColor: palette.base, justifyContent: 'flex-end', overflow: 'hidden' }}>
                        <View style={{ height: h, borderRadius: 10, backgroundColor: on ? palette.accent : '#9CCBE8' }} />
                      </View>
                      <AppText variant="caption" tone={on ? 'text' : 'muted'} numberOfLines={1} style={{ fontSize: 11, lineHeight: 18, marginTop: 4, fontWeight: on ? '700' : '500' }}>
                        {b.label}
                      </AppText>
                    </Pressable>
                  );
                })}
              </View>
              <AppText variant="caption" tone="muted">
                Dashed line: {formatPeso(average)} per {unit} on average · {stats.daysWithSpending} {stats.daysWithSpending === 1 ? 'day' : 'days'} with spending
              </AppText>
            </View>
          )}
        </Card>

        {/* This week by day */}
        <Card title="This week">
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {stats.week.map((d) => {
              const h = d.total > 0 ? Math.max(6, Math.round((d.total / weekMax) * WEEK_HEIGHT)) : 0;
              return (
                <Pressable
                  key={d.dateKey}
                  onPress={() => setPickedDay(d.dateKey === pickedDay ? null : d.dateKey)}
                  accessibilityRole="button"
                  accessibilityLabel={`${short(d.dateKey)}, ${formatPeso(d.total)}`}
                  accessibilityState={{ selected: d.dateKey === pickedDay }}
                  style={{ flex: 1, minWidth: 0, alignItems: 'center', gap: 8, opacity: pickedDay && pickedDay !== d.dateKey ? 0.55 : 1 }}
                >
                  <View style={{ width: '100%', maxWidth: 28, height: WEEK_HEIGHT, borderRadius: 14, backgroundColor: palette.base, justifyContent: 'flex-end', overflow: 'hidden', opacity: d.future ? 0.5 : 1 }}>
                    <View style={{ height: h, borderRadius: 14, backgroundColor: palette.amber }} />
                  </View>
                  <View style={{ minWidth: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: d.isToday ? palette.ink : 'transparent' }}>
                    <AppText variant="caption" style={{ color: d.isToday ? palette.base : palette.inkSoft, fontWeight: d.isToday ? '700' : '500' }}>
                      {d.letter}
                    </AppText>
                  </View>
                </Pressable>
              );
            })}
          </View>
          <AppText variant="caption" tone="muted" accessibilityLiveRegion="polite">
            {pickedDay
              ? `${short(pickedDay)}: ${formatPeso(stats.week.find((d) => d.dateKey === pickedDay)?.total ?? 0)} spent.`
              : weekTotal > 0
                ? `${formatPeso(weekTotal)} so far this week. Tap a day for details.`
                : 'Nothing logged this week yet.'}
          </AppText>
        </Card>

        {/* Categories */}
        <Card title="Categories">
          {!stats.hasSpending ? (
            <Empty icon="pie-chart-outline" title="No spending in this range" body="Pick a longer range, or log an expense to see where your money goes." />
          ) : (
            <View style={{ gap: 14 }}>
              <View style={{ flexDirection: 'row', height: 18, gap: 3 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                {stats.categories.map((c) => (
                  <View key={c.id} style={{ flex: Math.max(c.share, 0.02), borderRadius: 9, backgroundColor: categoryInfo(c.id).color }} />
                ))}
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                {stats.categories.map((c) => {
                  const info = categoryInfo(c.id);
                  const pct = Math.round(c.share * 100);
                  return (
                    <View
                      key={c.id}
                      accessible
                      accessibilityLabel={`${info.label}, ${formatPeso(c.total)}, ${pct} percent of spending`}
                      style={{ flexGrow: 1, flexBasis: '45%', minWidth: 130, padding: 12, gap: 8, borderRadius: 18, backgroundColor: palette.base, borderWidth: 1, borderColor: palette.line }}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: info.color }} />
                        <Ionicons name={info.icon} size={16} color={palette.ink} />
                        <AppText variant="caption" numberOfLines={2} style={{ flex: 1, color: palette.ink }}>
                          {info.label}
                        </AppText>
                      </View>
                      <AppText variant="heading" numeric adjustsFontSizeToFit numberOfLines={1}>
                        {formatPeso(c.total)}
                      </AppText>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <AppText variant="caption" tone="muted" numeric>
                          {pct}%
                        </AppText>
                        <Delta pct={percentChange(c.total, c.previous)} small />
                      </View>
                    </View>
                  );
                })}
              </View>
              {stats.categories.some((c) => c.id === 'other') && (
                <AppText variant="caption" tone="muted">
                  Other includes older entries logged before categories existed.
                </AppText>
              )}
            </View>
          )}
        </Card>

        {/* Allowance & Expenses Overview */}
        <Card title="Allowance & Expenses">
          {!stats.hasReceived ? (
            <View style={{ gap: 12 }}>
              <Empty
                icon="wallet-outline"
                title="No allowance recorded"
                body={`Record the money you receive in Wallet to compare it with what you spend${stats.hasSpending ? ` (${formatPeso(stats.spent)} spent in this range)` : ''}.`}
              />
              <Pressable
                onPress={() => router.replace('/wallet')}
                accessibilityRole="button"
                accessibilityLabel="Open Wallet to record money received"
                style={{ minHeight: layout.minTouchTarget, alignItems: 'center', justifyContent: 'center', borderRadius: 16, backgroundColor: palette.accentSoft }}
              >
                <AppText variant="label" style={{ color: palette.accent }}>
                  Go to Wallet
                </AppText>
              </Pressable>
            </View>
          ) : (
            <View style={{ gap: 14 }}>
              <Bar label="Received" value={stats.received} max={Math.max(stats.received, stats.spent)} color={palette.teal} />
              <Bar label="Spent" value={stats.spent} max={Math.max(stats.received, stats.spent)} color={palette.accent} />
              <View style={{ height: 1, backgroundColor: palette.line }} />
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }} accessibilityLiveRegion="polite">
                <AppText variant="label" style={{ flex: 1 }}>
                  {stats.balance >= 0 ? 'Left from what you received' : 'Spent more than you recorded'}
                </AppText>
                <AppText variant="heading" numeric numberOfLines={1} adjustsFontSizeToFit style={{ maxWidth: '45%', flexShrink: 1, color: stats.balance >= 0 ? palette.teal : palette.red }}>
                  {formatPeso(Math.abs(stats.balance))}
                </AppText>
              </View>
              {stats.balance < 0 && (
                <AppText variant="caption" tone="muted">
                  You may have money from before this range that is not recorded in Wallet.
                </AppText>
              )}
            </View>
          )}
        </Card>
        {stats.hasSpending && (
          <View style={{ gap: 10 }}>
            <AppText variant="label" tone="muted" style={{ paddingLeft: 6 }} accessibilityRole="header">
              Summary
            </AppText>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              <Tile label="Daily avg" value={formatPeso(Math.round(stats.spent / Math.max(1, stats.daysWithSpending)))} sub={`${stats.daysWithSpending} ${stats.daysWithSpending === 1 ? 'day' : 'days'} active`} icon="calendar-outline" accent />
              <Tile label="Top day" value={formatPeso(stats.biggestDay?.total ?? 0)} sub={stats.biggestDay ? short(stats.biggestDay.dateKey) : ''} icon="trending-up-outline" />
              <Tile label="Purchases" value={String(transactions)} sub={`in ${range.long}`} icon="receipt-outline" />
              <Tile label="Per item" value={formatPeso(Math.round(stats.spent / Math.max(1, transactions)))} sub="on average" icon="pricetag-outline" />
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
    </TabTransition>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  const palette = usePalette();
  return (
    <EnterView style={{ backgroundColor: palette.card, borderRadius: 22, padding: 18, gap: 14, boxShadow: extrudedShadow('md') }}>
      <AppText variant="heading" accessibilityRole="header">
        {title}
      </AppText>
      {children}
    </EnterView>
  );
}

function Empty({ icon, title, body }: { icon: React.ComponentProps<typeof Ionicons>['name']; title: string; body: string }) {
  const palette = usePalette();
  return (
    <View style={{ alignItems: 'center', gap: 6, paddingVertical: 8 }}>
      <Ionicons name={icon} size={28} color={palette.inkSoft} />
      <AppText variant="label" style={{ textAlign: 'center' }}>{title}</AppText>
      <AppText variant="caption" tone="muted" style={{ textAlign: 'center' }}>
        {body}
      </AppText>
    </View>
  );
}

function Bar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const palette = usePalette();
  const pct = max > 0 ? Math.min(100, Math.max(value > 0 ? 2 : 0, Math.round((value / max) * 100))) : 0;
  return (
    <View style={{ gap: 6 }} accessible accessibilityLabel={`${label}, ${formatPeso(value)}`}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <AppText variant="label" style={{ flex: 1 }}>{label}</AppText>
        <AppText variant="label" numeric numberOfLines={1} adjustsFontSizeToFit style={{ maxWidth: '60%', flexShrink: 1 }}>
          {formatPeso(value)}
        </AppText>
      </View>
      <View style={{ height: 12, borderRadius: 6, backgroundColor: palette.base, overflow: 'hidden' }}>
        <View style={{ width: `${pct}%` as DimensionValue, height: '100%', borderRadius: 6, backgroundColor: color }} />
      </View>
    </View>
  );
}

/** Change vs the previous range. Arrow and words carry the meaning, color only reinforces it. Spending up is red, like the reference. */
function Delta({ pct, small }: { pct: number | null; small?: boolean }) {
  const palette = usePalette();
  if (pct === null) {
    return small ? null : (
      <View style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: palette.base }}>
        <AppText variant="caption" tone="muted">
          No earlier data
        </AppText>
      </View>
    );
  }
  const up = pct > 0;
  const color = pct === 0 ? palette.inkSoft : up ? palette.red : palette.teal;
  const text = pct === 0 ? 'No change' : `${up ? '↑' : '↓'} ${Math.abs(pct)}%`;
  return (
    <View
      accessible
      accessibilityLabel={pct === 0 ? 'No change' : `${up ? 'Up' : 'Down'} ${Math.abs(pct)} percent`}
      style={{ paddingHorizontal: small ? 0 : 10, paddingVertical: small ? 0 : 4, borderRadius: 999, backgroundColor: small ? 'transparent' : palette.base }}
    >
      <AppText variant="caption" style={{ color, fontWeight: '700' }}>
        {text}
      </AppText>
    </View>
  );
}

function Tile({ label, value, sub, icon, accent }: { label: string; value: string; sub: string; icon: React.ComponentProps<typeof Ionicons>['name']; accent?: boolean }) {
  const palette = usePalette();
  const fg = accent ? palette.onAccent : palette.ink;
  const soft = accent ? palette.onAccent : palette.inkSoft;
  return (
    <View
      accessible
      accessibilityLabel={`${label}, ${value}, ${sub}`}
      style={{ flexGrow: 1, flexBasis: '45%', minWidth: 130, padding: 14, gap: 6, borderRadius: 20, backgroundColor: accent ? palette.accent : palette.card, boxShadow: accent ? undefined : extrudedShadow('sm') }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View style={{ width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: accent ? 'rgba(255,255,255,0.2)' : palette.base }}>
          <Ionicons name={icon} size={15} color={fg} />
        </View>
        <AppText variant="caption" numberOfLines={1} style={{ flex: 1, color: soft }}>
          {label}
        </AppText>
      </View>
      <AppText variant="title" numeric adjustsFontSizeToFit numberOfLines={1} style={{ color: fg }}>
        {value}
      </AppText>
      <AppText variant="caption" numberOfLines={1} style={{ color: soft }}>
        {sub}
      </AppText>
    </View>
  );
}
