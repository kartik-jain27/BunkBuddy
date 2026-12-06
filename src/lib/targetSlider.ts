/**
 * targetSlider.ts — maps a finger position on the target slider to a percentage.
 */

export const TARGET_MIN = 50;
export const TARGET_MAX = 95;

/** x pixels along a track `width` wide → whole-number target, clamped to the range. */
export function targetFromPosition(x: number, width: number): number {
  if (width <= 0) return TARGET_MIN;
  const fraction = Math.max(0, Math.min(1, x / width));
  return Math.round(TARGET_MIN + fraction * (TARGET_MAX - TARGET_MIN));
}

/** Target → 0..1 position along the track (values outside the range are clamped). */
export function positionFromTarget(target: number): number {
  return Math.max(0, Math.min(1, (target - TARGET_MIN) / (TARGET_MAX - TARGET_MIN)));
}
