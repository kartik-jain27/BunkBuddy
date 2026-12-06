import { buildDayRows, classPhase, pickQuickMarkTarget, type DayRecord } from './day';
import type { Slot } from './timetable';

// 2026-11-02 is a Monday (ISO weekday 1).
const MON = '2026-11-02';
const slot = (id: string, subjectId: string, weekday: number, start: string, end: string): Slot => ({
  id, subjectId, weekday, start, end, room: null,
});
const rec = (id: string, subjectId: string, slotId: string | null, date: string, status: 'present' | 'absent' = 'present'): DayRecord => ({
  id, subjectId, slotId, date, status,
});

describe('buildDayRows', () => {
  const slots = [
    slot('b', 'dbms', 1, '11:00', '12:00'),
    slot('a', 'net', 1, '09:00', '10:00'),
    slot('c', 'dbms', 2, '09:00', '10:00'), // Tuesday
  ];

  it('lists only that weekday\'s slots, earliest first', () => {
    const rows = buildDayRows(slots, [], MON);
    expect(rows.map((r) => r.slot?.id)).toEqual(['a', 'b']);
    expect(rows.every((r) => r.record === null)).toBe(true);
  });

  it('attaches the matching record to its slot', () => {
    const rows = buildDayRows(slots, [rec('r1', 'net', 'a', MON, 'absent')], MON);
    expect(rows[0].record?.status).toBe('absent');
    expect(rows[1].record).toBeNull();
  });

  it('ignores records from other dates', () => {
    const rows = buildDayRows(slots, [rec('r1', 'net', 'a', '2026-11-03')], MON);
    expect(rows[0].record).toBeNull();
  });

  it('keeps extra classes (no slot) after the timetable rows', () => {
    const rows = buildDayRows(slots, [rec('x', 'dbms', null, MON)], MON);
    expect(rows).toHaveLength(3);
    expect(rows[2]).toMatchObject({ slot: null, subjectId: 'dbms', key: 'rec:x' });
  });

  it('keeps a record whose slot was deleted or is on another weekday', () => {
    const rows = buildDayRows(slots, [rec('o', 'net', 'gone', MON)], MON);
    expect(rows[2]).toMatchObject({ slot: null, subjectId: 'net' });
  });

  it('is empty on a day with no classes and no records', () => {
    expect(buildDayRows(slots, [], '2026-11-08')).toEqual([]); // Sunday
  });
});

describe('pickQuickMarkTarget', () => {
  const slots = [slot('a', 'net', 1, '09:00', '10:00'), slot('b', 'net', 1, '14:00', '15:00')];
  it('picks the subject\'s earliest unmarked slot', () => {
    const rows = buildDayRows(slots, [], MON);
    expect(pickQuickMarkTarget('net', rows)?.slot?.id).toBe('a');
  });
  it('skips slots that are already marked', () => {
    const rows = buildDayRows(slots, [rec('r', 'net', 'a', MON)], MON);
    expect(pickQuickMarkTarget('net', rows)?.slot?.id).toBe('b');
  });
  it('returns null when everything is marked or the subject has no class today', () => {
    const rows = buildDayRows(slots, [rec('r', 'net', 'a', MON), rec('s', 'net', 'b', MON)], MON);
    expect(pickQuickMarkTarget('net', rows)).toBeNull();
    expect(pickQuickMarkTarget('other', rows)).toBeNull();
  });
});

describe('classPhase', () => {
  const s = { start: '09:00', end: '10:00' };
  const at = (h: number, m: number) => new Date(2026, 10, 2, h, m);
  it('is upcoming before the start, active during, finished from the end', () => {
    expect(classPhase(s, MON, at(8, 59))).toBe('upcoming');
    expect(classPhase(s, MON, at(9, 0))).toBe('active');
    expect(classPhase(s, MON, at(9, 59))).toBe('active');
    expect(classPhase(s, MON, at(10, 0))).toBe('finished');
  });
  it('treats other days by date alone', () => {
    expect(classPhase(s, '2026-11-01', at(9, 30))).toBe('finished');
    expect(classPhase(s, '2026-11-03', at(9, 30))).toBe('upcoming');
  });
});
