/**
 * useTasks.ts — the assignment list plus its actions.
 */

import { useCallback } from 'react';

import {
  clearDoneTasks,
  createTask,
  deleteTask,
  listTasks,
  reorderTasks,
  restoreTask,
  toggleTask,
  updateTask,
  type TaskPatch,
} from '../db/repo/tasks';
import { normalizeTitle, type Task } from '../lib/tasks';
import { runWrite, type Undoable } from './runWrite';
import { useLiveQuery } from './useLiveQuery';

const NO_TASKS: Task[] = [];

export interface UseTasksResult {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  /** Returns null (and saves nothing) when the title is empty. */
  addTask: (rawTitle: string, dueDate: string | null, subjectId: string | null) => Promise<Task | null>;
  editTask: (id: string, patch: TaskPatch) => Promise<void>;
  toggle: (id: string) => Promise<void>;
  removeTask: (id: string) => Promise<Undoable>;
  clearDone: () => Promise<void>;
  /** Saves the full order, first id first. */
  reorder: (ids: ReadonlyArray<string>) => Promise<void>;
}

export function useTasks(): UseTasksResult {
  const query = useLiveQuery(listTasks, NO_TASKS, "Couldn't load your tasks.");

  const addTask = useCallback(
    async (rawTitle: string, dueDate: string | null, subjectId: string | null) => {
      const title = normalizeTitle(rawTitle);
      if (title === null) return null;
      return runWrite(() => createTask({ title, dueDate, subjectId }));
    },
    [],
  );

  const editTask = useCallback((id: string, patch: TaskPatch) => {
    const title = patch.title === undefined ? undefined : normalizeTitle(patch.title);
    if (title === null) return Promise.resolve();
    return runWrite(() => updateTask(id, { ...patch, title }));
  }, []);

  const toggle = useCallback((id: string) => runWrite(() => toggleTask(id)), []);

  const removeTask = useCallback(async (id: string): Promise<Undoable> => {
    await runWrite(() => deleteTask(id));
    return { message: 'Task deleted.', undo: () => runWrite(() => restoreTask(id)) };
  }, []);

  const clearDone = useCallback(() => runWrite(() => clearDoneTasks()), []);

  const reorder = useCallback((ids: ReadonlyArray<string>) => runWrite(() => reorderTasks(ids)), []);

  return { tasks: query.data, loading: query.loading, error: query.error, addTask, editTask, toggle, removeTask, clearDone, reorder };
}
