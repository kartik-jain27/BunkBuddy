/**
 * blend.ts — mix two colours (or whole palettes) for the light ⇄ dark fade.
 * Understands '#RRGGBB' and 'rgba(r, g, b, a)'. Pure.
 */

import type { ThemeColors } from './tokens';

type Rgba = [number, number, number, number];

function parse(color: string): Rgba | null {
  const hex = /^#([0-9a-f]{6})$/i.exec(color);
  if (hex) {
    const n = parseInt(hex[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1];
  }
  const rgba = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)$/i.exec(color);
  if (rgba) return [Number(rgba[1]), Number(rgba[2]), Number(rgba[3]), rgba[4] === undefined ? 1 : Number(rgba[4])];
  return null;
}

/** t = 0 gives `from`, t = 1 gives `to`. Unreadable colours switch at the halfway point. */
export function blendColor(from: string, to: string, t: number): string {
  if (t <= 0) return from;
  if (t >= 1) return to;
  const a = parse(from);
  const b = parse(to);
  if (!a || !b) return t < 0.5 ? from : to;
  const mix = (i: number) => a[i] + (b[i] - a[i]) * t;
  return `rgba(${Math.round(mix(0))}, ${Math.round(mix(1))}, ${Math.round(mix(2))}, ${Math.round(mix(3) * 1000) / 1000})`;
}

export function blendColors(from: ThemeColors, to: ThemeColors, t: number): ThemeColors {
  const out = { ...to };
  for (const key of Object.keys(to) as Array<keyof ThemeColors>) out[key] = blendColor(from[key], to[key], t);
  return out;
}

/** Gentle start and finish. */
export function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}
