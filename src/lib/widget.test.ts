import { buildWidgetSubjects, pageWidgetSubjects, parseWidgetMark, parseWidgetUndo, ringSvg } from './widget';

const maths = { id: 'a', name: 'Maths', present: 9, total: 10 };
const physics = { id: 'b', name: 'Physics', present: 0, total: 0 };

describe('buildWidgetSubjects', () => {
  it('shows each subject with the Today tab numbers', () => {
    expect(buildWidgetSubjects([maths, physics], 75)).toEqual([
      { id: 'a', name: 'Maths', total: 10, tone: 'safe', advice: '2 classes you can bunk', percent: '90%', fill: 90 },
      { id: 'b', name: 'Physics', total: 0, tone: 'none', advice: 'No classes yet', percent: '—', fill: 0 },
    ]);
  });

  it('flags a subject below target and never rounds the percentage up', () => {
    const [row] = buildWidgetSubjects([{ ...maths, present: 114, total: 163 }], 75);
    expect(row).toMatchObject({ tone: 'danger', advice: '33 classes to attend', percent: '69%' });
  });

  it('handles no subjects', () => {
    expect(buildWidgetSubjects([], 75)).toEqual([]);
  });
});

describe('ringSvg', () => {
  const colors = { track: '#111111', arc: '#222222', text: '#333333' };

  it('fills the circle by the percentage', () => {
    const svg = ringSvg({ percent: '50%', fill: 50 }, colors);
    expect(svg).toContain('stroke-dasharray="65.97 131.95"');
    expect(svg).toContain('>50%</text>');
  });

  it('draws only the empty track with no classes', () => {
    expect(ringSvg({ percent: '—', fill: 0 }, colors)).not.toContain('stroke-dasharray');
  });
});

describe('pageWidgetSubjects', () => {
  const size = { row: 60, padding: 16, footer: 32 };
  const many = buildWidgetSubjects(Array.from({ length: 7 }, (_, i) => ({ ...maths, id: String(i) })), 75);
  const ids = (page: number) => pageWidgetSubjects(many, 240, size, page).subjects.map((s) => s.id);

  it('needs no pages when everything fits', () => {
    expect(pageWidgetSubjects(many.slice(0, 3), 240, size, 0)).toMatchObject({ pages: 1, page: 0 });
  });

  it('pages through the rest and wraps around', () => {
    expect(pageWidgetSubjects(many, 240, size, 0).pages).toBe(3);
    expect(ids(0)).toEqual(['0', '1', '2']);
    expect(ids(2)).toEqual(['6']);
    expect(ids(3)).toEqual(['0', '1', '2']);
  });

  it('always shows at least one slab, even with none or a tiny widget', () => {
    expect(pageWidgetSubjects(many, 20, size, 0).subjects).toHaveLength(1);
    expect(pageWidgetSubjects([], 240, size, 5)).toEqual({ subjects: [], page: 0, pages: 1 });
  });
});

describe('widget tap data', () => {
  it('accepts a complete mark and rejects the rest', () => {
    const mark = { subjectId: 'a', tapped: 'absent', shownTotal: 10 };
    expect(parseWidgetMark(mark)).toEqual(mark);
    expect(parseWidgetMark({ ...mark, tapped: 'late' })).toBeNull();
    expect(parseWidgetMark({ subjectId: 'a', tapped: 'present' })).toBeNull();
    expect(parseWidgetMark(undefined)).toBeNull();
  });

  it('reads both kinds of undo', () => {
    expect(parseWidgetUndo({ recordId: 'r' })).toEqual({ recordId: 'r' });
    expect(parseWidgetUndo({ slotId: 's', date: '2026-12-07' })).toEqual({ slotId: 's', date: '2026-12-07' });
    expect(parseWidgetUndo({ slotId: 's' })).toBeNull();
    expect(parseWidgetUndo(undefined)).toBeNull();
  });
});
