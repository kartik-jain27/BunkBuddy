import { avatarLetter, capitalizeWords, normalizeName } from './profile';

describe('normalizeName', () => {
  it('trims, collapses whitespace and capitalises each word', () => {
    expect(normalizeName('  kartik   jain ')).toBe('Kartik Jain');
  });
  it('returns null for empty input', () => {
    expect(normalizeName('   ')).toBeNull();
  });
  it('caps the length', () => {
    expect(normalizeName('a'.repeat(100))).toHaveLength(40);
  });
});

describe('capitalizeWords', () => {
  it('only raises the first letter of each word', () => {
    expect(capitalizeWords('kartik jain')).toBe('Kartik Jain');
    expect(capitalizeWords('mcDonald')).toBe('McDonald');
  });
});

describe('avatarLetter', () => {
  it('gives one capital letter, or null with no name', () => {
    expect(avatarLetter('kartik jain')).toBe('K');
    expect(avatarLetter('  ')).toBeNull();
    expect(avatarLetter(null)).toBeNull();
  });
});
