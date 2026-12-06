/**
 * useTodayKey.ts — today's local 'YYYY-MM-DD', kept correct when the app stays
 * open past midnight or comes back to the foreground on a new day.
 */

import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { toDateKey } from '../lib/dates';

export function useTodayKey(): string {
  const [key, setKey] = useState(() => toDateKey(new Date()));

  useEffect(() => {
    const refresh = () => setKey(toDateKey(new Date()));
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    const timer = setInterval(refresh, 60_000);
    return () => {
      sub.remove();
      clearInterval(timer);
    };
  }, []);

  return key;
}
