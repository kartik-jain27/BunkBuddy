/**
 * taskLabels.ts — the short words shown on task rows. Pure; "today" is passed in.
 */

import { parseDateKey } from './dates';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

const MS_PER_DAY = 86_400_000;

/** Whole days from `fromKey` to `toKey` (negative when `toKey` is earlier). */
export function dayDiff(fromKey: string, toKey: string): number {
  return Math.round((parseDateKey(toKey).getTime() - parseDateKey(fromKey).getTime()) / MS_PER_DAY);
}

export interface DueLabel {
  text: string;
  overdue: boolean;
}

export function dueLabel(dueDate: string, todayKey: string): DueLabel {
  const diff = dayDiff(todayKey, dueDate);
  if (diff < 0) return { text: `Overdue ${-diff}d`, overdue: true };
  if (diff === 0) return { text: 'Today', overdue: false };
  if (diff === 1) return { text: 'Tomorrow', overdue: false };
  const d = parseDateKey(dueDate);
  return { text: `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`, overdue: false };
}

export function pendingSummary(count: number): string {
  if (count === 0) return 'All caught up';
  return count === 1 ? '1 task to do' : `${count} tasks to do`;
}
