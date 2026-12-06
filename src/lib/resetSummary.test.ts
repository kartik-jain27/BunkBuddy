import { isEmptyReset, resetMessage } from './resetSummary';

const counts = { subjects: 1, records: 48, tasks: 0, holidays: 2, placements: 6 };

describe('resetMessage', () => {
  it('lists every count with the right singular or plural', () => {
    const text = resetMessage(counts);
    expect(text).toContain('• 1 subject\n');
    expect(text).toContain('• 48 marked classes');
    expect(text).toContain('• 0 tasks');
    expect(text).toContain('• 6 subject placements in your timetable');
  });
  it('says what stays and that it cannot be undone', () => {
    const text = resetMessage(counts);
    expect(text).toContain('timetable structure');
    expect(text).toContain("can't be undone");
  });
});

describe('isEmptyReset', () => {
  it('is true only when everything is zero', () => {
    expect(isEmptyReset({ subjects: 0, records: 0, tasks: 0, holidays: 0, placements: 0 })).toBe(true);
    expect(isEmptyReset(counts)).toBe(false);
  });
});
