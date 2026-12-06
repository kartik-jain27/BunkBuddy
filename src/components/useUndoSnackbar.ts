/**
 * useUndoSnackbar.ts — one place that turns an Undoable (from the hooks) into
 * the standard "message · Undo" snackbar, and reports failures the same way.
 */

import { useCallback } from 'react';

import type { Undoable } from '../hooks/runWrite';
import { useSnackbar } from './Snackbar';

export function useUndoSnackbar() {
  const { show } = useSnackbar();

  const showError = useCallback(
    (message: string) => show({ message }),
    [show],
  );

  const showUndoable = useCallback(
    (result: Undoable) =>
      show({
        message: result.message,
        actionLabel: 'Undo',
        onAction: () => {
          result.undo().catch(() => show({ message: "Couldn't undo that. Try again." }));
        },
      }),
    [show],
  );

  return { showUndoable, showError };
}
