/**
 * useSubjectRecords.ts — one subject's marks (newest first) for the history list.
 */

import { useCallback } from 'react';

import {
  addExtraRecord,
  clearRecord,
  listRecordsForSubject,
  restoreRecord,
  updateRecord,
  type RecordPatch,
} from '../db/repo/records';
import type { AttendanceRecord } from '../db/types';
import type { AttendanceStatus } from '../lib/attendance';
import { runWrite, type Undoable } from './runWrite';
import { useLiveQuery } from './useLiveQuery';

const NO_RECORDS: AttendanceRecord[] = [];

export interface UseSubjectRecordsResult {
  records: AttendanceRecord[];
  loading: boolean;
  error: string | null;
  updateRecord: (id: string, patch: RecordPatch) => Promise<void>;
  removeRecord: (id: string) => Promise<Undoable>;
  /** Adds a past class that was not in the timetable. */
  addPastRecord: (date: string, status: AttendanceStatus) => Promise<Undoable>;
}

export function useSubjectRecords(subjectId: string): UseSubjectRecordsResult {
  const query = useLiveQuery(
    () => listRecordsForSubject(subjectId),
    NO_RECORDS,
    "Couldn't load this subject's history.",
    [subjectId],
  );

  const update = useCallback(
    (id: string, patch: RecordPatch) => runWrite(() => updateRecord(id, patch)),
    [],
  );

  const removeRecord = useCallback(async (id: string): Promise<Undoable> => {
    await runWrite(() => clearRecord(id));
    return {
      message: 'Entry removed.',
      undo: async () => {
        try {
          await runWrite(() => restoreRecord(id));
        } catch {
          // Its timetable slot was marked again in the meantime; keep the newer mark.
        }
      },
    };
  }, []);

  const addPastRecord = useCallback(
    async (date: string, status: AttendanceStatus): Promise<Undoable> => {
      const id = await runWrite(() => addExtraRecord(subjectId, date, status));
      return { message: 'Entry added.', undo: () => runWrite(() => clearRecord(id)) };
    },
    [subjectId],
  );

  return {
    records: query.data,
    loading: query.loading,
    error: query.error,
    updateRecord: update,
    removeRecord,
    addPastRecord,
  };
}
