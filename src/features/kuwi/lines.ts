import type { KuwiMood } from '@/components/ui/Kuwi';
import type { HeroTone } from '@/features/expenses/dashboard';

export type KuwiEvent =
  | { kind: 'logged'; tone: HeroTone; firstToday: boolean }
  | { kind: 'milestone'; days: number }
  | { kind: 'tap'; tone: HeroTone; streak: number; loggedToday: boolean }
  | { kind: 'refresh' };

export interface KuwiReaction {
  mood: KuwiMood;
  line: string;
}

const pick = <T,>(list: readonly T[], seed: number): T => list[Math.abs(Math.trunc(seed)) % list.length];

const LOGGED_OK = ['Got it. Nice and steady.', 'Logged! Every piso has a purpose.', 'Noted. You are right on track.', 'Saved. Checking in is the habit.'];
const LOGGED_LOW = ['Logged. Today is getting tight, so go gently.', 'Noted. Not much left for today.'];
const LOGGED_OVER = ['Logged. Tomorrow’s number will adjust, no stress.', 'Got it. Tracking it honestly is what counts.'];
const LOGGED_REST = ['Logged. Thanks for tracking it, even on a rest day.'];
const FIRST = ['First log today! Your streak is alive.', 'Great start. One log keeps the streak going.'];
const TAPS_OK = ['Hoo! You are doing fine today.', 'Tip: tap a tile to log in one touch.', 'Tip: press and hold a tile to change its price.', 'Tip: swipe a row left to delete it.'];
const TAPS_LOW = ['Money is getting low today. Maybe a cheaper snack?', 'You still have a little left. Pace yourself.'];
const TAPS_OVER = ['Over today’s number, but it is okay. Tomorrow adjusts.'];
const TAPS_REST = ['Zzz. Rest day. Nothing is set aside today.'];

/** What Kuwi says and feels. Never blames; the streak rewards logging, not spending less. `seed` rotates the wording. */
export function kuwiReaction(event: KuwiEvent, seed = 0): KuwiReaction {
  switch (event.kind) {
    case 'milestone':
      return { mood: 'celebrate', line: `${event.days} days of checking in! I am so proud of you.` };
    case 'refresh':
      return { mood: 'wave', line: 'All up to date!' };
    case 'logged': {
      if (event.firstToday && (event.tone === 'ok' || event.tone === 'low')) return { mood: 'happy', line: pick(FIRST, seed) };
      switch (event.tone) {
        case 'over':
          return { mood: 'worry', line: pick(LOGGED_OVER, seed) };
        case 'critical':
        case 'low':
          return { mood: 'worry', line: pick(LOGGED_LOW, seed) };
        case 'rest':
        case 'inactive':
          return { mood: 'happy', line: pick(LOGGED_REST, seed) };
        default:
          return { mood: 'happy', line: pick(LOGGED_OK, seed) };
      }
    }
    case 'tap': {
      switch (event.tone) {
        case 'over':
          return { mood: 'worry', line: pick(TAPS_OVER, seed) };
        case 'critical':
        case 'low':
          return { mood: 'worry', line: pick(TAPS_LOW, seed) };
        case 'rest':
          return { mood: 'sleep', line: pick(TAPS_REST, seed) };
        case 'inactive':
          return { mood: 'sleep', line: 'Set up your allowance and I will help you track it.' };
        default:
          if (!event.loggedToday && event.streak > 0) return { mood: 'wave', line: `${event.streak}-day streak! Log something today to keep it.` };
          return { mood: 'happy', line: pick(TAPS_OK, seed) };
      }
    }
  }
}
