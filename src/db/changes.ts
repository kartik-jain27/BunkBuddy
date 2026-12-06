/**
 * changes.ts — one shared "the data changed" signal.
 *
 * Every hook re-reads from SQLite when the version changes, so a mark made on
 * one screen shows up on every other screen immediately (no stale numbers).
 * Hooks call notifyChange() after each successful write (see runWrite).
 * Contains no SQL and no React.
 */

let version = 0;
const listeners = new Set<() => void>();

export function getChangeVersion(): number {
  return version;
}

export function subscribeChanges(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function notifyChange(): void {
  version += 1;
  for (const listener of [...listeners]) listener();
}
