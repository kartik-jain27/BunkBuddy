/**
 * widget.ts — what the Today home-screen widget shows (one slab per subject,
 * with the Today tab numbers) and what a tap on it means.
 */

import { formatPercentage, percentage, type AttendanceStatus, type Counts } from './attendance';
import { cardStatus, type CardTone } from './cardStatus';

export interface WidgetSubject {
  id: string;
  name: string;
  total: number;
  /** How many classes can be skipped or must be attended. */
  advice: string;
  /** Text inside the circle. */
  percent: string;
  /** How much of the circle is filled, 0–100. */
  fill: number;
  tone: CardTone;
}

export interface WidgetMark {
  subjectId: string;
  tapped: AttendanceStatus;
  /** The class count the widget was showing when it was tapped. */
  shownTotal: number;
}

/** The one mark a widget tap added: a timetable class, or an extra class. */
export type WidgetUndo = { slotId: string; date: string } | { recordId: string };

export function buildWidgetSubjects(
  subjects: ReadonlyArray<Counts & { id: string; name: string }>,
  target: number,
): WidgetSubject[] {
  return subjects.map((subject) => {
    const status = cardStatus(subject, target);
    return {
      id: subject.id,
      name: subject.name,
      total: subject.total,
      advice: status.tone === 'none' ? 'No classes yet' : [status.value, status.label].filter((part) => part !== null).join(' '),
      percent: subject.total === 0 ? '—' : `${formatPercentage(subject, 0)}%`,
      fill: percentage(subject) ?? 0,
      tone: status.tone,
    };
  });
}

/** The attendance circle as an image; fills clockwise from 12 o'clock like the app's. */
export function ringSvg(
  { percent, fill }: Pick<WidgetSubject, 'percent' | 'fill'>,
  colors: { track: string; arc: string; text: string },
): string {
  const radius = 21;
  const around = 2 * Math.PI * radius;
  const circle = `cx="24" cy="24" r="${radius}" fill="none" stroke-width="5"`;
  const arc =
    fill > 0
      ? `<circle ${circle} stroke="${colors.arc}" stroke-dasharray="${((around * fill) / 100).toFixed(2)} ${around.toFixed(2)}" transform="rotate(-90 24 24)"/>`
      : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><circle ${circle} stroke="${colors.track}"/>${arc}<text x="24" y="28" text-anchor="middle" font-size="12" font-weight="bold" fill="${colors.text}">${percent}</text></svg>`;
}

export interface WidgetPage {
  subjects: WidgetSubject[];
  page: number;
  pages: number;
}

/**
 * The widget can't scroll, so it shows as many slabs as its height holds and
 * pages through the rest. Asking past the last page wraps to the first.
 */
export function pageWidgetSubjects(
  subjects: WidgetSubject[],
  height: number,
  size: { row: number; padding: number; footer: number },
  page: number,
): WidgetPage {
  const room = height - size.padding;
  const fits = (space: number) => Math.max(1, Math.floor(space / size.row));
  // The "More" button only takes up space when something is left over.
  const perPage = subjects.length <= fits(room) ? fits(room) : fits(room - size.footer);
  const pages = Math.max(1, Math.ceil(subjects.length / perPage));
  const current = Number.isInteger(page) && page >= 0 ? page % pages : 0;
  return { subjects: subjects.slice(current * perPage, (current + 1) * perPage), page: current, pages };
}

/** Validates the untyped data Android hands back with a ✓ / ✗ tap. */
export function parseWidgetMark(data: Record<string, unknown> | undefined): WidgetMark | null {
  if (!data) return null;
  const { subjectId, tapped, shownTotal } = data;
  if (typeof subjectId !== 'string' || typeof shownTotal !== 'number') return null;
  if (tapped !== 'present' && tapped !== 'absent') return null;
  return { subjectId, tapped, shownTotal };
}

export function parseWidgetUndo(data: Record<string, unknown> | undefined): WidgetUndo | null {
  if (!data) return null;
  const { slotId, date, recordId } = data;
  if (typeof recordId === 'string') return { recordId };
  return typeof slotId === 'string' && typeof date === 'string' ? { slotId, date } : null;
}
