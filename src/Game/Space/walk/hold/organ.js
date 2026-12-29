/*! Open Historia — walls of cooled lava: the columns the Hurn pour their houses from © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Lava that cools slowly cracks into upright columns with six sides. The Hurn pour theirs where a wall shall stand and break the tops off at the height they want. Each column is as wide as the next; its sides carry
// [-1 to 1 from edge to edge, metres up], so that ../stuff.js knows where two of them meet. Only what can be seen is laid down.
import { hash, mix } from "../../ground/land.js";
import { HOLD_KIND, HUES } from "./look.js";

const SIX = Array.from({ length: 7 }, (_, n) => [Math.cos((n * Math.PI) / 3), Math.sin((n * Math.PI) / 3)]), NEXT = (i) => { const odd = Math.abs(i) % 2; return [[1, odd], [0, 1], [-1, odd], [-1, odd - 1], [0, -1], [1, odd - 1]]; };
/** `height(x, z)`: how high a column there goes, 0 or less for none; `r`: from the middle of a column to its corners; `y0`: where they begin; `low`: for who sees it from far. `slits`: how many of them, 0 to 1, have cracks to see out of. `reach`: how far to look, [x, z]. */
export const organ = (b, { height, r, reach, y0 = 0, x = 0, z = 0, seed = 1, rough = 0.5, slits = 0.4, low = false, hex = HUES.stone, tilt = 0.10, pieces = 3.2 }) => {
  const wide = 1.5 * r, deep = Math.sqrt(3) * r, ni = Math.ceil(reach[0] / wide), nj = Math.ceil(reach[1] / deep), tall = new Map(), key = (i, j) => `${i},${j}`, tops = [];
  for (let i = -ni; i <= ni; i += 1) for (let j = -nj; j <= nj; j += 1) { const px = i * wide, pz = (j + (Math.abs(i) % 2) / 2) * deep, h = height(px, pz); if (h > 0) tall.set(key(i, j), { i, j, px, pz, h: h + rough * r * (2.4 * hash(i + 50, j + 50, seed) ** 2 - 0.7) }); }
  for (const { i, j, px, pz, h } of tall.values()) {
    const luck = hash(i + 80, j + 80, seed + 1), tx = tilt * (hash(i, j + 90, seed + 2) - 0.5) * 2, tz = tilt * (hash(i, j + 90, seed + 3) - 0.5) * 2, topAt = (cx, cz) => y0 + h + (cx * tx + cz * tz) * r, cuts = [];
    if (!low) { let y = y0 + r * (0.8 + pieces * hash(i, j, seed + 4)), n = 0; while (y < y0 + h - r) { cuts.push(y); n += 1; y += r * pieces * (0.45 + 1.1 * hash(i * 7 + n, j, seed + 5)); } }
    const wideOf = (n) => r * (low ? 0.99 : 1.0 - 0.065 * hash(i * 3 + n, j * 5, seed + 6) ** 1.5), beside = NEXT(i).map(([di, dj]) => tall.get(key(i + di, j + dj))), from = beside.map((one) => (one ? Math.min(y0 + one.h, y0 + h) - 0.9 * r : y0 - 0.6)), kind = hash(i, j + 40, seed + 7) < slits ? HOLD_KIND.rooms : HOLD_KIND.stone;
    for (let s = 0; s < 6; s += 1) {
      if (beside[s] && beside[s].h > h + r * tilt * 2 + 0.05) continue; const [c1, s1] = SIX[s], [c0, s0] = SIX[s + 1];
      for (let n = 0; n <= cuts.length; n += 1) { const a = Math.max(n ? cuts[n - 1] : -1e9, from[s]), last = n === cuts.length, e = last ? 1e9 : cuts[n]; if (e <= a) continue; const w = wideOf(n), t0 = last ? topAt(c0, s0) : e, t1 = last ? topAt(c1, s1) : e; if (Math.min(t0, t1) <= a) continue; b.quad([[x + px + c0 * w, a, z + pz + s0 * w], [x + px + c1 * w, a, z + pz + s1 * w], [x + px + c1 * w, t1, z + pz + s1 * w], [x + px + c0 * w, t0, z + pz + s0 * w]], kind, hex, { luck, on: [[-1, a - y0], [1, a - y0], [1, t1 - y0], [-1, t0 - y0]] });
        // (Where a column broke across, the piece above stands a little in or out.)
        if (!last && cuts[n] > from[s]) { const v = wideOf(n + 1), up = v < w, [p, q] = [w, v]; b.quad((up ? [[c0, s0, p], [c1, s1, p], [c1, s1, q], [c0, s0, q]] : [[c1, s1, p], [c0, s0, p], [c0, s0, q], [c1, s1, q]]).map(([c, k, o]) => [x + px + c * o, e, z + pz + k * o]), HOLD_KIND.stone, hex, { luck, on: [[-0.7, e], [0.7, e], [0.7, e], [-0.7, e]] }); } }
    }
    const w = wideOf(cuts.length), line = SIX.slice(0, 6).map(([c, s]) => [x + px + c * w, topAt(c, s), z + pz + s * w]); for (const [p, q, o, m] of [[0, 1, 2, 3], [0, 3, 4, 5]]) b.quad([line[m], line[o], line[q], line[p]], HOLD_KIND.stone, hex, { luck, on: [m, o, q, p].map((k) => [0.8 * SIX[k][0], 0.8 * SIX[k][1]]) });
    tops.push([x + px, y0 + h, z + pz]);
  }
  return tops;
};
/** A mass of columns that is highest in the middle of its back and comes down in steps to the front (-z) and the sides, as [half its width, half its depth, height, how high its front is, how steep]. */
export const mass = (w, d, tall, front, steep = 1.5) => (x, z) => { const a = Math.abs(x) / w, e = Math.max(Math.abs(z) / d, 0); if (a > 1 || e > 1 || a + e > 1.72) return 0; const k = Math.max(0, 1 - a ** steep), t = Math.min(1, Math.max(0, (z / d + 1) / 1.25)); return mix(front, tall, k * t ** 0.8) * (0.55 + 0.45 * k ** 0.5) + 0.02; };
