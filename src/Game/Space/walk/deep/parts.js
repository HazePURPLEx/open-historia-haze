/*! Open Historia — the trees, homes, ways and the hall of the Naiun © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// After jj's model Iridescent Nexus Habitat: roots that rise, cross and hold a shining veil between them, flat round homes under clear shells on their arms, ice at the top. One way of
// building for all of it: grown limbs (grown.js), a veil or a clear shell between them, light from inside. No edges, no plates, no posts.
import { hash } from "../../ground/land.js";
import { builder, circle, KIND } from "../shapes.js";
import { DEEP, HUES } from "./look.js";
import { grow, through } from "./grown.js";
import { at, COURT, HALL, HOMES, LAMPS, LOOKOUT, RIM, RING, TREES, TURN, WAY } from "./plan.js";

const { skin, veil, dome, ribs, ice, coral, polyp, scales, rock } = DEEP, { mauve: MAUVE, sea: SEA, light: LIGHT, ice: ICE, teal: TEAL, pale: PALE, deep: DARK } = HUES;
export const diceOf = (seed, more = 0) => { let n = 0; return () => hash(n += 1, Math.round(seed), 140 + more); };
const swing = (r, a, y, thick) => { const [x, z] = at(r, a); return [x, y, z, thick]; };
/** A smooth pipe along points [x, y, z, how thick]. */
export const tube = (b, points, kind, hex, { sides = 10, many = 4, luck = 0 } = {}) => {
  const line = through(points, many), n = line.length - 1; let side = null; const frames = line.map((p, k) => { const a = line[Math.max(0, k - 1)], c = line[Math.min(n, k + 1)], d = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], l = Math.hypot(...d) || 1, w = d.map((v) => v / l); if (!side) side = Math.abs(w[1]) < 0.9 ? [w[2], 0, -w[0]] : [1, 0, 0]; const on = side[0] * w[0] + side[1] * w[1] + side[2] * w[2]; side = side.map((v, i) => v - w[i] * on); const m = Math.hypot(...side) || 1; side = side.map((v) => v / m); return { p, s: side, q: [w[1] * side[2] - w[2] * side[1], w[2] * side[0] - w[0] * side[2], w[0] * side[1] - w[1] * side[0]] }; });
  const put = (u, v) => { const k = Math.min(n - 1, Math.floor(v * n)), f = v * n - k, one = (i) => { const { p, s, q } = frames[i], a = u * TURN, c = Math.cos(a) * p[3], e = Math.sin(a) * p[3]; return [0, 1, 2].map((j) => p[j] + s[j] * c + q[j] * e); }, a = one(k), c = one(k + 1); return a.map((w, i) => w + (c[i] - w) * f); };
  return b.sheet(put, sides, n, kind, hex, { luck, skin: (u, v) => [(u - 0.5) * 2, v * n * 0.4] });
};
/** A splinter of ice: `sides` flat faces from a foot to a point. */
export const shard = (b, foot, tip, r, sides, luck) => { const d = tip.map((w, k) => w - foot[k]), l = Math.hypot(...d), w = d.map((v) => v / l), s = Math.abs(w[1]) < 0.9 ? [w[2], 0, -w[0]] : [1, 0, 0], m = Math.hypot(...s), p = s.map((v) => v / m), q = [w[1] * p[2] - w[2] * p[1], w[2] * p[0] - w[0] * p[2], w[0] * p[1] - w[1] * p[0]], ring = (t, k) => Array.from({ length: sides }, (_, n) => { const a = ((n + luck) / sides) * TURN, e = k * (0.82 + 0.36 * hash(n, Math.round(luck * 97), 66)); return foot.map((v, i) => v + d[i] * t + (p[i] * Math.cos(a) + q[i] * Math.sin(a)) * e); }), low = ring(0, r * 0.8), mid = ring(0.62, r), top = ring(1, r * 0.06); for (const [a, c] of [[low, mid], [mid, top]]) for (let n = 0; n < sides; n += 1) { const e = (n + 1) % sides; b.quad([a[n], a[e], c[e], c[n]], ice, ICE, { luck: (luck + n * 0.17) % 1 }); } return b; };
/** A veil that hangs in folds round x, z: `rows` [y, r]. */
const folds = (b, x, z, rows, many, deep, luck, sides = 72, steps = 2) => { const line = through(rows, 4), n = line.length - 1; return b.sheet((u, v) => { const k = Math.min(n - 1, Math.floor(v * n)), f = v * n - k, y = line[k][0] + (line[k + 1][0] - line[k][0]) * f, r = line[k][1] + (line[k + 1][1] - line[k][1]) * f, a = -u * TURN + 0.012 * y, w = r * (1 + deep * (Math.sin(a * many + y * 0.10) * 0.6 + Math.sin(a * (many * 2 + 1) - y * 0.17 + luck * 6) * 0.4)); return [x + Math.sin(a) * w, y, z - Math.cos(a) * w]; }, sides, n * steps, veil, SEA, { luck, both: true, skin: (u, v) => [u * TURN * rows[Math.floor(rows.length / 2)][1], line[Math.min(n, Math.floor(v * n))][0]] }); };

/** A round home on an arm: the flesh of its rim and the arms over its shell; what is in it; `turn`: which way its arm comes from. */
const saucer = (flesh, b, lights, [x, y, z], R, turn, luck, ground = false, low = false) => {
  const H = R * 0.46, rim = Math.max(0.42, R * 0.095); flesh.limb(Array.from({ length: 37 }, (_, n) => { const a = (n / 36) * TURN; return [x + Math.sin(a) * R, y - 0.1, z - Math.cos(a) * R, rim * (1 + 0.22 * Math.cos(a - turn))]; }), 0);
  const over = [0, 2.3, -2.2].map((o, k) => turn + o + (luck - 0.5) * 0.5 * (k + 1)); for (const [k, a] of over.entries()) flesh.limb(Array.from({ length: 9 }, (_, n) => { const t = (n / 8) * 1.40, e = a + 0.42 * Math.sin(t * 1.6) * (k % 2 ? 1 : -1), c = Math.cos(t); return [x + Math.sin(e) * R * c, y + Math.sin(t) * H * 1.02 + 0.05, z - Math.cos(e) * R * c, rim * (0.78 - 0.30 * Math.sin(t * 2.2))]; }), ground ? 0 : 1);
  const top = 3.2 + R * 0.55; flesh.limb([[x, y + H * 0.99, z, rim * 1.9], [x, y + H * 1.09, z, rim * 1.0], [x + 0.1, y + H + top * 0.35, z, 0.16], [x - 0.1, y + H + top * 0.62, z + 0.1, 0.24], [x + 0.05, y + H + top, z, 0.07]], 0);
  b.sheet((u, v) => { const a = -u * TURN, t = v * Math.PI * 0.5, c = Math.max(1e-3, Math.cos(t)); return [x + Math.sin(a) * R * c, y + Math.sin(t) * H, z - Math.cos(a) * R * c]; }, low ? 22 : 36, low ? 5 : 8, dome, SEA, { luck: R / 16, skin: (u, v) => { const a = -u * TURN, c = Math.cos(v * Math.PI * 0.5) * R; return [Math.sin(a) * c, -Math.cos(a) * c]; } });
  lights.push({ x, y: y + H * 0.4, z, big: R * 3.0, much: 0.34 }); if (ground) return;
  const under = [[y - R * 0.30, R * 0.44], [y - R * 0.27, R * 0.60], [y - R * 0.21, R * 0.74], [y - R * 0.12, R * 0.88], [y - 0.35, R * 0.97]], bars = Math.round(R * 7) * 0.72; b.sheet((u, v) => { const k = Math.min(3, Math.floor(v * 4)), f = v * 4 - k, a = -u * TURN, r = under[k][1] + (under[k + 1][1] - under[k][1]) * f; return [x + Math.sin(a) * r, under[k][0] + (under[k + 1][0] - under[k][0]) * f, z - Math.cos(a) * r]; }, low ? 24 : 48, low ? 2 : 4, ribs, DARK, { luck, skin: (u, v) => [u * bars, v * 3.45 + 0.57] }); flesh.limb(Array.from({ length: 25 }, (_, n) => { const a = (n / 24) * TURN; return [x + Math.sin(a) * R * 0.45, y - R * 0.30, z - Math.cos(a) * R * 0.45, rim * 0.55]; }), 0);
  folds(b, x, z, [[y - R * 0.60, 0.02], [y - R * 0.545, R * 0.20], [y - R * 0.42, R * 0.36], [y - R * 0.29, R * 0.43]], 7, 0.05, luck, low ? 20 : 32, low ? 1 : 2);
};
/** One tree. `foot`: how far out its roots begin, `hall`: how high the open place between them is, `waist`: how thick it is, `tall`: up to where the limbs go, `homes`: [turn, r, y, R]. */
const tree = ({ roots, foot, hall, waist, tall, thick, homes, seed, cell, soft = 0.8, off = 0, low = false }) => {
  const dice = diceOf(seed), b = builder(), lights = [], far = Math.max(foot + 3, ...homes.map(([, r, , R]) => r + R + 2)), flesh = grow({ min: [-far, -1.6, -far], max: [far, Math.max(tall + 3, ...homes.map(([, , y, R]) => y + R * 1.1 + 5)), far], cell, soft }), up = tall - hall, w = waist;
  for (let n = 0; n < roots; n += 1) {
    const a = ((n + off) / roots) * TURN, k = 0.88 + 0.24 * dice(), s = 0.9 + 0.2 * dice();
    flesh.limb(through([swing(foot * 1.12, a - 0.10, -1.5, thick * 0.75), swing(foot * 0.86, a - 0.05, hall * 0.12, thick * 1.0 * k), swing(foot * 0.62, a, hall * 0.52, thick * k), swing(w * 1.5, a + 0.12, hall, thick * 0.92 * k), swing(w * 1.18, a + 0.42 * s, hall + up * 0.18, thick * 0.62), swing(w * 1.02, a + 0.85 * s, hall + up * 0.40, thick * 0.50), swing(w, a + 1.25 * s, hall + up * 0.64, thick * 0.44), swing(w * 0.86, a + 1.55 * s, hall + up * 0.86, thick * 0.38), swing(w * 0.80, a + 1.7 * s, tall, thick * 0.22)], 5));
    if (n % 2 === 0) flesh.limb(through([swing(w * 1.5, a + 0.05, hall * 0.94, thick * 0.5), swing(w * 1.22, a - 0.36, hall + up * 0.20, thick * 0.40), swing(w * 1.04, a - 0.85, hall + up * 0.44, thick * 0.36), swing(w * 0.98, a - 1.25, hall + up * 0.70, thick * 0.30), swing(w * 0.82, a - 1.5, hall + up * 0.92, thick * 0.18)], 5));
    // (Toes on the ground.)
    for (const s_ of [-1, 1]) flesh.limb(through([swing(foot * 0.80, a - 0.04, hall * 0.18, thick * 0.6), swing(foot * 0.98, a + s_ * 0.12, 0.35, thick * 0.42), swing(foot * 1.16, a + s_ * 0.20, -0.7, thick * 0.3)], 4), 0);
  }
  flesh.limb(Array.from({ length: 33 }, (_, n) => swing(w * 1.36, (n / 32) * TURN, hall + 0.6 + 0.5 * Math.sin((n / 32) * TURN * 3), thick * 0.5)), 0);
  folds(b, 0, 0, [[hall * 0.80, 0.02], [hall * 0.84, w * 0.34], [hall * 0.96, w * 0.62], [hall + up * 0.12, w * 0.86], [hall + up * 0.40, w * 0.86], [hall + up * 0.70, w * 0.80], [tall - up * 0.04, w * 0.58], [tall + up * 0.02, w * 0.3]], 9, 0.07, 0.3, roots > 6 ? 96 : low ? 28 : 54, low ? 1 : 2);
  // Ice at the top: splinters in the middle, and tall curved ones that the limbs end in.
  const horns = roots > 6 ? 6 : 4; for (let n = 0; n < horns; n += 1) { const a = ((n + 0.3 * dice()) / horns) * TURN, h = up * (0.30 + 0.14 * dice()), line = [swing(w * 0.80, a, tall - up * 0.10, thick * 0.34), swing(w * 1.10, a + 0.05, tall + h * 0.25, thick * 0.42), swing(w * 1.02, a + 0.12, tall + h * 0.62, thick * 0.28), swing(w * 0.62, a + 0.22, tall + h, 0.03)]; tube(b, line, ice, ICE, { sides: low ? 5 : 8, many: low ? 2 : 4, luck: 0.1 * n }); flesh.limb(through([swing(w * 0.86, a, tall - up * 0.24, thick * 0.5), swing(w * 0.84, a, tall - up * 0.08, thick * 0.46), swing(w * 1.07, a + 0.04, tall + h * 0.16, thick * 0.30)], 4), 0); }
  for (let n = 0; n < (roots > 6 ? 11 : 6); n += 1) { const a = n * 2.39996, k = Math.sqrt(n / 11), [x, z] = at(w * 0.55 * k, a); shard(b, [x * 0.6, tall - up * 0.16, z * 0.6], [x * 1.7, tall + up * (0.26 - 0.17 * k) * (0.8 + 0.4 * dice()), z * 1.7], w * (0.24 - 0.08 * k), 6, dice()); }
  lights.push({ x: 0, y: hall + up * 0.45, z: 0, big: w * 9, much: 0.42 }, { x: 0, y: tall, z: 0, big: w * 5, much: 0.42 });
  for (const [k, [turn, r, y, R]] of homes.entries()) {
    const [x, z] = at(r, turn), [sx, sz] = [Math.cos(turn), Math.sin(turn)], arm = thick * (roots > 6 ? 0.72 : 0.80), near = r - R; saucer(flesh, b, lights, [x, y, z], R, turn + Math.PI, (seed * 0.13 + k * 0.29) % 1, false, low);
    flesh.limb(through([swing(w * 0.9, turn - 0.2, y - R * 0.95 - 1.5, arm * 0.9), swing(w * 1.25 + near * 0.12, turn, y - R * 0.75 - 0.6, arm), swing(near * 0.75 + r * 0.25, turn, y - R * 0.40, arm * 0.7), swing(r * 0.72 + near * 0.28, turn, y - R * 0.31, arm * 0.35)], 5)); for (const s of [-1, 1]) flesh.limb(through([swing(w * 0.95, turn + s * 0.5, y - R * 0.45, arm * 0.7), swing(w * 1.1 + near * 0.25, turn + s * 0.22, y - R * 0.2, arm * 0.62), [Math.sin(turn) * (near + R * 0.12) + sx * s * R * 0.50, y - 0.2, -Math.cos(turn) * (near + R * 0.12) + sz * s * R * 0.50, arm * 0.45]], 5)); flesh.limb(through([swing(w * 0.9, turn, y + R * 0.8, arm * 0.62), swing(w * 1.05 + near * 0.2, turn, y + R * 0.32, arm * 0.52), swing(near, turn, y + 0.1, arm * 0.4)], 5));
  }
  return { flesh, b, lights };
};
/** The three trees that stand round the court, and further out: { shapes, lights }. `fine`: how large the cells are. */
export const smallTrees = (cell, low = false, only = null) => [
  { roots: 5, foot: 8.6, hall: 7.0, waist: 2.5, tall: 27, thick: 0.74, seed: 3, homes: [[0.3, 10.2, 13.5, 5.4], [2.6, 8.8, 20.5, 4.2], [4.4, 9.6, 10.2, 4.4]] },
  { roots: 4, foot: 7.6, hall: 6.4, waist: 2.2, tall: 21, thick: 0.70, seed: 5, homes: [[1.0, 9.4, 11.0, 5.0], [4.1, 8.6, 15.8, 4.4]] },
  { roots: 6, foot: 9.2, hall: 8.0, waist: 2.8, tall: 35, thick: 0.80, seed: 8, homes: [[0.0, 10.4, 15.0, 5.0], [2.1, 9.6, 23.0, 4.6], [4.2, 10.8, 18.4, 5.6], [5.4, 8.4, 28.0, 3.6]] },
].filter((_, n) => only === null || n === only).map((one) => { const { flesh, b, lights } = tree({ ...one, cell, low, soft: 0.5 }); return { shapes: [flesh.done(skin, MAUVE), b.done()], lights }; });
/** A home on the ground: a ring of ribs with the clear shell on it, roots that hold it, and a door of veil that looks to the north. */
export const groundHome = (cell, low = false) => {
  const R = 4.7, y = 2.5, b = builder(), lights = [], flesh = grow({ min: [-8.4, -1.2, -9.4], max: [8.4, 12.5, 8.4], cell, soft: 0.55 }); saucer(flesh, b, lights, [0, y, 0], R, 0, 0.6, true, low);
  b.walls(circle(0, 0, R * 0.93, 40), 0, y, veil, SEA, { luck: 0.4 }); for (let n = 0; n < 7; n += 1) { const a = ((n + 0.5) / 7) * TURN; if (Math.abs(Math.sin(a / 2)) < 0.3) continue; flesh.limb(through([swing(R * 0.98, a, y + 0.1, 0.42), swing(R * 1.10, a + 0.05, y * 0.5, 0.40), swing(R * 1.42, a + 0.12, 0.1, 0.30), swing(R * 1.62, a + 0.16, -0.6, 0.2)], 4), 0); }
  flesh.limb(Array.from({ length: 41 }, (_, n) => swing(R * 1.0, (n / 40) * TURN * 0.86 + TURN * 0.07, 0.1, 0.34)), 0);
  // (The door: an arch that grows out of the rim, and a veil in it.)
  for (const s of [-1, 1]) flesh.limb(through([[s * 1.75, -0.6, -R - 1.5, 0.34], [s * 1.55, 1.1, -R - 0.95, 0.36], [s * 1.15, 2.35, -R - 0.55, 0.36], [0, 3.05, -R - 0.35, 0.42]], 6), 0); flesh.limb(through([[0, 3.05, -R - 0.4, 0.42], [0, 3.2, -R + 0.5, 0.36], [0, y + 1.5, -R * 0.72, 0.28]], 4), 0);
  b.sheet((u, v) => { const s = (u - 0.5) * 2, w = 1.55 * Math.sqrt(Math.max(0.02, 1 - (v * 0.98) ** 2.4)); return [-s * w, v * 2.75, -R - 0.45 - 0.10 * Math.sin(s * 9 + v * 2) + 0.28 * v * (1 - v)]; }, 22, 8, veil, SEA, { both: true, luck: 0.7, skin: (u, v) => [u * 3.1, v * 2.9] }); lights.push({ x: 0, y: 1.5, z: -R - 0.7, big: 4.2, much: 0.26 });
  return { shapes: [flesh.done(skin, MAUVE), b.done()], lights };
};

/** Coral that branches: from a point, in a direction, `left` more times. */
export const branch = (b, p, d, long, r, left, dice, hex, tip = LIGHT, spread = 0.75, sides = 0) => { const q = p.map((w, k) => w + d[k] * long), round = sides || 8; b.bar(p, q, r, coral, hex, { sides: sides || (r > 0.07 ? 7 : 5), r2: r * 0.74 }); if (!left) { if (tip) { const e = q.map((w, k) => w + d[k] * r * 1.5); b.bar(q, e, r * 0.74, polyp, tip, { sides: round, r2: r * 0.66 }); const f = e.map((w, k) => w + d[k] * r * 0.38); b.bar(e, f, r * 0.66, polyp, tip, { sides: round, r2: r * 0.42 }).bar(f, f.map((w, k) => w + d[k] * r * 0.20), r * 0.42, polyp, tip, { sides: round, r2: r * 0.04 }); } return b; } const many = dice() > 0.45 ? 3 : 2; for (let n = 0; n < many; n += 1) { const v = d.map((w, k) => w + (dice() - 0.5) * 2 * spread + (k === 1 ? 0.22 : 0)), l = Math.hypot(...v) || 1; branch(b, q, v.map((w) => w / l), long * (0.68 + 0.22 * dice()), r * 0.74, left - 1, dice, hex, tip, spread, sides); } return b; };
/** The hall between the great roots: one round step, both thrones side by side, and coral of one colour that has grown up behind them. */
const hall = (b) => {
  const cz = -5.2; b.lathe(0, cz, [[0, 4.9], [0.16, 4.8], [0.2, 4.5]], coral, TEAL, { sides: 44 }).flat(circle(0, cz, 4.52, 44), 0.2, scales, DARK, { luck: 0.8 });
  for (const s of [-1, 1]) {
    const x = s * 1.35, z = cz - 0.9, tall = 3.4; b.sheet((u, v) => { const a = (u - 0.5) * 2.5, w = 0.72 + 0.62 * v * v, f = 1 + 0.05 * Math.cos((u - 0.5) * 40) * v; return [x - Math.sin(a) * w * f, 0.2 + v * tall * (1 - 0.26 * Math.abs(u - 0.5) ** 1.5), z + 0.85 - Math.cos(a) * (0.72 + 0.10 * v) - 0.55 * v * v]; }, 30, 10, coral, TEAL, { thick: 0.12, inner: [scales, SEA], luck: 0.2, skin: (u, v) => [(u - 0.5) * 2.4 + 6, v * 3 + 6] });
    b.lathe(x, z + 0.15, [[0.2, 0.62], [0.5, 0.50], [0.82, 0.60], [0.92, 0.70], [0.97, 0.62], [0.95, 0.01]], coral, TEAL, { sides: 26 }).lathe(x, z + 0.15, [[0.93, 0.60], [1.03, 0.56], [1.07, 0.40], [1.08, 0.01]], veil, SEA, { sides: 26 });
    for (let n = 0; n < 9; n += 1) { const a = (n / 8 - 0.5) * 2.3, w = 1.36, y = 0.2 + tall * (1 - 0.26 * Math.abs(n / 8 - 0.5) ** 1.5); b.lathe(x - Math.sin(a) * w, z + 0.32 - Math.cos(a) * 0.82, [[y - 0.12, 0.02], [y, 0.10], [y + 0.12, 0.02]], KIND.lamp, LIGHT, { sides: 8 }); }
  }
  const dice = diceOf(21); for (let n = 0; n < 9; n += 1) { const a = (n / 8 - 0.5) * 2.5, [dx, dz] = at(1, a), x = dx * 4.0, z = cz + dz * 4.0; branch(b, [x, -0.1, z], ((v) => { const l = Math.hypot(...v); return v.map((w) => w / l); })([dx * 0.30, 1, dz * 0.30]), 1.05 - 0.4 * Math.abs(n / 8 - 0.5), 0.17, 4, dice, TEAL, "#7cd8f5", 0.52); }
  return b;
};
/** A lamp: a stalk that bends over, with a drop of light at its end, as deep fish carry theirs. */
const stalk = (b, { x, z, turn, tall }, low = false) => {
  const s = Math.sin(turn), c = -Math.cos(turn), out = (l, y, r) => [x + s * l, y, z + c * l, r], h = tall; tube(b, [out(0, -0.2, 0.17), out(-0.05, h * 0.3, 0.11), out(-0.16, h * 0.68, 0.080), out(0.05, h * 0.93, 0.062), out(0.55, h, 0.05), out(0.98, h - 0.28, 0.036), out(1.08, h - 0.72, 0.022)], skin, MAUVE, { sides: low ? 4 : 12, many: low ? 1 : 5 }); if (!low) for (let n = 0; n < 4; n += 1) { const a = n * 1.6 + turn; tube(b, [[x, 0.18, z, 0.09], [x + Math.sin(a) * 0.28, 0.08, z - Math.cos(a) * 0.28, 0.06], [x + Math.sin(a) * 0.55, -0.08, z - Math.cos(a) * 0.55, 0.02]], skin, MAUVE, { sides: 5, many: 2 }); }
  const lx = x + s * 1.08, lz = z + c * 1.08, y = h - 1.0; b.lathe(lx, lz, [[-0.30, 0.01], [-0.27, 0.06], [-0.20, 0.115], [-0.11, 0.145], [-0.02, 0.145], [0.07, 0.115], [0.16, 0.07], [0.25, 0.035], [0.33, 0.02]].map(([h_, r]) => [y + h_, r]), KIND.lamp, LIGHT, { sides: low ? 5 : 16 }); return b;
};
const TALL = 4.4;
/** Every lamp of the city is this one, larger or smaller: { shapes }. */
export const lampStalk = (low) => ({ shapes: [stalk(builder(), { x: 0, z: 0, turn: 0, tall: TALL }, low).done()], lights: [{ x: 0, y: TALL - 1, z: -1.08, big: 2.6, much: 0.55 }] });
/** Where they stand: { x, z, turn, s }. */
export const STALKS = Object.freeze(LAMPS.map(({ tall, ...one }) => Object.freeze({ ...one, s: tall / TALL })));
/** Ways and places, laid with scales of shell between low borders of coral. */
const ground = (b) => {
  const ring = (r, many = 128) => circle(0, 0, r, many); b.flat(ring(COURT), 0, scales, DARK, { luck: 0.2 }); b.band(ring(RING[1], 160), ring(RING[0], 160), 0, scales, DARK, { luck: 0.4 });
  const lip = (a0, a1, r) => { const n = Math.max(2, Math.ceil(((a1 - a0) * r) / 1.6)); tube(b, Array.from({ length: n + 1 }, (_, k) => { const [x, z] = at(r, a0 + ((a1 - a0) * k) / n); return [x, 0.05, z, 0.17 + 0.05 * hash(k, Math.round(r), 67)]; }), skin, MAUVE, { sides: 6, many: 1 }); };
  for (let q = 0; q < 4; q += 1) { const a = (q / 4) * TURN, gap = (r) => (WAY + 0.25) / r; for (const r of [COURT + 0.1, RING[0] - 0.1]) lip(a + gap(r), a + TURN / 4 - gap(r), r); const to = q === 2 ? LOOKOUT.z - 7 : RIM, [dx, dz] = at(1, a), [sx, sz] = at(1, a + Math.PI / 2), put = (r, s) => [dx * r + sx * s, dz * r + sz * s]; for (const [r0, r1] of [[COURT - 0.4, RING[0] + 0.1], [RING[1] - 0.1, to]]) { for (let r = r0; r < r1; r += 4) b.flat([put(r, -WAY), put(Math.min(r1, r + 4), -WAY), put(Math.min(r1, r + 4), WAY), put(r, WAY)], 0.006, scales, DARK, { luck: 0.6 }); for (const s of [-1, 1]) tube(b, [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => { const [x, z] = put(r0 + 0.6 + ((r1 - r0 - 1.2) * k) / 8, s * (WAY + 0.12)); return [x, 0.05, z, 0.18]; }), skin, MAUVE, { sides: 6, many: 1 }); } }
  for (const { x, z, turn } of HOMES) { const to = (l, s) => { const c = Math.cos(turn), e = Math.sin(turn); return [x + e * l + c * s, z - c * l + e * s]; }; b.flat([to(5.3, -1.5), to(9.2, -1.9), to(9.2, 1.9), to(5.3, 1.5)], 0.004, scales, DARK, { luck: 0.7 }); }
  // The lookout over the trench.
  const { z, r } = LOOKOUT; b.flat(circle(0, z, r, 48), 0.012, scales, DARK, { luck: 0.9 }); b.lathe(0, z, [[-7, r * 0.55], [-3, r * 0.86], [-0.7, r + 0.1], [0.0, r + 0.12]], rock, HUES.rock, { sides: 40 });
  // (Its rail: two stems that wind round each other, held by forked feet, with a small light in every second fork.)
  const [from, all] = [0.75, TURN - 1.5], rail = (a, y, out = 0) => [Math.sin(a) * (r - 0.25 + out), y, z - Math.cos(a) * (r - 0.25 + out)]; for (const s of [0, Math.PI]) tube(b, Array.from({ length: 97 }, (_, n) => { const t = n / 96, e = t * 88 + s; return [...rail(from + t * all, 1.08 + 0.065 * Math.sin(e), 0.065 * Math.cos(e)), 0.062 + 0.012 * Math.sin(n * 0.9 + s)]; }), skin, MAUVE, { sides: 9, many: 2 });
  for (let n = 0; n <= 14; n += 1) { const a = from + (n / 14) * all, foot = rail(a, -0.1), knee = rail(a + 0.01, 0.42); tube(b, [[...foot, 0.15], [...rail(a, 0.08), 0.095], [...knee, 0.065]], skin, MAUVE, { sides: 9, many: 3 }); for (const s of [-1, 1]) tube(b, [[...knee, 0.066], [...rail(a + s * 0.045, 0.72), 0.05], [...rail(a + s * 0.10, 1.06), 0.055]], skin, MAUVE, { sides: 8, many: 4 }); if (n % 2) { const [x, y, w] = rail(a, 0.66); b.lathe(x, w, [[y - 0.10, 0.004], [y - 0.07, 0.045], [y, 0.066], [y + 0.07, 0.045], [y + 0.10, 0.004]], KIND.lamp, LIGHT, { sides: 12 }); } }
  return b;
};
/** The whole city but its trees and homes: { shapes, lamps, lights }. `cell`: how finely the great tree's skin is worked out, in metres. */
export const cityInSteps = function* (cell = 0.6) {
  const b = builder(), lamps = [], lights = []; ground(b); yield; hall(b); yield; for (const { x, z, turn, s } of STALKS) lamps.push({ x: x + Math.sin(turn) * 1.08 * s, y: (TALL - 1.1) * s, z: z - Math.cos(turn) * 1.08 * s, tint: LIGHT, power: 26, reach: 14, pool: 7, bright: 0.11 }); const { flesh, b: rest, lights: own } = tree({ roots: 8, foot: 23, hall: 14.5, waist: 7.4, tall: 60, thick: 1.95, seed: 1, cell, soft: 0.8, off: 0.5, homes: [[0.35, 27, 27, 10.2], [2.55, 25, 35.5, 8.4], [4.25, 28, 22.5, 9.2], [5.45, 22, 44, 6.4], [1.45, 21.5, 48, 5.6]] });
  lights.push(...own); lamps.push({ x: 0, y: 9.4, z: 0, tint: LIGHT, power: 420, reach: 30, pool: 19, bright: 0.16 }, { x: 0, y: 3.4, z: -3.2, tint: LIGHT, power: 30, reach: 11, pool: 5, bright: 0.10 }); for (const { x, z } of TREES) lamps.push({ x, y: 4.6, z, tint: LIGHT, power: 95, reach: 19, pool: 10, bright: 0.13 });
  yield; const skin_ = flesh.done(skin, MAUVE); yield; return { shapes: [b.done(), skin_, rest.done()], lamps, lights };
};
export const cityParts = () => { const work = cityInSteps(); for (;;) { const now = work.next(); if (now.done) return now.value; } };
export { HALL, PALE };
