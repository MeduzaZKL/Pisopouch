import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import type { DateKey } from '@/types';

import { toDateKey } from './dates';

/** The current local day. Updates itself so a screen left open past midnight rolls over to the new day. */
export function useToday(): DateKey {
  const [today, setToday] = useState(() => toDateKey(new Date()));

  useEffect(() => {
    const refresh = () => setToday(toDateKey(new Date()));
    const interval = setInterval(refresh, 30_000);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, []);

  return today;
}
