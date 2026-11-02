import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Easing, Platform } from 'react-native';

/** Native driver is not available on web. */
export const useNative = Platform.OS !== 'web';

/** The only durations the app animates with (ms). */
export const MOTION = { instant: 100, fast: 150, base: 200, slow: 300 } as const;

/** Ease-out for things entering, ease-in for things leaving. No bounce, no overshoot. */
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeIn = Easing.bezier(0.7, 0, 0.84, 0);

/** True when the phone or browser asks for less motion. Starts false, then follows the setting. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let alive = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((v) => alive && setReduced(v));
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (v) => setReduced(v));
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);
  return reduced;
}

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Counts from the previous value to `target` with an ease-out. Starts from `from` on first render
 * (0 by default), so numbers roll up when a screen opens.
 */
export function useCountTo(target: number, ms: number = MOTION.slow, from = 0): number {
  const reduced = useReducedMotion();
  const [value, setValue] = useState(from);
  const current = useRef(from);

  useEffect(() => {
    const start = current.current;
    if (start === target) return;
    if (reduced) {
      current.current = target;
      setValue(target);
      return;
    }
    const t0 = Date.now();
    let raf = 0;
    const tick = () => {
      const t = Math.min(1, (Date.now() - t0) / ms);
      const next = start + (target - start) * easeOutCubic(t);
      current.current = next;
      setValue(next);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms, reduced]);

  return process.env.EXPO_PUBLIC_VIDEO_DEMO === '1' ? target : value;
}
