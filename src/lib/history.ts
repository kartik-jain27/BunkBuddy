/**
 * history.ts — grouping a subject's marks for the history list.
 */

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export interface MonthGroup<T extends { date: string }> {
  /** 'YYYY-MM' */
  key: string;
  /** 'November 2026' */
  label: string;
  /** Newest first. */
  records: T[];
}

/** Newest month first; within a month, newest day first (input order breaks ties). */
export function groupByMonth<T extends { date: string }>(records: ReadonlyArray<T>): MonthGroup<T>[] {
  const sorted = [...records].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const groups: MonthGroup<T>[] = [];
  for (const r of sorted) {
    const key = r.date.slice(0, 7);
    let group = groups[groups.length - 1];
    if (!group || group.key !== key) {
      const month = Number(key.slice(5, 7));
      group = { key, label: `${MONTHS[month - 1] ?? key} ${key.slice(0, 4)}`, records: [] };
      groups.push(group);
    }
    group.records.push(r);
  }
  return groups;
}
