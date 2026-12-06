/**
 * useHolidays.ts — no-class days used by the semester-end projection.
 */

import { useCallback } from 'react';

import { addHoliday, listHolidays, removeHoliday } from '../db/repo/holidays';
import type { Holiday } from '../db/types';
import { runWrite, type Undoable } from './runWrite';
import { useLiveQuery } from './useLiveQuery';

const NO_HOLIDAYS: Holiday[] = [];

export interface UseHolidaysResult {
  holidays: Holiday[];
  loading: boolean;
  error: string | null;
  add: (date: string, label?: string | null) => Promise<void>;
  remove: (holiday: Holiday) => Promise<Undoable>;
}

export function useHolidays(): UseHolidaysResult {
  const query = useLiveQuery(listHolidays, NO_HOLIDAYS, "Couldn't load your holidays.");

  const add = useCallback(
    (date: string, label?: string | null) => runWrite(() => addHoliday(date, label)),
    [],
  );

  const remove = useCallback(async (holiday: Holiday): Promise<Undoable> => {
    await runWrite(() => removeHoliday(holiday.id));
    return {
      message: 'Holiday removed.',
      undo: () => runWrite(() => addHoliday(holiday.date, holiday.label)),
    };
  }, []);

  return { holidays: query.data, loading: query.loading, error: query.error, add, remove };
}
