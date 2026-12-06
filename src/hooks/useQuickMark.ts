/**
 * useQuickMark.ts — the ✓ / ✗ / ↶ on a subject card (Home).
 *
 * ✓ or ✗ marks the subject's earliest unmarked class today; if it has none,
 * an extra class is added for today. ↶ removes the subject's latest mark.
 */

import { useCallback } from 'react';

import { clearRecord, listRecordsForSubject, restoreRecord } from '../db/repo/records';
import type { AttendanceStatus } from '../lib/attendance';
import { pickQuickMarkTarget } from '../lib/day';
import { runWrite, type Undoable } from './runWrite';
import { useDay } from './useDay';
import { useTodayKey } from './useTodayKey';

export interface UseQuickMarkResult {
  quickMark: (subjectId: string, status: AttendanceStatus) => Promise<Undoable>;
  /** null when the subject has no marks to remove. */
  undoLatest: (subjectId: string) => Promise<Undoable | null>;
}

export function useQuickMark(): UseQuickMarkResult {
  const todayKey = useTodayKey();
  const { rows, mark, addExtra } = useDay(todayKey);

  const quickMark = useCallback(
    async (subjectId: string, status: AttendanceStatus): Promise<Undoable> => {
      const target = pickQuickMarkTarget(subjectId, rows);
      return target ? mark(target, status) : addExtra(subjectId, status);
    },
    [rows, mark, addExtra],
  );

  const undoLatest = useCallback(async (subjectId: string): Promise<Undoable | null> => {
    const [latest] = await listRecordsForSubject(subjectId);
    if (!latest) return null;
    await runWrite(() => clearRecord(latest.id));
    return {
      message: 'Latest mark removed.',
      undo: async () => {
        try {
          await runWrite(() => restoreRecord(latest.id));
        } catch {
          // The class was marked again in the meantime; keep the newer mark.
        }
      },
    };
  }, []);

  return { quickMark, undoLatest };
}
