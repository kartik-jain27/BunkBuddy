import type { Task } from './tasks';
import { buildTaskTabs, filterByTab, splitByDone, subjectForTab, tabOf, TAB_ALL, TAB_OTHER } from './taskTabs';

const task = (over: Partial<Task> & { id: string }): Task => ({
  title: 't',
  dueDate: null,
  subjectId: null,
  done: false,
  createdAt: '2026-11-01T10:00:00.000Z',
  doneAt: null,
  sortOrder: 0,
  ...over,
});

const subjects = [
  { id: 'a', name: 'DBMS' },
  { id: 'b', name: 'OS' },
  { id: 'c', name: 'Maths' },
];

describe('tabOf', () => {
  it('uses the subject id, or Other when there is none', () => {
    expect(tabOf(task({ id: '1', subjectId: 'a' }), subjects)).toBe('a');
    expect(tabOf(task({ id: '2' }), subjects)).toBe(TAB_OTHER);
  });
  it('treats a deleted subject as Other', () => {
    expect(tabOf(task({ id: '3', subjectId: 'gone' }), subjects)).toBe(TAB_OTHER);
  });
});

describe('buildTaskTabs', () => {
  it('shows All, only subjects that have tasks (in subject order), then Other', () => {
    const tasks = [task({ id: '1', subjectId: 'c' }), task({ id: '2', subjectId: 'a' }), task({ id: '3' })];
    expect(buildTaskTabs(tasks, subjects).map((t) => t.key)).toEqual([TAB_ALL, 'a', 'c', TAB_OTHER]);
  });
  it('omits Other when every task has a subject', () => {
    expect(buildTaskTabs([task({ id: '1', subjectId: 'a' })], subjects).map((t) => t.key)).toEqual([TAB_ALL, 'a']);
  });
  it('counts only pending tasks but keeps a subject whose tasks are all done', () => {
    const tasks = [task({ id: '1', subjectId: 'a', done: true }), task({ id: '2', subjectId: 'b' }), task({ id: '3', subjectId: 'b' })];
    const tabs = buildTaskTabs(tasks, subjects);
    expect(tabs.find((t) => t.key === 'a')?.pending).toBe(0);
    expect(tabs.find((t) => t.key === 'b')?.pending).toBe(2);
    expect(tabs[0].pending).toBe(2);
  });
  it('has just All when there are no tasks', () => {
    expect(buildTaskTabs([], subjects)).toEqual([{ key: TAB_ALL, label: 'All', pending: 0 }]);
  });
});

describe('filterByTab', () => {
  const tasks = [task({ id: '1', subjectId: 'a' }), task({ id: '2' }), task({ id: '3', subjectId: 'gone' })];
  it('returns everything for All', () => {
    expect(filterByTab(tasks, subjects, TAB_ALL)).toHaveLength(3);
  });
  it('returns one subject, or Other including orphaned tasks', () => {
    expect(filterByTab(tasks, subjects, 'a').map((t) => t.id)).toEqual(['1']);
    expect(filterByTab(tasks, subjects, TAB_OTHER).map((t) => t.id)).toEqual(['2', '3']);
  });
});

describe('splitByDone', () => {
  it('orders active tasks by sortOrder then creation, done tasks newest first', () => {
    const { active, done } = splitByDone([
      task({ id: 'x', sortOrder: 2 }),
      task({ id: 'y', sortOrder: 1 }),
      task({ id: 'z', sortOrder: 1, createdAt: '2026-11-02T00:00:00.000Z' }),
      task({ id: 'd1', done: true, doneAt: '2026-11-03T00:00:00.000Z' }),
      task({ id: 'd2', done: true, doneAt: '2026-11-04T00:00:00.000Z' }),
    ]);
    expect(active.map((t) => t.id)).toEqual(['y', 'z', 'x']);
    expect(done.map((t) => t.id)).toEqual(['d2', 'd1']);
  });
});

describe('subjectForTab', () => {
  it('only a subject tab gives a subject', () => {
    expect(subjectForTab('a')).toBe('a');
    expect(subjectForTab(TAB_ALL)).toBeNull();
    expect(subjectForTab(TAB_OTHER)).toBeNull();
  });
});
