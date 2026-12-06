/**
 * marking.ts — what happens when a student taps ✓ or ✗ on a class.
 *
 * Product rule (locked): tapping the already-active button removes the mark;
 * tapping the other button switches the status. Future dates cannot be marked.
 */

import type { AttendanceStatus } from './attendance';

export type MarkAction = { type: 'set'; status: AttendanceStatus } | { type: 'clear' };

export type TickCrossState = 'unmarked' | 'present' | 'absent';

export function nextMark(current: AttendanceStatus | null, tapped: AttendanceStatus): MarkAction {
  return current === tapped ? { type: 'clear' } : { type: 'set', status: tapped };
}

export function tickCrossState(status: AttendanceStatus | null | undefined): TickCrossState {
  return status === 'present' ? 'present' : status === 'absent' ? 'absent' : 'unmarked';
}

/** Date keys are 'YYYY-MM-DD', so plain string comparison is a correct date comparison. */
export function canMarkDate(dateKey: string, todayKey: string): boolean {
  return dateKey <= todayKey;
}
