/**
 * day.ts — everything shown for one calendar day: the timetable classes that
 * fall on it plus any extra / orphaned records, each with its mark (if any).
 */

import type { AttendanceStatus } from './attendance';
import { isoWeekday, parseDateKey, timeToMinutes } from './dates';
import type { Slot } from './timetable';

export interface DayRecord {
  id: string;
  subjectId: string;
  slotId: string | null;
  date: string;
  status: AttendanceStatus;
}

export interface DayRow {
  /** Stable React key. */
  key: string;
  /** The timetable slot, or null for an extra class (or one whose slot was deleted). */
  slot: Slot | null;
  subjectId: string;
  record: DayRecord | null;
}

/**
 * Rows for `dateKey`: timetable slots first (earliest first), then records that
 * have no slot on this day (extra classes, or classes whose slot was later
 * deleted — they keep counting, so they stay visible).
 */
export function buildDayRows(
  slots: ReadonlyArray<Slot>,
  records: ReadonlyArray<DayRecord>,
  dateKey: string,
): DayRow[] {
  const weekday = isoWeekday(parseDateKey(dateKey));
  const todays = slots
    .filter((s) => s.weekday === weekday)
    .sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start) || a.id.localeCompare(b.id));

  const dayRecords = records.filter((r) => r.date === dateKey);
  const bySlot = new Map<string, DayRecord>();
  for (const r of dayRecords) if (r.slotId) bySlot.set(r.slotId, r);

  const rows: DayRow[] = todays.map((slot) => ({
    key: `slot:${slot.id}`,
    slot,
    subjectId: slot.subjectId,
    record: bySlot.get(slot.id) ?? null,
  }));

  const slotIds = new Set(todays.map((s) => s.id));
  for (const r of dayRecords) {
    if (r.slotId && slotIds.has(r.slotId)) continue;
    rows.push({ key: `rec:${r.id}`, slot: null, subjectId: r.subjectId, record: r });
  }
  return rows;
}

/**
 * Where a subject card's quick ✓/✗ should land: the subject's earliest
 * unmarked class today, or null (→ the caller adds an extra class).
 */
export function pickQuickMarkTarget(subjectId: string, rows: ReadonlyArray<DayRow>): DayRow | null {
  return rows.find((r) => r.subjectId === subjectId && r.slot !== null && r.record === null) ?? null;
}

export type ClassPhase = 'upcoming' | 'active' | 'finished';

/** Time-of-day status of a class on `dateKey`, given the current moment. */
export function classPhase(slot: Pick<Slot, 'start' | 'end'>, dateKey: string, now: Date): ClassPhase {
  const todayKey = `${String(now.getFullYear()).padStart(4, '0')}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  if (dateKey > todayKey) return 'upcoming';
  if (dateKey < todayKey) return 'finished';
  const minutes = now.getHours() * 60 + now.getMinutes();
  if (minutes < timeToMinutes(slot.start)) return 'upcoming';
  if (minutes >= timeToMinutes(slot.end)) return 'finished';
  return 'active';
}
