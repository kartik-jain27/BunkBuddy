/**
 * useSemesterReset.ts — what a semester reset would delete, and the reset itself.
 */

import { useCallback } from 'react';

import { getResetSummary, resetSemesterData, type ResetSummary } from '../db/repo/reset';
import { runWrite } from './runWrite';

export function useSemesterReset() {
  const loadSummary = useCallback((): Promise<ResetSummary> => getResetSummary(), []);
  const reset = useCallback(() => runWrite(() => resetSemesterData()), []);
  return { loadSummary, reset };
}
