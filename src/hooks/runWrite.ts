/**
 * runWrite.ts — wraps every database write so all screens refresh afterwards.
 *
 * The change signal fires even when the write throws, because a failed
 * multi-step write may still have changed some rows and the UI must re-read.
 */

import { notifyChange } from '../db/changes';

export async function runWrite<T>(action: () => Promise<T>): Promise<T> {
  try {
    return await action();
  } finally {
    notifyChange();
  }
}

/** A finished action that can be reversed (feeds the snackbar "Undo" button). */
export interface Undoable {
  message: string;
  undo: () => Promise<void>;
}
