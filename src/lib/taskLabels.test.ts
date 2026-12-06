import { dayDiff, dueLabel, pendingSummary } from './taskLabels';

describe('dayDiff', () => {
  it('counts whole days both ways', () => {
    expect(dayDiff('2026-11-10', '2026-11-12')).toBe(2);
    expect(dayDiff('2026-11-10', '2026-11-08')).toBe(-2);
    expect(dayDiff('2026-11-10', '2026-11-10')).toBe(0);
  });
  it('works across month and year ends', () => {
    expect(dayDiff('2026-12-31', '2027-01-02')).toBe(2);
    expect(dayDiff('2026-02-27', '2026-03-01')).toBe(2);
  });
});

describe('dueLabel', () => {
  const today = '2026-11-11';
  it('names today and tomorrow', () => {
    expect(dueLabel('2026-11-11', today)).toEqual({ text: 'Today', overdue: false });
    expect(dueLabel('2026-11-12', today)).toEqual({ text: 'Tomorrow', overdue: false });
  });
  it('flags overdue with the number of days', () => {
    expect(dueLabel('2026-11-09', today)).toEqual({ text: 'Overdue 2d', overdue: true });
    expect(dueLabel('2026-11-10', today)).toEqual({ text: 'Overdue 1d', overdue: true });
  });
  it('shows weekday, day and month further out', () => {
    expect(dueLabel('2026-11-13', today)).toEqual({ text: 'Fri 13 Nov', overdue: false });
  });
});

describe('pendingSummary', () => {
  it('reads naturally', () => {
    expect(pendingSummary(0)).toBe('All caught up');
    expect(pendingSummary(1)).toBe('1 task to do');
    expect(pendingSummary(4)).toBe('4 tasks to do');
  });
});
