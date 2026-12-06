/**
 * layout.ts — repository for the day's time blocks and what fills them.
 * A block holds a subject through a timetable slot (slot.block_id), or is
 * marked "free" through a timetable_free row.
 */

import { randomUUID } from 'expo-crypto';

import { getDatabase } from '../client';
import { cellKey, formatClassDays, type Block, type BlockDraft, type BlockKind } from '../../lib/layout';
import { nowIso } from './update';

interface BlockRow {
  id: string;
  position: number;
  kind: BlockKind;
  start_time: string;
  end_time: string;
}

export interface LayoutData {
  blocks: Block[];
  /** cellKey(blockId, weekday) of every class the student marked free. */
  freeKeys: string[];
}

export async function listLayout(): Promise<LayoutData> {
  const db = getDatabase();
  const rows = await db.getAllAsync<BlockRow>(
    `SELECT id, position, kind, start_time, end_time FROM timetable_blocks
      WHERE deleted_at IS NULL ORDER BY position`,
  );
  const free = await db.getAllAsync<{ block_id: string; weekday: number }>(
    `SELECT block_id, weekday FROM timetable_free WHERE deleted_at IS NULL`,
  );
  return {
    blocks: rows.map((r) => ({ id: r.id, position: r.position, kind: r.kind, start: r.start_time, end: r.end_time })),
    freeKeys: free.map((f) => cellKey(f.block_id, f.weekday)),
  };
}

/** Soft-deletes the whole layout and everything attached to its blocks. */
async function wipeLayout(now: string): Promise<void> {
  const db = getDatabase();
  const stamp = [now, now];
  await db.runAsync(`UPDATE timetable_free SET deleted_at = ?, updated_at = ?, dirty = 1 WHERE deleted_at IS NULL`, stamp);
  await db.runAsync(
    `UPDATE timetable_slots SET deleted_at = ?, updated_at = ?, dirty = 1
      WHERE block_id IS NOT NULL AND deleted_at IS NULL`,
    stamp,
  );
  await db.runAsync(`UPDATE timetable_blocks SET deleted_at = ?, updated_at = ?, dirty = 1 WHERE deleted_at IS NULL`, stamp);
}

/** Replaces any existing layout with `drafts` and records which weekdays have classes. */
export async function saveLayout(drafts: ReadonlyArray<BlockDraft>, classDays: ReadonlyArray<number>): Promise<void> {
  const db = getDatabase();
  const now = nowIso();
  await db.withTransactionAsync(async () => {
    await wipeLayout(now);
    for (const [position, draft] of drafts.entries()) {
      await db.runAsync(
        `INSERT INTO timetable_blocks (id, position, kind, start_time, end_time, created_at, updated_at, dirty)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
        [randomUUID(), position, draft.kind, draft.start, draft.end, now, now],
      );
    }
    await db.runAsync(
      `INSERT OR IGNORE INTO profile (id, target_pct, onboarded, updated_at, dirty) VALUES ('me', 75, 0, ?, 1)`,
      [now],
    );
    await db.runAsync(`UPDATE profile SET class_days = ?, updated_at = ?, dirty = 1 WHERE id = 'me'`, [formatClassDays(classDays), now]);
  });
}

export async function clearLayout(): Promise<void> {
  await wipeLayout(nowIso());
}

/** New times for some blocks; the classes sitting in them follow. */
export async function setBlockTimes(updates: ReadonlyArray<Pick<Block, 'id' | 'start' | 'end'>>): Promise<void> {
  const db = getDatabase();
  const now = nowIso();
  await db.withTransactionAsync(async () => {
    for (const u of updates) {
      await db.runAsync(`UPDATE timetable_blocks SET start_time = ?, end_time = ?, updated_at = ?, dirty = 1 WHERE id = ?`, [u.start, u.end, now, u.id]);
      await db.runAsync(
        `UPDATE timetable_slots SET start_time = ?, end_time = ?, updated_at = ?, dirty = 1
          WHERE block_id = ? AND deleted_at IS NULL`,
        [u.start, u.end, now, u.id],
      );
    }
  });
}

async function dropFree(blockId: string, weekday: number, now: string): Promise<void> {
  await getDatabase().runAsync(
    `UPDATE timetable_free SET deleted_at = ?, updated_at = ?, dirty = 1
      WHERE block_id = ? AND weekday = ? AND deleted_at IS NULL`,
    [now, now, blockId, weekday],
  );
}

async function dropSlot(blockId: string, weekday: number, now: string): Promise<void> {
  await getDatabase().runAsync(
    `UPDATE timetable_slots SET deleted_at = ?, updated_at = ?, dirty = 1
      WHERE block_id = ? AND weekday = ? AND deleted_at IS NULL`,
    [now, now, blockId, weekday],
  );
}

/** Puts a subject in a block on one weekday (replacing whatever was there). */
export async function assignSubject(blockId: string, weekday: number, subjectId: string): Promise<void> {
  const db = getDatabase();
  const now = nowIso();
  await db.withTransactionAsync(async () => {
    const block = await db.getFirstAsync<{ start_time: string; end_time: string }>(
      `SELECT start_time, end_time FROM timetable_blocks WHERE id = ? AND deleted_at IS NULL`,
      [blockId],
    );
    if (!block) throw new Error('That time block no longer exists.');
    await dropFree(blockId, weekday, now);
    const existing = await db.getFirstAsync<{ id: string }>(
      `SELECT id FROM timetable_slots WHERE block_id = ? AND weekday = ? AND deleted_at IS NULL`,
      [blockId, weekday],
    );
    if (existing) {
      await db.runAsync(`UPDATE timetable_slots SET subject_id = ?, updated_at = ?, dirty = 1 WHERE id = ?`, [subjectId, now, existing.id]);
      return;
    }
    await db.runAsync(
      `INSERT INTO timetable_slots (id, subject_id, weekday, start_time, end_time, block_id, created_at, updated_at, dirty)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [randomUUID(), subjectId, weekday, block.start_time, block.end_time, blockId, now, now],
    );
  });
}

/** Confirms the block is a free lecture on that weekday. */
export async function markFree(blockId: string, weekday: number): Promise<void> {
  const db = getDatabase();
  const now = nowIso();
  await db.withTransactionAsync(async () => {
    await dropSlot(blockId, weekday, now);
    const existing = await db.getFirstAsync<{ id: string }>(
      `SELECT id FROM timetable_free WHERE block_id = ? AND weekday = ? AND deleted_at IS NULL`,
      [blockId, weekday],
    );
    if (existing) return;
    await db.runAsync(
      `INSERT INTO timetable_free (id, block_id, weekday, created_at, updated_at, dirty) VALUES (?, ?, ?, ?, ?, 1)`,
      [randomUUID(), blockId, weekday, now, now],
    );
  });
}

/** Back to an empty block. Past attendance marks stay and keep counting. */
export async function clearCell(blockId: string, weekday: number): Promise<void> {
  const db = getDatabase();
  const now = nowIso();
  await db.withTransactionAsync(async () => {
    await dropSlot(blockId, weekday, now);
    await dropFree(blockId, weekday, now);
  });
}
