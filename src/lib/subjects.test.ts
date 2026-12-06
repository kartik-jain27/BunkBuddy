import { initials, openingForVisibleCounts, parseCount, pickColor, SUBJECT_COLORS, validateSubjectForm } from './subjects';

describe('parseCount', () => {
  it('treats empty as 0 and reads whole numbers', () => {
    expect(parseCount('')).toBe(0);
    expect(parseCount('  ')).toBe(0);
    expect(parseCount('23')).toBe(23);
    expect(parseCount(' 7 ')).toBe(7);
  });
  it('rejects anything else', () => {
    expect(parseCount('-1')).toBeNull();
    expect(parseCount('2.5')).toBeNull();
    expect(parseCount('abc')).toBeNull();
    expect(parseCount('1e3')).toBeNull();
    expect(parseCount('123456')).toBeNull();
  });
});

describe('validateSubjectForm', () => {
  const ok = (name: string, p = '', t = '', others: string[] = []) =>
    validateSubjectForm({ name, presentText: p, totalText: t }, others);

  it('accepts a valid subject and cleans the name', () => {
    expect(ok('  Data   Structures ', '23', '29')).toEqual({
      ok: true, name: 'Data Structures', initialPresent: 23, initialTotal: 29,
    });
  });
  it('defaults the opening balance to 0/0', () => {
    expect(ok('DBMS')).toMatchObject({ ok: true, initialPresent: 0, initialTotal: 0 });
  });
  it('rejects an empty name', () => {
    expect(ok('   ')).toEqual({ ok: false, error: 'Enter a subject name.' });
  });
  it('rejects attended > total', () => {
    expect(ok('DBMS', '30', '29')).toMatchObject({ ok: false });
  });
  it('rejects non-numbers', () => {
    expect(ok('DBMS', 'x', '5')).toMatchObject({ ok: false });
  });
  it('rejects a duplicate name regardless of case or spacing', () => {
    expect(ok('dbms ', '', '', ['DBMS'])).toMatchObject({ ok: false });
    expect(ok('DBMS Lab', '', '', ['DBMS'])).toMatchObject({ ok: true });
  });
  it('rejects a very long name', () => {
    expect(ok('x'.repeat(61))).toMatchObject({ ok: false });
  });
});

describe('pickColor', () => {
  it('returns the first unused colour', () => {
    expect(pickColor([])).toBe(SUBJECT_COLORS[0]);
    expect(pickColor([SUBJECT_COLORS[0], SUBJECT_COLORS[1]])).toBe(SUBJECT_COLORS[2]);
  });
  it('wraps when every colour is taken', () => {
    expect(SUBJECT_COLORS).toContain(pickColor([...SUBJECT_COLORS]));
  });
});

describe('initials', () => {
  it('builds short labels', () => {
    expect(initials('Data Structures C++')).toBe('DS');
    expect(initials('DBMS')).toBe('DB');
    expect(initials('  ')).toBe('?');
  });
});

describe('openingForVisibleCounts', () => {
  // opening 20/30 + 4 marked (3 present, 1 absent) => shows 23/34
  const current = { present: 23, total: 34, initialPresent: 20, initialTotal: 30 };
  const run = (presentText: string, totalText: string) =>
    openingForVisibleCounts({ presentText, totalText, current });

  it('moves the opening balance so the visible numbers match', () => {
    expect(run('30', '40')).toEqual({ ok: true, initialPresent: 27, initialTotal: 36 });
  });
  it('keeps the numbers when unchanged', () => {
    expect(run('23', '34')).toEqual({ ok: true, initialPresent: 20, initialTotal: 30 });
  });
  it('rejects blanks, junk and attended > occurred', () => {
    expect(run('', '10').ok).toBe(false);
    expect(run('a', '10').ok).toBe(false);
    expect(run('11', '10').ok).toBe(false);
  });
  it('rejects numbers lower than what is already marked', () => {
    expect(run('2', '3').ok).toBe(false);
    expect(run('23', '34').ok).toBe(true);
    expect(run('0', '3').ok).toBe(false);
  });
});
