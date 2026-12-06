import { buildLayout, changedBlocks, cellKey, formatClassDays, minutesToTime, parseClassDays, resolveDay, retimeBlocks, type Block } from './layout';
import type { Slot } from './timetable';

const base = { before: 4, after: 2, firstStart: '09:30', classMinutes: 50, haltMinutes: 5, lunchMinutes: 45 };

describe('minutesToTime', () => {
  it('pads hours and minutes', () => {
    expect(minutesToTime(9 * 60 + 5)).toBe('09:05');
  });
});

describe('buildLayout', () => {
  it('lays out 4 + lunch + 2 with halts between classes', () => {
    const result = buildLayout(base);
    if (!result.ok) throw new Error(result.message);
    expect(result.blocks.map((b) => `${b.kind[0]} ${b.start}-${b.end}`)).toEqual([
      'c 09:30-10:20',
      'c 10:25-11:15',
      'c 11:20-12:10',
      'c 12:15-13:05',
      'l 13:05-13:50',
      'c 13:50-14:40',
      'c 14:45-15:35',
    ]);
  });
  it('has no lunch when it is 0 or one side is empty', () => {
    const noLunch = buildLayout({ ...base, lunchMinutes: 0 });
    const oneSide = buildLayout({ ...base, after: 0 });
    if (!noLunch.ok || !oneSide.ok) throw new Error('should build');
    expect(noLunch.blocks.some((b) => b.kind === 'lunch')).toBe(false);
    expect(noLunch.blocks[4].start).toBe('13:10');
    expect(oneSide.blocks).toHaveLength(4);
  });
  it('allows a zero halt', () => {
    const result = buildLayout({ ...base, haltMinutes: 0, before: 2, after: 0 });
    if (!result.ok) throw new Error(result.message);
    expect(result.blocks[1].start).toBe('10:20');
  });
  it('explains bad input', () => {
    expect(buildLayout({ ...base, before: 0, after: 0 })).toEqual({ ok: false, message: 'Add at least one class.' });
    expect(buildLayout({ ...base, firstStart: '9:3' }).ok).toBe(false);
    expect(buildLayout({ ...base, classMinutes: 0 }).ok).toBe(false);
    expect(buildLayout({ ...base, haltMinutes: -1 }).ok).toBe(false);
  });
  it('rejects a day that runs past midnight', () => {
    expect(buildLayout({ ...base, firstStart: '22:00', before: 3, after: 0, classMinutes: 60 }).ok).toBe(false);
  });
});

const blocks: Block[] = [
  { id: 'a', position: 0, kind: 'class', start: '09:00', end: '10:00' },
  { id: 'l', position: 1, kind: 'lunch', start: '10:00', end: '10:45' },
  { id: 'b', position: 2, kind: 'class', start: '10:45', end: '11:45' },
];

describe('retimeBlocks', () => {
  it('changes only the one block', () => {
    const next = retimeBlocks(blocks, 0, '09:00', '10:10', false);
    expect(next?.map((b) => `${b.start}-${b.end}`)).toEqual(['09:00-10:10', '10:00-10:45', '10:45-11:45']);
  });
  it('moves the rest by how far the end moved', () => {
    const next = retimeBlocks(blocks, 0, '09:00', '10:10', true);
    expect(next?.map((b) => `${b.start}-${b.end}`)).toEqual(['09:00-10:10', '10:10-10:55', '10:55-11:55']);
  });
  it('can move the rest earlier', () => {
    const next = retimeBlocks(blocks, 0, '09:00', '09:50', true);
    expect(next?.[2].start).toBe('10:35');
  });
  it('refuses bad times or a day that leaves 24h', () => {
    expect(retimeBlocks(blocks, 0, '10:00', '09:00', false)).toBeNull();
    expect(retimeBlocks(blocks, 0, '9', '10:00', false)).toBeNull();
    expect(retimeBlocks(blocks, 0, '09:00', '23:00', true)).toBeNull();
  });
});

describe('changedBlocks', () => {
  it('lists only blocks whose times changed', () => {
    const next = retimeBlocks(blocks, 1, '10:00', '10:30', true) ?? [];
    expect(changedBlocks(blocks, next).map((b) => b.id)).toEqual(['l', 'b']);
  });
});

describe('resolveDay', () => {
  const slot: Slot = { id: 's1', subjectId: 'dbms', weekday: 1, start: '09:00', end: '10:00', blockId: 'a' };
  it('shows a subject, free, empty and lunch per block', () => {
    const free = new Set([cellKey('b', 1)]);
    const monday = resolveDay(blocks, [slot], free, 1);
    expect(monday.map((d) => d.cell.type)).toEqual(['subject', 'lunch', 'free']);
    const tuesday = resolveDay(blocks, [slot], free, 2);
    expect(tuesday.map((d) => d.cell.type)).toEqual(['empty', 'lunch', 'empty']);
  });
  it('orders by position', () => {
    expect(resolveDay([...blocks].reverse(), [], new Set(), 1).map((d) => d.block.id)).toEqual(['a', 'l', 'b']);
  });
});

describe('class days', () => {
  it('parses, sorts and falls back to Mon-Fri', () => {
    expect(parseClassDays('3,1,2,2')).toEqual([1, 2, 3]);
    expect(parseClassDays('')).toEqual([1, 2, 3, 4, 5]);
    expect(parseClassDays('x,9')).toEqual([1, 2, 3, 4, 5]);
    expect(formatClassDays([6, 1, 1])).toBe('1,6');
  });
});
