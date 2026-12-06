import { projectionRange, validateSemester } from './semester';

describe('validateSemester', () => {
  it('allows neither or both dates', () => {
    expect(validateSemester(null, null)).toBeNull();
    expect(validateSemester('2026-08-01', '2026-12-15')).toBeNull();
    expect(validateSemester('2026-08-01', null)).not.toBeNull();
    expect(validateSemester(null, '2026-12-15')).not.toBeNull();
  });
  it('rejects impossible dates and reversed ranges', () => {
    expect(validateSemester('2026-02-30', '2026-12-15')).not.toBeNull();
    expect(validateSemester('2026-08-01', '2026-13-01')).not.toBeNull();
    expect(validateSemester('2026-12-15', '2026-08-01')).not.toBeNull();
  });
  it('allows a one-day semester', () => {
    expect(validateSemester('2026-08-01', '2026-08-01')).toBeNull();
  });
});

describe('projectionRange', () => {
  it('counts from tomorrow to the semester end', () => {
    expect(projectionRange('2026-11-05', '2026-11-06', '2026-12-15')).toEqual({ from: '2026-11-06', to: '2026-12-15' });
  });
  it('is null when there is no end date or the semester is over', () => {
    expect(projectionRange('2026-11-05', '2026-11-06', null)).toBeNull();
    expect(projectionRange('2026-11-05', '2026-11-06', '2026-11-05')).toBeNull();
  });
  it('still counts when the semester ends tomorrow', () => {
    expect(projectionRange('2026-11-05', '2026-11-06', '2026-11-06')).toEqual({ from: '2026-11-06', to: '2026-11-06' });
  });
});
