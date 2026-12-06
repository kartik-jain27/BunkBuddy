/**
 * input.ts — live formatting for date / time text fields (no native picker).
 * The student types digits; separators are inserted for them.
 */

import { isValidDateKey, isValidTime } from './dates';

const digitsOnly = (raw: string) => raw.replace(/\D/g, '');

/** '20261105' → '2026-11-05' (partial input is formatted as far as it goes). */
export function formatDateInput(raw: string): string {
  const d = digitsOnly(raw).slice(0, 8);
  if (d.length <= 4) return d;
  if (d.length <= 6) return `${d.slice(0, 4)}-${d.slice(4)}`;
  return `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)}`;
}

/** '0930' → '09:30'. */
export function formatTimeInput(raw: string): string {
  const d = digitsOnly(raw).slice(0, 4);
  return d.length <= 2 ? d : `${d.slice(0, 2)}:${d.slice(2)}`;
}

/** Returns the date key if the text is a complete valid date, else null. '' → null. */
export function readDateInput(text: string): string | null {
  return isValidDateKey(text) ? text : null;
}

/** Returns 'HH:MM' if complete and valid, else null. A lone hour like '9' is not accepted. */
export function readTimeInput(text: string): string | null {
  return isValidTime(text) ? text : null;
}
