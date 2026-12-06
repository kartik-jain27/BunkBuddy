/**
 * reset.ts — "Reset Semester Data": start the semester from scratch while
 * keeping the profile and the timetable structure (time blocks, class days,
 * free-lecture marks). Deletes are soft, like everywhere else.
 */

import { getDatabase } from '../client';
import { nowIso } from './update';

export interface ResetSummary {
  subjects: number;
  records: number;
  tasks: number;
  holidays: number;
  placements: number;
}

async function count(table: string): Promise<number> {
  const row = await getDatabase().getFirstAsync<{ n: number }>(`SELECT COUNT(*) AS n FROM ${table} WHERE deleted_at IS NULL`);
  return row?.n ?? 0;
}

export async function getResetSummary(): Promise<ResetSummary> {
  return {
    subjects: await count('subjects'),
    records: await count('attendance_records'),
    tasks: await count('tasks'),
    holidays: await count('holidays'),
    placements: await count('timetable_slots'),
  };
}

export async function resetSemesterData(): Promise<void> {
  const db = getDatabase();
  const now = nowIso();
  await db.withTransactionAsync(async () => {
    for (const table of ['attendance_records', 'timetable_slots', 'tasks', 'holidays', 'subjects']) {
      await db.runAsync(`UPDATE ${table} SET deleted_at = ?, updated_at = ?, dirty = 1 WHERE deleted_at IS NULL`, [now, now]);
    }
  });
}
