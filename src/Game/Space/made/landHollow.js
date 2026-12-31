/*! Open Historia — made worlds: a limestone hill with a sea cave in it, and needles of rock in the sea © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Land has one height at every spot, so a cave can't be land: here the hill is open from above where the cave lies, down to its floor, and kitHollow.js closes it with a vault of rock and lays the hill's own top over it. Both take their measures from here.
// Pure; metres, x east, z south, the sea at 0. The mouth of the hall opens to the north (-z); from its east wall a passage winds in to a second, smaller hall.
import { clamp, mix, ridged, soft, step } from "./noise.js";

/** A line through points, softly: `rows` [[t, value], …]. */
export const through = (rows, t) => { if (t <= rows[0][0]) return rows[0][1]; for (let n = 1; n < rows.length; n += 1) if (t <= rows[n][0]) { const [a, p] = rows[n - 1], [b, q] = rows[n], k = (t - a) / (b - a); return mix(p, q, k * k * (3 - 2 * k)); } return rows.at(-1)[1]; };
export const HALL = { from: -30, to: 27, wide: [[-30, 28], [-20, 27], [-6, 30], [8, 30], [17, 24], [23, 15], [27, 0.5]], high: [[-30, 21.5], [-20, 21], [-6, 23], [8, 22], [17, 17], [23, 10], [27, 3]] };
/** The passage: [x, z, half as wide, how high]. Its last points are the inner hall. */
export const PASSAGE = [[23, 1, 6.4, 8.0], [28, 1.5, 5.6, 7.4], [34, 1, 4.3, 6.2], [42, 1, 3.9, 5.6], [50, 5, 3.9, 5.8], [55, 13, 4.2, 6.2], [55, 22, 4.0, 5.8], [51, 31, 4.4, 6.0], [46, 39, 8.5, 8.6], [41, 48, 12.6, 12.0], [36, 57, 10.5, 10.4], [33.5, 62, 3.2, 5.0]];
const LINE = (() => { let line = PASSAGE; for (let n = 0; n < 3; n += 1) line = line.flatMap((p, k) => { const q = line[k + 1]; return q ? [...(k ? [] : [p]), ...[0.25, 0.75].map((t) => p.map((v, i) => mix(v, q[i], t))), ...(k === line.length - 2 ? [q] : [])] : []; }); let run = 0; return line.map((p, k) => { if (k) run += Math.hypot(p[0] - line[k - 1][0], p[1] - line[k - 1][1]); return [...p, run]; }); })();
export const LONG = LINE.at(-1)[4];
/** A spot of the passage, `t` from 0 to 1: { x, z, wide, high, out: [x, z] to its right }. */
export const passageAt = (t) => { const s = clamp(t) * LONG; let n = 1; while (n < LINE.length - 1 && LINE[n][4] < s) n += 1; const a = LINE[n - 1], b = LINE[n], k = clamp((s - a[4]) / (b[4] - a[4])), p = a.map((v, i) => mix(v, b[i], k)), A = LINE[Math.max(0, n - 2)], B = LINE[Math.min(LINE.length - 1, n + 1)], dx = B[0] - A[0], dz = B[1] - A[1], l = Math.hypot(dx, dz); return { x: p[0], z: p[1], wide: p[2], high: p[3], out: [-dz / l, dx / l] }; };
/** How far outside the hall, and outside the passage, one is there (under 0: inside), in metres. */
export const hallOff = (x, z) => { const w = through(HALL.wide, z); return z < HALL.from ? Math.abs(x) - w - (HALL.from - z) * 0.55 : z > HALL.to ? Math.hypot(Math.max(0, Math.abs(x) - 3), z - HALL.to) : Math.max((Math.abs(x) - w) * 0.92, -40); };
export const passageOff = (x, z) => { let best = 1e9; if (x < 12 || x > 80 || z < -16 || z > 88) return best; for (let n = 1; n < LINE.length; n += 1) { const [ax, az, aw] = LINE[n - 1], [bx, bz, bw] = LINE[n], dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)), d = Math.hypot(x - ax - dx * t, z - az - dz * t) - mix(aw, bw, t); if (d < best) best = d; } return best; };
export const POOL = [40, 49.5];
const FLOOR = 1.0, SEED = 614;
/** How high the floor lies in there: the lagoon with its flat stones under water, the ledge along the south and east, the passage, the inner pool. */
export const floorAt = (x, z, seed = SEED) => {
  const jag = (soft(x / 4.2, z / 4.2, seed + 3) - 0.5) * 2.6 + (soft(x / 1.4, z / 1.4, seed + 4) - 0.5) * 0.7, ledge = Math.max(z - 4.5 - 2.5 * step(-6, -20, x), x - 14.5 - 2.5 * step(-14, -26, z), -(x + 25.5)) + jag, shore = step(-0.7, 0.9, ledge); let water = -4.4 - 1.6 * step(-10, -34, z) + (soft(x / 6, z / 6, seed + 5) - 0.5) * 0.9;
  for (const [a, b, r, top] of [[-7, -7, 4.6, -0.55], [4.5, -13, 5.4, -0.75], [-13, -20, 3.6, -1.0]]) water = Math.max(water, mix(-5, top, step(r + 1.0, r - 0.6, Math.hypot((x - a) * 0.86, z - b) + jag * 0.8)));
  let y = mix(water, FLOOR + (soft(x / 3, z / 3, seed + 6) - 0.5) * 0.14 + 1.2 * step(HALL.from + 7, HALL.from - 1, z) * (soft(x / 5, z / 5, seed + 7) - 0.35), shore); 
  if (passageOff(x, z) < 1.5 && x > 23) { const d = Math.hypot(x - POOL[0], z - POOL[1]) + jag * 0.5; y = mix(-1.9, FLOOR + 0.02, step(4.0, 5.6, d)); } return y;
};
/** How high the hill would be, if there were no cave in it. */
export const hillAt = (x, z, h, seed = SEED) => {
  const inn = Math.max(0, Math.min(hallOff(x, Math.max(z, HALL.from + 1)), passageOff(x, z), 60)), front = step(HALL.from - 3.5, HALL.from + 3, z + (soft(x / 7, z / 9, seed + 11) - 0.5) * 7), up = step(44, 11, inn + (soft(x / 16, z / 16, seed + 12) - 0.5) * 14) * front; if (up <= 0) return h;
  return Math.max(h, up * (27 + 11 * (ridged(x / 34, z / 34, seed + 13, 4) - 0.35) + 3 * (soft(x / 6, z / 6, seed + 14) - 0.5) + 6 * step(-10, 26, z)));
};
export const HOLLOW_LAND = {
  /** The hill with the cave. One of its kind in a world. */
  hollow: (x, z, h) => { const hill = hillAt(x, z, h); /* (Before the mouth: a channel out into deeper water, its sides sand.) */ if (z < HALL.from) { const out = HALL.from - z, jag = (soft(x / 11, z / 11, SEED + 21) - 0.5) * 9, k = step(9, -5, Math.abs(x) - 24 - out * 0.35 + jag) * step(95, 40, out + jag), deep = mix(floorAt(x, HALL.from + 0.01), -6.2 + (soft(x / 9, z / 9, SEED + 22) - 0.5) * 1.6, step(0, 9, out)); return mix(hill, Math.min(hill, deep), k * step(0, 0.5, out) + (1 - step(0, 0.5, out)) * step(2.7, 1.3, Math.abs(x) - through(HALL.wide, HALL.from))); } const off = Math.min(hallOff(x, z), passageOff(x, z)); return off > 3 ? hill : mix(hill, floorAt(x, z), step(2.7, 1.3, off)); },
  /** Needles of limestone that stand in the sea, green on top and at their feet: `all`: [[x, z, how wide, how high], …]. */
  needles: (x, z, h, { all }, seed) => {
    let top = h; for (const [n, [ax, az, r, high]] of all.entries()) {
      const dx = x - ax, dz = z - az, l = Math.hypot(dx, dz); if (l > r * 2.4) continue; const a = Math.atan2(dz, dx), c = Math.cos(a), s = Math.sin(a), own = seed + n * 7, flute = ridged(c * 3.2 + 9, s * 3.2 + 9, own, 3), d = (l / r) * (1 + 0.55 * (soft(c * 1.3 + 9, s * 1.3 + 9, own + 1) - 0.5) - 0.22 * (flute - 0.4)), foot = high * 0.17 * step(1.75, 0.85, d) * (0.6 + 0.8 * soft(x / 9, z / 9, own + 2));
      const heads = 0.72 + 0.5 * (soft(x / (r * 0.62), z / (r * 0.62), own + 3) - 0.35), body = step(1.0, 0.80, d) * 0.62 + step(0.78, 0.60, d + 0.1 * (soft(x / 5, z / 5, own + 4) - 0.5)) * 0.24 + step(0.56, 0.10, d) * 0.22; top = Math.max(top, foot, high * body * heads);
    } return top;
  },
};
/** `where` and `not` of a description: "in" the cave, "open": on what lies free under the sky. */
export const HOLLOW_WHERE = { in: (x, z) => step(3.2, 2.2, Math.min(z < HALL.from - 2 ? 9 : hallOff(x, z), passageOff(x, z))) };
