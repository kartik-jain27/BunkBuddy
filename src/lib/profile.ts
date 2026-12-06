/**
 * profile.ts — small pure helpers for profile fields.
 */

export const MAX_NAME_LENGTH = 40;

/** Capital first letter on every word; the rest is left as typed ("mcDonald" → "McDonald"). */
export function capitalizeWords(name: string): string {
  return name.replace(/(^|\s)(\p{L})/gu, (_, space: string, letter: string) => space + letter.toUpperCase());
}

/** Trims, collapses spaces and capitalises each word. Empty means "no name" (null). */
export function normalizeName(raw: string): string | null {
  const cleaned = raw.replace(/\s+/g, ' ').trim().slice(0, MAX_NAME_LENGTH).trim();
  return cleaned.length === 0 ? null : capitalizeWords(cleaned);
}

/** The single letter shown in the header circle, or null when there is no name. */
export function avatarLetter(name: string | null | undefined): string | null {
  const first = name?.trim()[0];
  return first ? first.toUpperCase() : null;
}
