/**
 * resetSummary.ts — the plain-language list shown before a semester reset.
 */

export interface ResetCounts {
  subjects: number;
  records: number;
  tasks: number;
  holidays: number;
  placements: number;
}

export function isEmptyReset(counts: ResetCounts): boolean {
  return Object.values(counts).every((n) => n === 0);
}

const noun = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function resetMessage(counts: ResetCounts): string {
  const lines = [
    noun(counts.subjects, 'subject', 'subjects'),
    noun(counts.records, 'marked class', 'marked classes'),
    noun(counts.tasks, 'task', 'tasks'),
    noun(counts.holidays, 'holiday', 'holidays'),
    noun(counts.placements, 'subject placement in your timetable', 'subject placements in your timetable'),
  ];
  return `This permanently deletes:\n${lines.map((l) => `• ${l}`).join('\n')}\n\nYour name, target and timetable structure (time blocks, class days and free lectures) stay. This can't be undone.`;
}
