import type { KuwiMood } from '@/components/ui/Kuwi';

export interface TourStep {
  id: string;
  /** Screen to be on. */
  route: '/home' | '/streak' | '/wallet' | '/stats';
  /** Highlighted area, registered with <TourTarget id=...>. Null = no highlight (the last card). */
  target: string | null;
  title: string;
  body: string;
  mood: KuwiMood;
  /** The person has to do something to move on ('log' = log any expense). */
  task?: 'log';
}

export const TOUR_STEPS: TourStep[] = [
  {
    id: 'limit',
    route: '/home',
    target: 'hero',
    title: 'Your limit for today',
    body: 'This is how much you can spend today. Everything you log comes out of it.',
    mood: 'happy',
  },
  {
    id: 'log',
    route: '/home',
    target: 'quicklog',
    title: 'Try it: log an expense',
    body: 'Tap the glowing Jeepney tile. Tapped by mistake? You get 3 seconds to undo. Press and hold a tile to change its price.',
    mood: 'wave',
    task: 'log',
  },
  {
    id: 'streak',
    route: '/streak',
    target: 'streak-hero',
    title: 'Build a habit',
    body: 'Log something on each school day to grow your streak. Skip a day? That is okay, you simply start fresh.',
    mood: 'celebrate',
  },
  {
    id: 'wallet',
    route: '/wallet',
    target: 'wallet-hero',
    title: 'Keep track of your allowance',
    body: 'Record the money you receive here and see how much of it is left.',
    mood: 'saving',
  },
  {
    id: 'stats',
    route: '/stats',
    target: 'stats-total',
    title: 'See where it goes',
    body: 'Check your spending by week or month, and by category, to spot habits.',
    mood: 'stats',
  },
  {
    id: 'done',
    route: '/home',
    target: null,
    title: 'You are all set!',
    body: 'You are ready to start tracking with Kuwi. Tap a tile on Home to log your first expense.',
    mood: 'stretch',
  },
];
