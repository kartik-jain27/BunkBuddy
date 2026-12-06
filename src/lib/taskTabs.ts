/**
 * taskTabs.ts — the tab row on the Tasks screen: ALL, one tab per subject that
 * has tasks, and OTHER (tasks with no subject). Pure; no React, no I/O.
 */

import type { Task } from './tasks';

export const TAB_ALL = 'all';
export const TAB_OTHER = 'other';

export interface TaskTab {
  /** TAB_ALL, TAB_OTHER or a subject id. */
  key: string;
  label: string;
  /** Tasks in this tab that are not done. */
  pending: number;
}

interface SubjectRef {
  id: string;
  name: string;
}

/** The tab a task belongs to. A task whose subject no longer exists counts as Other. */
export function tabOf(task: Task, subjects: ReadonlyArray<SubjectRef>): string {
  if (task.subjectId === null) return TAB_OTHER;
  return subjects.some((s) => s.id === task.subjectId) ? task.subjectId : TAB_OTHER;
}

export function buildTaskTabs(tasks: ReadonlyArray<Task>, subjects: ReadonlyArray<SubjectRef>): TaskTab[] {
  const total = new Map<string, number>();
  const pending = new Map<string, number>();
  for (const task of tasks) {
    const key = tabOf(task, subjects);
    total.set(key, (total.get(key) ?? 0) + 1);
    if (!task.done) pending.set(key, (pending.get(key) ?? 0) + 1);
  }

  const tabs: TaskTab[] = [{ key: TAB_ALL, label: 'All', pending: tasks.filter((t) => !t.done).length }];
  for (const subject of subjects) {
    if (total.has(subject.id)) tabs.push({ key: subject.id, label: subject.name, pending: pending.get(subject.id) ?? 0 });
  }
  if (total.has(TAB_OTHER)) tabs.push({ key: TAB_OTHER, label: 'Other', pending: pending.get(TAB_OTHER) ?? 0 });
  return tabs;
}

export function filterByTab(tasks: ReadonlyArray<Task>, subjects: ReadonlyArray<SubjectRef>, tab: string): Task[] {
  if (tab === TAB_ALL) return [...tasks];
  return tasks.filter((task) => tabOf(task, subjects) === tab);
}

/** Active tasks in the student's order; done tasks newest first. */
export function splitByDone(tasks: ReadonlyArray<Task>): { active: Task[]; done: Task[] } {
  const active = tasks
    .filter((t) => !t.done)
    .sort((a, b) => a.sortOrder - b.sortOrder || (a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0));
  const done = tasks
    .filter((t) => t.done)
    .sort((a, b) => {
      const ad = a.doneAt ?? a.createdAt;
      const bd = b.doneAt ?? b.createdAt;
      return ad < bd ? 1 : ad > bd ? -1 : 0;
    });
  return { active, done };
}

/** Subject a new task should start with while `tab` is selected. */
export function subjectForTab(tab: string): string | null {
  return tab === TAB_ALL || tab === TAB_OTHER ? null : tab;
}
