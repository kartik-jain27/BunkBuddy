/**
 * layout.ts — the day's time blocks (classes and lunch), shared by every day.
 * Pure: no React, no I/O. A block is only a time range; a subject is attached
 * to a block on a given weekday through a timetable slot (or marked "free").
 */

import { isValidTime, timeToMinutes } from './dates';
import type { Slot } from './timetable';

export type BlockKind = 'class' | 'lunch';

export interface Block {
  id: string;
  position: number;
  kind: BlockKind;
  /** 'HH:MM' 24-hour */
  start: string;
  end: string;
}

export type BlockDraft = Pick<Block, 'kind' | 'start' | 'end'>;

export const DEFAULT_CLASS_DAYS: ReadonlyArray<number> = [1, 2, 3, 4, 5];

const LAST_MINUTE = 23 * 60 + 59;

export function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export interface LayoutInput {
  before: number;
  after: number;
  firstStart: string;
  classMinutes: number;
  haltMinutes: number;
  lunchMinutes: number;
}

export type LayoutResult = { ok: true; blocks: BlockDraft[] } | { ok: false; message: string };

const isWhole = (n: number, min: number, max: number) => Number.isInteger(n) && n >= min && n <= max;

/**
 * Turns "classes before lunch / after lunch, first start, class length, halt,
 * lunch length" into time blocks. Lunch is only added when there are classes on
 * both sides of it and its length is above zero.
 */
export function buildLayout(input: LayoutInput): LayoutResult {
  const { before, after, firstStart, classMinutes, haltMinutes, lunchMinutes } = input;
  if (before + after < 1) return { ok: false, message: 'Add at least one class.' };
  if (!isValidTime(firstStart)) return { ok: false, message: 'Enter the first class start time, like 09:30.' };
  if (!isWhole(classMinutes, 1, 300)) return { ok: false, message: 'Enter how long a class lasts, in minutes.' };
  if (!isWhole(haltMinutes, 0, 120)) return { ok: false, message: 'The halt between classes must be 0 to 120 minutes.' };
  if (!isWhole(lunchMinutes, 0, 300)) return { ok: false, message: 'The lunch length must be 0 to 300 minutes.' };

  const blocks: BlockDraft[] = [];
  let t = timeToMinutes(firstStart);
  const addClasses = (count: number) => {
    for (let i = 0; i < count; i += 1) {
      blocks.push({ kind: 'class', start: minutesToTime(t), end: minutesToTime(t + classMinutes) });
      t += classMinutes;
      if (i < count - 1) t += haltMinutes;
    }
  };

  addClasses(before);
  if (before > 0 && after > 0) {
    if (lunchMinutes > 0) {
      blocks.push({ kind: 'lunch', start: minutesToTime(t), end: minutesToTime(t + lunchMinutes) });
      t += lunchMinutes;
    } else {
      t += haltMinutes;
    }
  }
  addClasses(after);

  if (t > LAST_MINUTE + 1) {
    return { ok: false, message: 'That day runs past midnight. Check the times.' };
  }
  return { ok: true, blocks };
}

/**
 * Change one block's times. With `moveRest`, every later block slides by the
 * same amount the end time moved. Returns null when a time is invalid or a
 * block would leave the day.
 */
export function retimeBlocks(blocks: ReadonlyArray<Block>, index: number, start: string, end: string, moveRest: boolean): Block[] | null {
  const current = blocks[index];
  if (!current || !isValidTime(start) || !isValidTime(end)) return null;
  if (timeToMinutes(end) <= timeToMinutes(start)) return null;
  const delta = moveRest ? timeToMinutes(end) - timeToMinutes(current.end) : 0;
  const next = blocks.map((block, i) => {
    if (i === index) return { ...block, start, end };
    if (i > index && delta !== 0) {
      const s = timeToMinutes(block.start) + delta;
      const e = timeToMinutes(block.end) + delta;
      if (s < 0 || e > LAST_MINUTE) return null;
      return { ...block, start: minutesToTime(s), end: minutesToTime(e) };
    }
    return block;
  });
  return next.every((b): b is Block => b !== null) ? next : null;
}

/** Blocks in `after` whose times differ from the same block in `before`. */
export function changedBlocks(before: ReadonlyArray<Block>, after: ReadonlyArray<Block>): Block[] {
  const old = new Map(before.map((b) => [b.id, b]));
  return after.filter((b) => {
    const o = old.get(b.id);
    return o !== undefined && (o.start !== b.start || o.end !== b.end);
  });
}

export type CellState =
  | { type: 'lunch' }
  | { type: 'subject'; slot: Slot }
  | { type: 'free' }
  | { type: 'empty' };

export interface DayBlock {
  block: Block;
  cell: CellState;
}

export const cellKey = (blockId: string, weekday: number) => `${blockId}:${weekday}`;

/** What each block holds on `weekday`, in block order. */
export function resolveDay(blocks: ReadonlyArray<Block>, slots: ReadonlyArray<Slot>, freeKeys: ReadonlySet<string>, weekday: number): DayBlock[] {
  const byBlock = new Map<string, Slot>();
  for (const slot of slots) if (slot.blockId && slot.weekday === weekday) byBlock.set(slot.blockId, slot);
  return [...blocks]
    .sort((a, b) => a.position - b.position)
    .map((block) => {
      if (block.kind === 'lunch') return { block, cell: { type: 'lunch' } };
      const slot = byBlock.get(block.id);
      if (slot) return { block, cell: { type: 'subject', slot } };
      if (freeKeys.has(cellKey(block.id, weekday))) return { block, cell: { type: 'free' } };
      return { block, cell: { type: 'empty' } };
    });
}

/** '1,2,3' → [1,2,3]. Anything unusable falls back to Monday–Friday. */
export function parseClassDays(text: string | null | undefined): number[] {
  const days = new Set<number>();
  for (const part of (text ?? '').split(',')) {
    const n = Number(part);
    if (Number.isInteger(n) && n >= 1 && n <= 7) days.add(n);
  }
  return days.size > 0 ? [...days].sort((a, b) => a - b) : [...DEFAULT_CLASS_DAYS];
}

export function formatClassDays(days: ReadonlyArray<number>): string {
  return [...new Set(days)].sort((a, b) => a - b).join(',');
}
