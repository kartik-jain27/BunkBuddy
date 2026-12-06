import { blendColor, blendColors, easeInOut } from './blend';
import { darkColors, lightColors } from './tokens';

describe('blendColor', () => {
  it('returns the ends exactly', () => {
    expect(blendColor('#000000', '#FFFFFF', 0)).toBe('#000000');
    expect(blendColor('#000000', '#FFFFFF', 1)).toBe('#FFFFFF');
  });
  it('mixes hex colours', () => {
    expect(blendColor('#000000', '#FFFFFF', 0.5)).toBe('rgba(128, 128, 128, 1)');
  });
  it('mixes alpha for rgba colours', () => {
    expect(blendColor('rgba(0, 0, 0, 0.5)', '#FFFFFF', 0.5)).toBe('rgba(128, 128, 128, 0.75)');
  });
  it('switches at the halfway point for colours it cannot read', () => {
    expect(blendColor('transparent', '#FFFFFF', 0.4)).toBe('transparent');
    expect(blendColor('transparent', '#FFFFFF', 0.6)).toBe('#FFFFFF');
  });
});

describe('blendColors', () => {
  it('keeps every token and lands on the target', () => {
    expect(blendColors(lightColors, darkColors, 1)).toEqual(darkColors);
    expect(Object.keys(blendColors(lightColors, darkColors, 0.3)).sort()).toEqual(Object.keys(darkColors).sort());
  });
});

describe('easeInOut', () => {
  it('starts at 0, ends at 1, is 0.5 in the middle', () => {
    expect(easeInOut(0)).toBe(0);
    expect(easeInOut(1)).toBe(1);
    expect(easeInOut(0.5)).toBe(0.5);
  });
});
