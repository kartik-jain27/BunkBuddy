import { darkColors, lightColors, parseThemeMode, resolveColorScheme } from './tokens';

describe('resolveColorScheme', () => {
  it('follows the system when the mode is system', () => {
    expect(resolveColorScheme('system', 'dark')).toBe('dark');
    expect(resolveColorScheme('system', 'light')).toBe('light');
  });

  it('treats a missing system scheme as light', () => {
    expect(resolveColorScheme('system', null)).toBe('light');
    expect(resolveColorScheme('system', undefined)).toBe('light');
  });

  it('lets an explicit override win', () => {
    expect(resolveColorScheme('light', 'dark')).toBe('light');
    expect(resolveColorScheme('dark', 'light')).toBe('dark');
  });
});

describe('palettes', () => {
  it('define the same tokens in both schemes', () => {
    expect(Object.keys(lightColors).sort()).toEqual(Object.keys(darkColors).sort());
  });
});

describe('parseThemeMode', () => {
  it('accepts the three modes and ignores anything else', () => {
    expect(parseThemeMode('dark')).toBe('dark');
    expect(parseThemeMode('light')).toBe('light');
    expect(parseThemeMode('system')).toBe('system');
    expect(parseThemeMode('purple')).toBeUndefined();
    expect(parseThemeMode(null)).toBeUndefined();
  });
});
