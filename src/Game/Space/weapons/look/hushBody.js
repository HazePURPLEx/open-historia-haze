/*! Open Historia — the Hush's own body, built plate by plate © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A black pyramid that hangs point down over a world, 120 km wide; its point hangs free of it, and four needles go round it. All of it is shape (forge.js, large.js). In km, y up; one of its own lengths is 92 of them.
import { IS, way } from "../../made/ships/forge.js";
import { nozzle } from "./nozzle.js";
import { built, TRENCH, TURN } from "./large.js";

const M = 0.016, LONG = 92, HIGH = -12, UP = [0, 1, 0], DOWN = [0, -1, 0], TOP = 24, HALF = 60, TIP = -74, { mix } = way;
const square = (y, more = 0) => { const k = HALF * ((y - TIP) / (TOP - TIP)) + more; return [[-k, y, -k], [k, y, -k], [k, y, k], [-k, y, k]]; };
const BLACK = { size: 900, is: IS.blue, city: 0, gap: 7, high: [6, 12], what: { panes: 0.0, vents: 0.02, machines: 0, layers: 0.12 } };
const band = (F, y0, y1, own, m0 = 0, m1 = 0) => { const a = square(y0, m0), b = square(y1, m1); for (let k = 0; k < 4; k += 1) { const m = (k + 1) % 4, mid = [(a[k][0] + a[m][0]) / 2, 0, (a[k][2] + a[m][2]) / 2]; for (let s = 0; s < 4; s += 1) F.clad(mix(a[k], a[m], s / 4), mix(a[k], a[m], (s + 1) / 4), mix(b[k], b[m], (s + 1) / 4), mix(b[k], b[m], s / 4), { out: own.flat ? [0, own.flat, 0] : way.unit([mid[0], -Math.hypot(...mid) * 0.5, mid[2]]), ...own }); } };
const lid = (F, y, out, own, more = 0, grid = 6) => { const [a, b, c, d] = square(y, more); for (let i = 0; i < grid; i += 1) for (let j = 0; j < grid; j += 1) { const p = (s, t) => mix(mix(a, b, s / grid), mix(d, c, s / grid), t / grid); F.clad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), { out, ...own }); } };
// Ridges down its four corners, of pale steel.
const ridges = (F, y0, y1) => { for (let k = 0; k < 4; k += 1) { const many = Math.round((y0 - y1) / 5); for (let n = 0; n < many; n += 1) { const a = square(y0 + ((y1 - y0) * n) / many)[k], b = square(y0 + ((y1 - y0) * (n + 0.94)) / many)[k], o = way.unit([a[0], -Math.abs(a[0]) * 1.2, a[2]]), G = F.frame(mix(a, b, 0.5), way.less(b, a), o), t = 0.5 + 0.5 * ((a[1] - TIP) / (TOP - TIP)); F.block(G, 0, 0, way.size(way.less(b, a)) / M, 190 * t, -90, 60 * t, { is: IS.steel, cut: [2, 2, 60 * t, 60 * t] }); } } };
const pyramid = (F, dice, fine) => {
  // Its faces: great black plates between slits, each slit a street of lit windows sunk into the wall.
  const cuts = [TOP, 17, 15.6, 2, 0.6, -13, -14.2, -27, -28.2, -40]; for (let k = 1; k < cuts.length; k += 1) { if (k % 2) band(F, cuts[k - 1], cuts[k], BLACK); else { band(F, cuts[k - 1], cuts[k], { ...TRENCH, size: 90, what: { panes: 0.75, vents: 0.05, machines: 0.1, layers: 0.05 } }, -2.2, -2.2); band(F, cuts[k - 1], cuts[k - 1], { flat: -1, size: 160, is: IS.works }, 0, -2.2); band(F, cuts[k], cuts[k], { flat: 1, size: 160, is: IS.works }, -2.2, 0); } }
  lid(F, -40, DOWN, { size: 150, is: IS.works, high: [4, 40], what: { machines: 0.5, panes: 0.15 } }, 0, 4);
  ridges(F, TOP, -40);
  // Its top: a black city in steps round a well.
  lid(F, TOP, UP, { size: 260, what: { machines: 0.3, panes: 0.12 } }); for (let ring = 0; ring < 4; ring += 1) { const k = 46 - ring * 11, high = 5 + ring * 5.5; for (let s = 0; s < 4; s += 1) for (let n = 0; n < 9 - ring * 2; n += 1) { const t = ((n + 0.5) / (9 - ring * 2)) * 2 - 1, p = [[t * k, -k], [k, t * k], [-t * k, k], [-k, -t * k]][s], tall = high * (0.55 + 0.8 * dice()), w = 3.1 + dice() * 1.6; const a = [[-w, -w], [w, -w], [w, w], [-w, w]].map(([x, z]) => [p[0] + x, TOP, p[1] + z]), b = a.map(([x, , z]) => [p[0] + (x - p[0]) * 0.72, TOP + tall, p[1] + (z - p[1]) * 0.72]); for (let i = 0; i < 4; i += 1) F.clad(a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i], { away: [p[0], TOP + tall / 2, p[1]], size: 170, what: { panes: 0.6 }, is: n % 3 ? IS.plate : IS.blue }); F.clad(...b, { out: UP, size: 120, what: { machines: 0.4 } }); if (dice() < 0.4) F.mast(F.frame([p[0], TOP + tall, p[1]], [1, 0, 0], UP), 260 + 240 * dice()); } }
  for (let k = 0; k < 4; k += 1) { const c = square(TOP, -5)[k]; nozzle(F, [c[0], TOP + 0.4, c[2]], UP, 190, fine); }
};
// The point, that hangs free under it.
const point = (F) => {
  band(F, -47, -58, BLACK); band(F, -58, -59, { ...TRENCH, what: { panes: 0.8 } }, -0.8, -0.8); band(F, -59, TIP + 0.05, { ...BLACK, size: 500 }); lid(F, -47, UP, { size: 150, is: IS.works, high: [4, 40], what: { machines: 0.5, panes: 0.1 } }, 0, 3);
  ridges(F, -47, TIP + 1);
};
// Four needles that go round with it, one off each corner.
const needles = (F) => {
  for (let k = 0; k < 4; k += 1) { const a = (k / 4) * TURN + Math.PI / 4, x = Math.cos(a) * 104, z = Math.sin(a) * 104, prof = [[30, 0.05], [12, 3.4], [6, 3.9], [5, 3.1], [2, 3.1], [1, 3.9], [-22, 2.2], [-52, 0.05]]; for (let n = 1; n < prof.length; n += 1) for (let s = 0; s < 6; s += 1) { const P = (i, j) => { const [y, r] = prof[i], b = (j / 6) * TURN + a; return [x + Math.cos(b) * r, y - 4, z + Math.sin(b) * r]; }; F.clad(P(n - 1, s), P(n - 1, s + 1), P(n, s + 1), P(n, s), { away: [x, (prof[n - 1][0] + prof[n][0]) / 2 - 4, z], ...(n > 2 && n < 6 ? { ...TRENCH, what: { panes: 0.7 } } : { ...BLACK, size: 400 }) }); } }
};

const at = (y) => (y - HIGH) / LONG;
/** Its lit slits: each a square round it, as { y, k: half as wide, low: it is on the point }; where the light between it and its point is; and how far off its needles are, in its own lengths. */
export const SLITS = Object.freeze([16.3, 1.3, -13.6, -27.6, -58.5].map((y) => Object.freeze({ y: at(y), k: (HALF * ((y - TIP) / (TOP - TIP)) - 0.9) / LONG, low: y < -45 }))), GAP = at(-43.5), OUT = 104 / LONG;
export const hushShapes = built({ metre: M, coarse: [2, 1.9], seed: 5, long: LONG, middle: [0, HIGH, 0] }, (start, dice, fine) => Object.fromEntries([["body", pyramid], ["point", point], ["needles", needles]].map(([key, make]) => { const F = start(); make(F, dice, fine); return [key, F.done()]; })));
