/**
 * semester.ts — validating the semester range and preparing projection inputs.
 */

import { isValidDateKey } from './dates';

/** null = valid. Both dates are optional, but if one is set the other must be too. */
export function validateSemester(start: string | null, end: string | null): string | null {
  if (start === null && end === null) return null;
  if (start === null || end === null) return 'Set both the start and the end date.';
  if (!isValidDateKey(start)) return 'The start date is not a real date.';
  if (!isValidDateKey(end)) return 'The end date is not a real date.';
  if (end < start) return 'The end date must be after the start date.';
  return null;
}

/**
 * First day to count remaining classes from: tomorrow, because today's classes
 * are marked through the normal ✓/✗ flow. Returns null when the semester is
 * already over (nothing remains).
 */
export function projectionRange(
  todayKey: string,
  tomorrowKey: string,
  semesterEnd: string | null,
): { from: string; to: string } | null {
  if (!semesterEnd || semesterEnd < tomorrowKey) return null;
  return { from: todayKey < tomorrowKey ? tomorrowKey : todayKey, to: semesterEnd };
}
