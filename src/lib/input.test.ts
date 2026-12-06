import { formatDateInput, formatTimeInput, readDateInput, readTimeInput } from './input';

describe('formatDateInput', () => {
  it('inserts dashes as the student types', () => {
    expect(formatDateInput('2')).toBe('2');
    expect(formatDateInput('2026')).toBe('2026');
    expect(formatDateInput('20261')).toBe('2026-1');
    expect(formatDateInput('202611')).toBe('2026-11');
    expect(formatDateInput('2026110')).toBe('2026-11-0');
    expect(formatDateInput('20261105')).toBe('2026-11-05');
  });
  it('ignores junk and extra digits, and survives backspacing over a dash', () => {
    expect(formatDateInput('2026-11-05-99')).toBe('2026-11-05');
    expect(formatDateInput('ab20-26')).toBe('2026');
    expect(formatDateInput('2026-')).toBe('2026');
  });
});

describe('formatTimeInput', () => {
  it('inserts the colon', () => {
    expect(formatTimeInput('9')).toBe('9');
    expect(formatTimeInput('093')).toBe('09:3');
    expect(formatTimeInput('0930')).toBe('09:30');
    expect(formatTimeInput('09:30pm')).toBe('09:30');
  });
});

describe('readDateInput / readTimeInput', () => {
  it('accepts only complete valid values', () => {
    expect(readDateInput('2026-11-05')).toBe('2026-11-05');
    expect(readDateInput('2026-02-30')).toBeNull();
    expect(readDateInput('2026-11')).toBeNull();
    expect(readDateInput('')).toBeNull();
    expect(readTimeInput('09:30')).toBe('09:30');
    expect(readTimeInput('24:00')).toBeNull();
    expect(readTimeInput('9:30')).toBeNull();
    expect(readTimeInput('09:3')).toBeNull();
  });
});
