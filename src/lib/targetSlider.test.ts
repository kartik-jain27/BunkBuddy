import { positionFromTarget, targetFromPosition } from './targetSlider';

describe('targetFromPosition', () => {
  it('maps the ends and the middle', () => {
    expect(targetFromPosition(0, 200)).toBe(50);
    expect(targetFromPosition(200, 200)).toBe(95);
    expect(targetFromPosition(100, 200)).toBe(73);
  });
  it('clamps outside the track and survives zero width', () => {
    expect(targetFromPosition(-40, 200)).toBe(50);
    expect(targetFromPosition(999, 200)).toBe(95);
    expect(targetFromPosition(10, 0)).toBe(50);
  });
});

describe('positionFromTarget', () => {
  it('is the inverse at the ends and clamps', () => {
    expect(positionFromTarget(50)).toBe(0);
    expect(positionFromTarget(95)).toBe(1);
    expect(positionFromTarget(100)).toBe(1);
    expect(positionFromTarget(40)).toBe(0);
  });
});
