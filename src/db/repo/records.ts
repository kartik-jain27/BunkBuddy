/**
 * records.ts — repository for marked classes.
 *
 * A row is one marked class. No row = the class does not exist for every
 * number in the app. Deletes are soft so they can sync and be undone.
 */

import { randomUUID } from 'expo-crypto';

import { getDatabase } from '../client';
import { mapRecordRow, type AttendanceRecordRow } from '../mappers';
import type { AttendanceRecord } from '../types';
import type { AttendanceStatus } from '../../lib/attendance';
import { nowIso, softDeleteRow, updateRow, type SqlValue } from './update';

export interface SetRecordInput {
  subjectId: string;
  slotId: string | null;
  date: string;
  status: AttendanceStatus;
}

const RECORD_COLUMNS = `
  id, subject_id, slot_id, date, status
`;

export async function listRecordsForDate(dateKey: string): Promise<AttendanceRecord[]> {
  const rows = await getDatabase().getAllAsync<AttendanceRecordRow>(
    `SELECT ${RECORD_COLUMNS} FROM attendance_records
      WHERE date = ? AND deleted_at IS NULL`,
    dateKey,
  );
  return rows.map(mapRecordRow);
}

export async function listRecordsForSubject(subjectId: string): Promise<AttendanceRecord[]> {
  const rows = await getDatabase().getAllAsync<AttendanceRecordRow>(
    `SELECT ${RECORD_COLUMNS} FROM attendance_records
      WHERE subject_id = ? AND deleted_at IS NULL
      ORDER BY date DESC, created_at DESC`,
    subjectId,
  );
  return rows.map(mapRecordRow);
}

/**
 * Upserts the live record for (slot, date) when slotId is set; otherwise
 * inserts an extra-class record. Tapping the active button again must call
 * clearRecord() instead.
 */
export async function setRecord(input: SetRecordInput): Promise<void> {
  const db = getDatabase();
  const now = nowIso();

  await db.runAsync(
    `INSERT INTO attendance_records
       (id, subject_id, slot_id, date, status, created_at, updated_at, dirty)
     VALUES (?, ?, ?, ?, ?, ?, ?, 1)
     ON CONFLICT(slot_id, date) WHERE slot_id IS NOT NULL AND deleted_at IS NULL
     DO UPDATE SET
       status = excluded.status,
       updated_at = excluded.updated_at,
       dirty = 1`,
    [randomUUID(), input.subjectId, input.slotId, input.date, input.status, now, now],
  );
}

/** Soft delete — "tap the active button again" (undo). */
export async function clearRecord(id: string): Promise<void> {
  await softDeleteRow('attendance_records', id);
}

/** Adds an extra class (no timetable slot). Returns the new record's id so the caller can undo it. */
export async function addExtraRecord(
  subjectId: string,
  date: string,
  status: AttendanceStatus,
): Promise<string> {
  const now = nowIso();
  const id = randomUUID();
  await getDatabase().runAsync(
    `INSERT INTO attendance_records
       (id, subject_id, slot_id, date, status, created_at, updated_at, dirty)
     VALUES (?, ?, NULL, ?, ?, ?, ?, 1)`,
    [id, subjectId, date, status, now, now],
  );
  return id;
}

export interface RecordPatch {
  status?: AttendanceStatus;
  /** Moving a record to another day detaches it from its timetable slot (it becomes an extra class). */
  date?: string;
}

export async function updateRecord(id: string, patch: RecordPatch): Promise<void> {
  const fields: Record<string, SqlValue | undefined> = {
    status: patch.status,
    date: patch.date,
    slot_id: patch.date === undefined ? undefined : null,
  };
  await updateRow('attendance_records', id, fields);
}

/** Soft-deletes the live mark for a timetable slot on a date (no-op when there is none). */
export async function clearSlotRecord(slotId: string, date: string): Promise<void> {
  const now = nowIso();
  await getDatabase().runAsync(
    `UPDATE attendance_records
        SET deleted_at = ?, updated_at = ?, dirty = 1
      WHERE slot_id = ? AND date = ? AND deleted_at IS NULL`,
    [now, now, slotId, date],
  );
}

/** Undo of a delete. Fails (unique index) only if the slot was re-marked meanwhile — callers catch that. */
export async function restoreRecord(id: string): Promise<void> {
  const now = nowIso();
  await getDatabase().runAsync(
    `UPDATE attendance_records
        SET deleted_at = NULL, updated_at = ?, dirty = 1
      WHERE id = ?`,
    [now, id],
  );
}
