import { usePalette } from '@/theme/usePalette';
import { router, usePathname } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Kuwi } from '@/components/ui/Kuwi';
import { TOUR_STEPS } from '@/features/tour/steps';
import { useExpenseStore } from '@/store/expenseStore';
import { useTutorialStore } from '@/store/tutorialStore';

import { Confetti } from './Confetti';
import { getTourTarget } from './TourTarget';

const DIM = 'rgba(16, 19, 25, 0.66)';
const PAD = 8;
const CARD_MARGIN = 16;

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * A guided tour over the real screens: dims everything except one area, with Kuwi explaining it.
 * Tap anywhere (or "Next") to move on. The last card celebrates with confetti.
 */
export function TourOverlay() {
  const palette = usePalette();
  const step = useTutorialStore((s) => s.step);
  const goTo = useTutorialStore((s) => s.goTo);
  const finish = useTutorialStore((s) => s.finishTour);
  const pathname = usePathname();
  const { height } = useWindowDimensions();
  const [rect, setRect] = useState<Rect | null>(null);
  const [ready, setReady] = useState(false);
  const seq = useRef(0);
  const expenseCount = useExpenseStore((s) => s.expenses.length);
  const newestId = useExpenseStore((s) => s.expenses[0]?.id);
  const removeExpense = useExpenseStore((s) => s.removeExpense);
  const startCount = useRef(0);
  const [taskDone, setTaskDone] = useState(false);

  const current = step !== null ? TOUR_STEPS[step] : null;
  const isTask = current?.task === 'log' && !taskDone;

  // Remember how many expenses there were when a task step opens.
  useEffect(() => {
    setTaskDone(false);
    startCount.current = useExpenseStore.getState().expenses.length;
  }, [step]);

  // The task is done when a new expense appears. It was practice, so it is removed, then the tour moves on.
  const taskTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (current?.task !== 'log' || taskDone || expenseCount <= startCount.current || !newestId) return;
    // Remove practice spending immediately. Only navigation waits for the celebration,
    // so skipping or leaving this step cannot cancel removal of the expense.
    removeExpense(newestId);
    setTaskDone(true);
    taskTimer.current = setTimeout(() => {
      goTo((step ?? 0) + 1);
    }, 1100);
  }, [expenseCount, newestId, current, taskDone, step, goTo, removeExpense]);
  // Leaving the step (or the tour) cancels a pending move.
  useEffect(
    () => () => {
      if (taskTimer.current) clearTimeout(taskTimer.current);
    },
    [step],
  );

  // Go to the step's screen, then find and measure what it points at.
  useEffect(() => {
    setRect(null);
    setReady(false);
    if (!current) return;
    const mine = ++seq.current;
    if (!pathname.startsWith(current.route)) router.replace(current.route);

    let tries = 0;
    const find = () => {
      if (mine !== seq.current) return;
      if (!current.target) {
        setReady(true);
        return;
      }
      const node = getTourTarget(current.target);
      if (node && pathname.startsWith(current.route)) {
        node.measureInWindow((x, y, w, h) => {
          if (mine !== seq.current) return;
          if (w > 0 && h > 0) {
            setRect({ x, y, w, h });
            setReady(true);
          } else if (tries++ < 30) setTimeout(find, 80);
        });
      } else if (tries++ < 30) setTimeout(find, 80);
      else setReady(true); // Target never showed up: still explain, without a spotlight.
    };
    const t = setTimeout(find, 350);
    return () => clearTimeout(t);
  }, [current, pathname]);

  if (!current || step === null) return null;

  const last = step === TOUR_STEPS.length - 1;
  const next = () => (last ? finish() : goTo(step + 1));
  const back = () => goTo(Math.max(0, step - 1));

  const spot = rect && { x: Math.max(0, rect.x - PAD), y: Math.max(0, rect.y - PAD), w: rect.w + PAD * 2, h: rect.h + PAD * 2 };
  const below = spot ? spot.y + spot.h / 2 < height / 2 : true;
  const cardPos = !spot
    ? { top: Math.max(80, height / 2 - 150) }
    : below
      ? { top: Math.min(spot.y + spot.h + CARD_MARGIN, height - 300) }
      : { bottom: Math.max(16, height - spot.y + CARD_MARGIN) };

  return (
    <View accessibilityViewIsModal pointerEvents="box-none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 1000, pointerEvents: 'box-none' }}>
      {/* Dim layers. In a task step the spotlight is left open so taps reach the app; otherwise it also advances. */}
      {spot ? (
        <>
          <Dim style={{ left: 0, right: 0, top: 0, height: spot.y }} onPress={isTask ? undefined : next} />
          <Dim style={{ left: 0, right: 0, top: spot.y + spot.h, bottom: 0 }} onPress={isTask ? undefined : next} />
          <Dim style={{ left: 0, width: spot.x, top: spot.y, height: spot.h }} onPress={isTask ? undefined : next} />
          <Dim style={{ left: spot.x + spot.w, right: 0, top: spot.y, height: spot.h }} onPress={isTask ? undefined : next} />
          {!isTask && <Dim style={{ left: spot.x, top: spot.y, width: spot.w, height: spot.h, backgroundColor: 'transparent' }} onPress={next} />}
          <View pointerEvents="none" style={{ position: 'absolute', left: spot.x, top: spot.y, width: spot.w, height: spot.h, borderRadius: 26, borderWidth: 2.5, borderColor: palette.white, pointerEvents: 'none' }} />
        </>
      ) : (
        <Dim style={{ left: 0, right: 0, top: 0, bottom: 0 }} onPress={next} />
      )}

      {ready && (
        <View pointerEvents="box-none" style={{ position: 'absolute', left: 16, right: 16, ...cardPos, alignItems: 'center', pointerEvents: 'box-none' }}>
          <View style={{ width: '100%', maxWidth: 480, backgroundColor: palette.card, borderRadius: 24, padding: 16, gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Kuwi mood={taskDone ? 'celebrate' : current.mood} size={64} still />
              <View style={{ flex: 1, gap: 4 }}>
                <AppText variant="heading" accessibilityRole="header">
                  {taskDone ? 'Nice tap!' : current.title}
                </AppText>
                <AppText variant="body" tone="muted" style={{ fontSize: 15, lineHeight: 21 }}>
                  {taskDone ? 'That was just practice, so I removed it from your log.' : current.body}
                </AppText>
              </View>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <View style={{ flexDirection: 'row', gap: 6 }} accessibilityLabel={`Step ${step + 1} of ${TOUR_STEPS.length}`}>
                {TOUR_STEPS.map((_, i) => (
                  <View key={i} style={{ width: i === step ? 18 : 7, height: 7, borderRadius: 4, backgroundColor: i === step ? palette.accent : palette.track }} />
                ))}
              </View>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {step > 0 && !last && (
                  <Pressable onPress={back} accessibilityRole="button" accessibilityLabel="Back" style={{ minHeight: 44, paddingHorizontal: 14, borderRadius: 22, justifyContent: 'center', backgroundColor: palette.base }}>
                    <AppText variant="label">Back</AppText>
                  </Pressable>
                )}
                <Pressable onPress={next} accessibilityRole="button" accessibilityLabel={last ? 'Finish' : isTask ? 'Skip this step' : 'Next'} style={{ minHeight: 44, paddingHorizontal: 20, borderRadius: 22, justifyContent: 'center', backgroundColor: isTask ? palette.base : palette.accent }}>
                  <AppText variant="label" tone={isTask ? 'text' : 'onAccent'}>
                    {last ? 'Finish' : isTask ? 'Skip this' : 'Next'}
                  </AppText>
                </Pressable>
              </View>
            </View>
          </View>
          <AppText variant="caption" style={{ color: palette.white, marginTop: 10 }}>
            {last ? 'Tap anywhere to finish' : isTask ? 'Do it for real, then we move on' : 'Tap anywhere to continue'}
          </AppText>
          {!last && (
            <Pressable onPress={finish} accessibilityRole="button" accessibilityLabel="Skip tour" hitSlop={8} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 12 }}>
              <AppText variant="label" style={{ color: palette.white, textDecorationLine: 'underline' }}>
                Skip tour
              </AppText>
            </Pressable>
          )}
        </View>
      )}

      {last && ready && <Confetti />}
    </View>
  );
}

function Dim({ style, onPress }: { style: object; onPress?: () => void }) {
  const base = { position: 'absolute', backgroundColor: DIM } as const;
  return onPress ? (
    <Pressable onPress={onPress} accessibilityLabel="Next" style={[base, style]} />
  ) : (
    <View style={[base, style]} />
  );
}
