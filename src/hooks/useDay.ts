/**
 * useDay.ts — the classes of one calendar day with their marks, plus the
 * actions to mark, change, clear and undo them.
 *
 * Rules (locked): tap the active button again = remove the mark; the other
 * button = switch; no marking in the future. Every action returns an Undoable
 * so the screen can show "Undo" in a snackbar.
 */

import { useCallback, useMemo } from 'react';

import {
  addExtraRecord,
  clearRecord,
  clearSlotRecord,
  listRecordsForDate,
  restoreRecord,
  setRecord,
  updateRecord,
} from '../db/repo/records';
import type { AttendanceRecord } from '../db/types';
import type { AttendanceStatus } from '../lib/attendance';
import { toDateKey } from '../lib/dates';
import { buildDayRows, type DayRow } from '../lib/day';
import { canMarkDate, nextMark } from '../lib/marking';
import { runWrite, type Undoable } from './runWrite';
import { useLiveQuery } from './useLiveQuery';
import { useSubjects } from './useSubjects';
import { useTimetable } from './useTimetable';

const NO_RECORDS: AttendanceRecord[] = [];

export interface UseDayResult {
  rows: DayRow[];
  loading: boolean;
  error: string | null;
  mark: (row: DayRow, tapped: AttendanceStatus) => Promise<Undoable>;
  addExtra: (subjectId: string, status: AttendanceStatus) => Promise<Undoable>;
}

function assertNotFuture(dateKey: string): void {
  if (!canMarkDate(dateKey, toDateKey(new Date()))) {
    throw new RangeError("You can't mark a class that hasn't happened yet.");
  }
}

export function useDay(dateKey: string): UseDayResult {
  const { slots, loading: slotsLoading, error: slotsError } = useTimetable();
  const { loading: subjectsLoading } = useSubjects();
  const query = useLiveQuery(
    () => listRecordsForDate(dateKey),
    NO_RECORDS,
    "Couldn't load this day.",
    [dateKey],
  );

  const rows = useMemo(() => buildDayRows(slots, query.data, dateKey), [slots, query.data, dateKey]);

  const mark = useCallback(
    async (row: DayRow, tapped: AttendanceStatus): Promise<Undoable> => {
      assertNotFuture(dateKey);
      const previous = row.record?.status ?? null;
      const action = nextMark(previous, tapped);

      if (row.slot) {
        const slot = row.slot;
        const write = (status: AttendanceStatus | null) =>
          runWrite(() =>
            status === null
              ? clearSlotRecord(slot.id, dateKey)
              : setRecord({ subjectId: row.subjectId, slotId: slot.id, date: dateKey, status }),
          );
        await write(action.type === 'clear' ? null : action.status);
        return {
          message: action.type === 'clear' ? 'Mark removed.' : `Marked ${action.status}.`,
          undo: () => write(previous),
        };
      }

      // Extra class (or one whose timetable slot was deleted): it always has a record.
      const record = row.record;
      if (!record) throw new Error('This class has nothing to mark.');
      if (action.type === 'clear') {
        await runWrite(() => clearRecord(record.id));
        return { message: 'Mark removed.', undo: () => runWrite(() => restoreRecord(record.id)) };
      }
      await runWrite(() => updateRecord(record.id, { status: action.status }));
      return {
        message: `Marked ${action.status}.`,
        undo: () => runWrite(() => updateRecord(record.id, { status: record.status })),
      };
    },
    [dateKey],
  );

  const addExtra = useCallback(
    async (subjectId: string, status: AttendanceStatus): Promise<Undoable> => {
      assertNotFuture(dateKey);
      const id = await runWrite(() => addExtraRecord(subjectId, dateKey, status));
      return {
        message: `Extra class marked ${status}.`,
        undo: () => runWrite(() => clearRecord(id)),
      };
    },
    [dateKey],
  );

  return {
    rows,
    loading: query.loading || slotsLoading || subjectsLoading,
    error: query.error ?? slotsError,
    mark,
    addExtra,
  };
}
