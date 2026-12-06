import { canMarkDate, nextMark, tickCrossState } from './marking';

describe('nextMark', () => {
  it('sets a status on an unmarked class', () => {
    expect(nextMark(null, 'present')).toEqual({ type: 'set', status: 'present' });
    expect(nextMark(null, 'absent')).toEqual({ type: 'set', status: 'absent' });
  });
  it('tapping the active button clears the mark', () => {
    expect(nextMark('present', 'present')).toEqual({ type: 'clear' });
    expect(nextMark('absent', 'absent')).toEqual({ type: 'clear' });
  });
  it('tapping the other button switches the status', () => {
    expect(nextMark('present', 'absent')).toEqual({ type: 'set', status: 'absent' });
    expect(nextMark('absent', 'present')).toEqual({ type: 'set', status: 'present' });
  });
});

describe('tickCrossState', () => {
  it('maps a status to the button state', () => {
    expect(tickCrossState(null)).toBe('unmarked');
    expect(tickCrossState(undefined)).toBe('unmarked');
    expect(tickCrossState('present')).toBe('present');
    expect(tickCrossState('absent')).toBe('absent');
  });
});

describe('canMarkDate', () => {
  it('allows today and the past, never the future', () => {
    expect(canMarkDate('2026-11-05', '2026-11-05')).toBe(true);
    expect(canMarkDate('2026-11-04', '2026-11-05')).toBe(true);
    expect(canMarkDate('2026-11-06', '2026-11-05')).toBe(false);
    expect(canMarkDate('2027-01-01', '2026-12-31')).toBe(false);
  });
});
