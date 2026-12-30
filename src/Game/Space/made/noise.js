/*! Open Historia — made worlds: noise and small sums © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure, and never by chance: the same place and seed give the same number each time, in the page and in the worker beside it.
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const mix = (a, b, t) => a + (b - a) * t;
/** 0 below a, 1 above b, soft between; the other way round where a is the larger. */
export const step = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
/** A number from 0 to 1 for three whole numbers. */
export const hash = (x, y, z) => { let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2246822519)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) & 0xffffff) / 16777216; };
/** Smooth noise from 0 to 1. */
export const soft = (x, z, seed) => {
  const i = Math.floor(x), j = Math.floor(z), f = x - i, g = z - j, a = f * f * f * (f * (f * 6 - 15) + 10), b = g * g * g * (g * (g * 6 - 15) + 10);
  const p = hash(i, j, seed), q = hash(i, j + 1, seed);
  return mix(p + (hash(i + 1, j, seed) - p) * a, q + (hash(i + 1, j + 1, seed) - q) * a, b);
};
/** Several of them, each half as wide and as strong as the one before: 0 to 1. */
export const cloudy = (x, z, seed, turns = 4) => { let sum = 0, size = 0.5, all = 0; for (let n = 0; n < turns; n += 1) { sum += size * soft(x, z, seed + n * 17); all += size; size *= 0.5; const u = x * 1.6 + z * 1.2 + 7.1; z = z * 1.6 - x * 1.2 + 3.3; x = u; } return sum / all; };
/** The same with sharp crests, as of mountains: 0 to 1. */
export const ridged = (x, z, seed, turns = 4) => { let sum = 0, size = 0.5, all = 0, last = 1; for (let n = 0; n < turns; n += 1) { let v = 1 - Math.abs(soft(x, z, seed + n * 17) * 2 - 1); v *= v; sum += size * v * last; all += size; last = clamp(v * 1.6); size *= 0.5; const u = x * 1.6 + z * 1.2 + 7.1; z = z * 1.6 - x * 1.2 + 3.3; x = u; } return sum / all; };
/** "#rrggbb" as three numbers, in the light's own measure. */
export const rgb = (hex) => [1, 3, 5].map((at) => { const v = parseInt(hex.slice(at, at + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
