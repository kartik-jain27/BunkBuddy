/**
 * subjects.ts — validation and small helpers for the add / edit subject forms.
 */

export const SUBJECT_COLORS = [
  '#1C4A3B',
  '#255E4B',
  '#7248C4',
  '#98511D',
  '#B3261E',
  '#6B6862',
  '#2563EB',
  '#0F766E',
] as const;

export const MAX_SUBJECT_NAME_LENGTH = 60;

/** '' → 0 (opening balance is optional); digits only otherwise; null when unreadable. */
export function parseCount(text: string): number | null {
  const t = text.trim();
  if (t === '') return 0;
  if (!/^\d{1,5}$/.test(t)) return null;
  return Number(t);
}

export interface SubjectFormInput {
  name: string;
  presentText: string;
  totalText: string;
}

export type SubjectFormResult =
  | { ok: true; name: string; initialPresent: number; initialTotal: number }
  | { ok: false; error: string };

function cleanName(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim();
}

/**
 * @param otherNames names of the OTHER live subjects (exclude the one being edited)
 */
export function validateSubjectForm(
  input: SubjectFormInput,
  otherNames: ReadonlyArray<string>,
): SubjectFormResult {
  const name = cleanName(input.name);
  if (name === '') return { ok: false, error: 'Enter a subject name.' };
  if (name.length > MAX_SUBJECT_NAME_LENGTH) {
    return { ok: false, error: `Keep the name under ${MAX_SUBJECT_NAME_LENGTH} characters.` };
  }
  if (otherNames.some((n) => cleanName(n).toLowerCase() === name.toLowerCase())) {
    return { ok: false, error: `You already have a subject called ${name}.` };
  }
  const present = parseCount(input.presentText);
  const total = parseCount(input.totalText);
  if (present === null || total === null) {
    return { ok: false, error: 'Use whole numbers for attended and total.' };
  }
  if (present > total) return { ok: false, error: 'Attended cannot be more than total.' };
  return { ok: true, name, initialPresent: present, initialTotal: total };
}

/** The first palette colour not already used; wraps around when all are taken. */
export function pickColor(used: ReadonlyArray<string>): string {
  const free = SUBJECT_COLORS.find((c) => !used.includes(c));
  return free ?? SUBJECT_COLORS[used.length % SUBJECT_COLORS.length];
}

/** 'Data Structures C++' → 'DS'; single word → first two letters. */
export function initials(name: string): string {
  const words = cleanName(name).split(' ').filter(Boolean);
  if (words.length === 0) return '?';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export interface CountsEditInput {
  presentText: string;
  totalText: string;
  /** The subject as shown now: opening balance + derived counts. */
  current: { present: number; total: number; initialPresent: number; initialTotal: number };
}

export type CountsEditResult =
  | { ok: true; initialPresent: number; initialTotal: number }
  | { ok: false; error: string };

/**
 * The user types the numbers they want to SEE (attended / occurred). Marked
 * classes in the app still count, so the opening balance absorbs the difference.
 */
export function openingForVisibleCounts(input: CountsEditInput): CountsEditResult {
  if (input.presentText.trim() === '' || input.totalText.trim() === '') {
    return { ok: false, error: 'Enter both numbers.' };
  }
  const present = parseCount(input.presentText);
  const total = parseCount(input.totalText);
  if (present === null || total === null) {
    return { ok: false, error: 'Use whole numbers for attended and occurred.' };
  }
  if (present > total) return { ok: false, error: 'Attended cannot be more than occurred.' };
  const { current } = input;
  const markedPresent = current.present - current.initialPresent;
  const markedTotal = current.total - current.initialTotal;
  const initialPresent = present - markedPresent;
  const initialTotal = total - markedTotal;
  if (initialPresent < 0 || initialTotal < 0 || initialPresent > initialTotal) {
    return {
      ok: false,
      error: `${markedTotal} classes are already marked in the app. Remove some marks first, or use bigger numbers.`,
    };
  }
  return { ok: true, initialPresent, initialTotal };
}
