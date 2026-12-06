/**
 * reorder.ts — pure maths for drag-to-reorder lists. No React, no I/O.
 * `heights` are per-row heights in pixels (including the gap below each row).
 */

/** Which index the dragged row would land on after being dragged `dy` pixels. */
export function targetIndex(heights: ReadonlyArray<number>, from: number, dy: number): number {
  let to = from;
  let travelled = 0;
  if (dy > 0) {
    while (to + 1 < heights.length) {
      const h = heights[to + 1];
      if (dy > travelled + h / 2) {
        travelled += h;
        to += 1;
      } else break;
    }
  } else if (dy < 0) {
    while (to - 1 >= 0) {
      const h = heights[to - 1];
      if (-dy > travelled + h / 2) {
        travelled += h;
        to -= 1;
      } else break;
    }
  }
  return to;
}

/** How far a non-dragged row at `index` must slide to make room. */
export function shiftFor(index: number, from: number, to: number, draggedHeight: number): number {
  if (from < to && index > from && index <= to) return -draggedHeight;
  if (from > to && index >= to && index < from) return draggedHeight;
  return 0;
}

export function moveItem<T>(items: ReadonlyArray<T>, from: number, to: number): T[] {
  const next = [...items];
  const [moved] = next.splice(from, 1);
  if (moved === undefined) return next;
  next.splice(to, 0, moved);
  return next;
}

/**
 * Reordering inside a filtered view: the visible ids take the positions the
 * visible ids already occupied in the full list; hidden ids do not move.
 */
export function applyVisibleOrder(allIds: ReadonlyArray<string>, visibleOrder: ReadonlyArray<string>): string[] {
  const visible = new Set(visibleOrder);
  let k = 0;
  return allIds.map((id) => (visible.has(id) ? visibleOrder[k++] : id));
}

/** Sort `ids` by the order given in `order`; ids missing from `order` go last. */
export function sortByOrder<T extends { id: string }>(items: ReadonlyArray<T>, order: ReadonlyArray<string>): T[] {
  const rank = new Map(order.map((id, i) => [id, i]));
  return [...items].sort((a, b) => (rank.get(a.id) ?? order.length) - (rank.get(b.id) ?? order.length));
}
