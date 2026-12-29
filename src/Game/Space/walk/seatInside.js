/*! Open Historia — the house of the government behind its doors and its great window © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The doors, the emblem over them, the entrance hall one sees through the doors and the council's chamber behind the great window (towers.js `seat` leaves both open).
// Metres: x along the front, y up from the paving, z out to the square; the doors stand at 0, which is OUT metres before the middle of the house.
import { InstancedMesh, BufferGeometry, Matrix4 } from "three";
import { regalia } from "../human/regalia.js";
import { SHIPPED } from "../human/tones.js";
import { lightRoom, workOut } from "./roomLight.js";
import { paneStuff, roomStuff } from "./roomStuff.js";
import { builder, circle, KIND, rounded } from "./shapes.js";
import { createStuff } from "./stuff.js";

// (Steel, white plates and walls cast from the ground of the place: `clays` is claysOf in human/tones.js.)
const { panel, printed, metal, lamp, paint, trodden } = KIND, { orange: ORANGE, blue: BLUE, cool: COOL, dark: DARK } = SHIPPED, STEEL = "#a3a9ad", FINE = "#c3c8cb", PLATE = "#dcddda", CARPET = "#3a4147", SEATS = "#30363b", RED = "#5e1218", BRASS = "#8a6a35", MARBLE = "#16181b";
export const OUT = 7.2;
/** Whether somebody at x, z stands before the doors of one of these (`homes`: plan.js cityOf). They never open: one looks in through the glass. */
export const beforeDoors = (homes, x, z) => homes.some((one) => { if (one.kind !== "seat") return false; const out = (z - one.z) * (one.look ? 1 : -1) - OUT; return Math.abs(x - one.x) < 4 && out > -1 && out < 5; });
const FLOOR = 0.82, CEIL = 6.2, HALF = 5.2, BACK = -10, UP = 6.62, TOP = 14.3, WIDE = 5.5, REAR = -9.2, CASE = -3.2;
/** The great window: how far it reaches to each side at its foot, its middle and its top. */
export const WINDOW = Object.freeze([[6.9, 4.3], [9.75, 5.6], [13.9, 3.9]]);
const sideAt = (y) => { const [a, b, c] = WINDOW; if (y < a[0] || y > c[0]) return 0; const [p, q] = y < b[0] ? [a, b] : [b, c]; return p[1] + ((y - p[0]) / (q[0] - p[0])) * (q[1] - p[1]); };
/** The way in: half as wide as it is, and how high. */
export const DOORWAY = Object.freeze({ half: 2.55, high: 4.7 });

// A ring that lies flat, square through.
const hoop = (b, x, z, r, w, y0, y1, kind, hex, sides = 40) => b.lathe(x, z, [[y0, r - w], [y0, r + w], [y1, r + w], [y1, r - w], [y0, r - w]], kind, hex, { sides });
// A line of round bars through points.
const wire = (b, points, r, kind, hex, how) => { for (let n = 1; n < points.length; n += 1) b.bar(points[n - 1], points[n], r, kind, hex, how); };
const oval = (x, y, z, rx, ry, turn, from = 0, to = 6.2832, steps = 40) => Array.from({ length: steps + 1 }, (_, n) => { const a = from + ((to - from) * n) / steps, u = Math.cos(a) * rx, v = Math.sin(a) * ry; return [x + u * Math.cos(turn) - v * Math.sin(turn), y + u * Math.sin(turn) + v * Math.cos(turn), z]; });
/** The emblem, in relief: a world with its ring and three stars in a wreath. `r`: half as high as it is. */
const emblem = (b, x, y, z, r, clay, hex = STEEL) => {
  const disc = (out, deep, kind, tint) => b.sheet((s, t) => { const a = -s * 6.2832, k = Math.min(1, t * 1.25) * out, up = deep * (t < 0.8 ? 1 : 1 - (t - 0.8) * 5); return [x + Math.cos(a) * k, y + Math.sin(a) * k, z + up]; }, 48, 5, kind, tint);
  disc(r * 0.8, 0.04 * r, paint, DARK); wire(b, oval(x, y, z + 0.04 * r, r * 0.8, r * 0.8, 0), r * 0.045, metal, hex, { sides: 8 });
  const w = r * 0.36; b.sheet((s, t) => { const a = -s * 6.2832, k = Math.sin((t * Math.PI) / 2) * w; return [x + Math.cos(a) * k, y - r * 0.06 + Math.sin(a) * k, z + 0.04 * r + Math.cos((t * Math.PI) / 2) * w * 0.55]; }, 32, 10, printed, clay);
  // (Its ring goes before the world below and behind it above.)
  const ring = oval(x, y - r * 0.06, z, r * 0.64, r * 0.17, 0.42).map(([px, py], n) => { const front = Math.sin((n / 40) * 6.2832) < 0; return [px, py, z + r * (front ? 0.27 : 0.07)]; }); wire(b, ring, r * 0.028, metal, FINE, { sides: 6 });
  for (const [sx, sy, k] of [[-0.38, 0.44, 0.1], [0, 0.56, 0.12], [0.38, 0.44, 0.1]]) { const c = [x + sx * r, y + sy * r, z + 0.12 * r]; for (let n = 0; n < 5; n += 1) { const p = (m, q) => { const a = Math.PI / 2 + ((n + m) * 6.2832) / 5; return [x + sx * r + Math.cos(a) * k * r * q, y + sy * r + Math.sin(a) * k * r * q, z + 0.045 * r]; }; b.quad([c, p(-0.5, 0.42), p(0, 1), p(0, 1)], metal, FINE).quad([c, p(0, 1), p(0.5, 0.42), p(0.5, 0.42)], metal, FINE); } }
  for (const e of [-1, 1]) { wire(b, oval(x, y, z + 0.03 * r, r * 0.95, r * 0.95, 0, -Math.PI / 2 + e * 0.12, -Math.PI / 2 + e * 2.5, 18), r * 0.018, metal, hex, { sides: 6 }); for (let n = 0; n < 11; n += 1) for (const s of [-1, 1]) { const a = -Math.PI / 2 + e * (0.3 + n * 0.205), long = r * 0.2 * (1 - n * 0.025), px = x + Math.cos(a) * r * 0.95, py = y + Math.sin(a) * r * 0.95, way = a + e * (Math.PI / 2 - s * 0.55), c = Math.cos(way), q = Math.sin(way), wide = long * 0.2, up = z + 0.03 * r; b.quad([[px, py, up], [px + c * long * 0.5 + q * wide, py + q * long * 0.5 - c * wide, up + 0.02 * r], [px + c * long, py + q * long, up], [px + c * long * 0.5, py + q * long * 0.5, up + 0.07 * r]], metal, hex).quad([[px, py, up], [px + c * long * 0.5, py + q * long * 0.5, up + 0.07 * r], [px + c * long, py + q * long, up], [px + c * long * 0.5 - q * wide, py + q * long * 0.5 + c * wide, up + 0.02 * r]], metal, hex); } }
};

/** What stands in the open doorway and over it. */
export const doors = (clays) => {
  const b = builder(), y0 = FLOOR - 0.02, bar = (x, w, a, c, d = 0.07) => b.box(x, 0, w, d, a, c, metal, STEEL), top = 3.7, W = DOORWAY.half;
  // Four posts and two beams, a lattice over the doors and in the sides.
  for (const x of [-W + 0.06, -1.4, 1.4, W - 0.06]) bar(x, 0.075, y0, DOORWAY.high, 0.11); b.box(0, 0, W, 0.13, top, top + 0.13, metal, STEEL).box(0, 0, W, 0.1, DOORWAY.high - 0.1, DOORWAY.high, metal, STEEL).box(0, 0, W, 0.12, y0 - 0.02, y0 + 0.02, metal, "#6c7276");
  for (const x of [-0.95, -0.48, 0, 0.48, 0.95]) bar(x, 0.014, top, DOORWAY.high, 0.03); wire(b, oval(0, 4.17, 0, 0.36, 0.36, 0), 0.02, metal, STEEL, { sides: 6 }); for (const e of [-1, 1]) { bar(e * 1.95, 0.014, y0, DOORWAY.high, 0.03); for (const y of [y0 + 0.5, 1.95, 2.9]) bar(e * 1.95, 0.5, y, y + 0.03, 0.03); b.box(e * 1.95, 0, 0.5, 0.05, y0, y0 + 0.42, metal, STEEL); }
  // Two wings: a wide frame, a panel with a moulding below, glass in it with bars, and a tall handle.
  for (const e of [-1, 1]) {
    const x = e * 0.665, w = 0.65; for (const [ox, hw, a, c] of [[-w + 0.07, 0.07, y0 + 0.02, top], [w - 0.07, 0.07, y0 + 0.02, top], [0, w, y0 + 0.02, y0 + 0.62], [0, w, top - 0.14, top - 0.01], [0, w, 2.42, 2.49]]) bar(x + ox, hw, a, c, 0.04);
    for (const [ox, oy, hw, hh] of [[0, 0.1, 0.5, 0.012], [0, 0.54, 0.5, 0.012], [-0.5, 0.32, 0.012, 0.22], [0.5, 0.32, 0.012, 0.22]]) b.box(x + ox, 0.045, hw, 0.012, y0 + oy - hh, y0 + oy + hh, metal, FINE); for (const ox of [-0.17, 0.17]) bar(x + ox, 0.01, y0 + 0.62, top - 0.14, 0.02);
    const hx = e * 0.1; b.bar([hx, 1.35, 0.15], [hx, 2.75, 0.15], 0.024, metal, FINE, { sides: 12 }); for (const y of [1.45, 2.65]) b.bar([hx, y, 0.03], [hx, y, 0.15], 0.016, metal, FINE, { sides: 8 }).lathe(hx, 0.15, [[y - 0.05, 0.026], [y - 0.03, 0.034], [y + 0.03, 0.034], [y + 0.05, 0.026]], metal, FINE, { sides: 12 });
    for (const y of [1.1, 2.3, 3.45]) b.bar([e * 1.31, y - 0.1, 0.07], [e * 1.31, y + 0.1, 0.07], 0.022, metal, FINE, { sides: 8 });
  }
  emblem(b, 0, 5.56, 2.33, 0.86, clays[0]);
  return b.done();
};
/** The glass in the doors and in the great window. */
export const glass = () => {
  const b = builder(), put = (x0, x1, y0, y1, luck, z = 0) => b.quad([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], KIND.glass, "#ffffff", { luck }); put(-1.4, 1.4, 3.83, 4.6, 0.31); for (const e of [-1, 1]) { put(e * 0.665 - 0.55, e * 0.665 + 0.55, 1.42, 3.56, 0.5 + e * 0.2); put(e * 1.95 - 0.5, e * 1.95 + 0.5, 1.22, 3.7, 0.4 + e * 0.3); put(e * 1.95 - 0.5, e * 1.95 + 0.5, 3.83, 4.6, 0.45 + e * 0.13); }
  const lines = [-5.6, -2.6, 0, 2.6, 5.6]; for (const [[y0], [y1]] of [[WINDOW[0], WINDOW[1]], [WINDOW[1], WINDOW[2]]]) for (let n = 0; n < 4; n += 1) { const at = (l, y) => Math.max(-sideAt(y), Math.min(sideAt(y), l)); b.quad([[at(lines[n], y0), y0, -0.22], [at(lines[n + 1], y0), y0, -0.22], [at(lines[n + 1], y1), y1, -0.22], [at(lines[n], y1), y1, -0.22]], KIND.glass, "#ffffff", { luck: 0.13 * n + y0 / 40 }); }
  // (And round the crown.)
  { const w = 0.31, y0 = FLOOR + 0.9, y1 = FLOOR + 1.336; for (let n = 0; n < 4; n += 1) { const c = Math.cos(n * 1.5708), q = Math.sin(n * 1.5708), at = (u, y) => [u * c + w * q, y, CASE - u * q + w * c]; b.quad([at(-w, y0), at(w, y0), at(w, y1), at(-w, y1)], KIND.glass, "#ffffff", { luck: 0.2 * n }); } }
  return b.done();
};

const LAMPS = Object.freeze([[0, 4.75, -4.6, 7, 1.5], [-3.9, 4.4, -2.4, 3, 0.3], [3.9, 4.4, -2.4, 3, 0.3], [0, 5.6, -8.6, 4, 0.4], [-2.9, 11.6, -3.1, 8, 1.2], [2.9, 11.6, -3.1, 8, 1.2], [0, 11.6, -6.4, 9, 1.2]]);
/** The hall and the chamber over it. */
export const rooms = (clays) => {
  const STONE = clays[2], RUST = clays[0];
  const b = builder(), shell = (w, back, y0, y1, wall, kind, ceiling) => b.quad([[-w, y0, back], [w, y0, back], [w, y1, back], [-w, y1, back]], kind, wall).quad([[-w, y0, -0.36], [-w, y0, back], [-w, y1, back], [-w, y1, -0.36]], kind, wall).quad([[w, y0, back], [w, y0, -0.36], [w, y1, -0.36], [w, y1, back]], kind, wall).quad([[-w, y1, back], [w, y1, back], [w, y1, -0.36], [-w, y1, -0.36]], paint, ceiling);
  // --- The hall: a floor of polished stone with a carpet up to broad stairs, pillars, a ring of light.
  shell(HALF, BACK, FLOOR, CEIL, STONE, printed, PLATE); b.quad([[-HALF, FLOOR, 0], [HALF, FLOOR, 0], [HALF, FLOOR, BACK], [-HALF, FLOOR, BACK]], KIND.paving, "#bfbab1"); for (const e of [-1, 1]) b.quad([[e < 0 ? -HALF : DOORWAY.half, FLOOR, -0.36], [e < 0 ? -HALF : DOORWAY.half, CEIL, -0.36], [e < 0 ? -DOORWAY.half : HALF, CEIL, -0.36], [e < 0 ? -DOORWAY.half : HALF, FLOOR, -0.36]], panel, STONE);
  hoop(b, 0, -3.2, 1.7, 0.09, FLOOR, FLOOR + 0.004, metal, STEEL); hoop(b, 0, -3.2, 1.5, 0.03, FLOOR, FLOOR + 0.004, lamp, BLUE);
  const rise = 0.165, run = 0.32, first = -6.1; for (let n = 0; n < 7; n += 1) { const z1 = first - n * run, y = FLOOR + (n + 1) * rise; b.box(0, (z1 + BACK) / 2, 2.9, (z1 - BACK) / 2, y - rise, y, panel, PLATE).box(0, z1 + 0.005, 2.9, 0.012, y - 0.035, y + 0.003, metal, STEEL); b.box(0, z1 - run / 2 + 0.006, 1.05, run / 2, y - rise, y + 0.012, trodden, RED); } const up = FLOOR + 7 * rise; b.box(0, (first - 7 * run + BACK) / 2, 1.05, (first - 7 * run - BACK) / 2, up, up + 0.012, trodden, RED);
  b.box(0, -3.35, 1.05, 2.74, FLOOR, FLOOR + 0.014, trodden, RED); for (const e of [-1, 1]) b.box(e * 0.96, -3.35, 0.03, 2.74, FLOOR, FLOOR + 0.017, trodden, BRASS);
  // (Black marble and brass under the throne, and a pillar of it for the crown, which lies on a cushion under glass.)
  for (const [w, d, y0, y1] of [[1, 0.72, up, up + 0.07], [0.9, 0.64, up + 0.07, up + 0.14]]) b.box(0, -9.2, w, d, y0, y1, paint, MARBLE).box(0, -9.2, w + 0.006, d + 0.006, y1 - 0.016, y1 - 0.004, metal, BRASS);
  for (const [w, y0, y1, hex] of [[0.36, 0, 0.1, MARBLE], [0.365, 0.1, 0.115, BRASS], [0.27, 0.115, 0.82, MARBLE], [0.365, 0.82, 0.835, BRASS], [0.36, 0.835, 0.9, MARBLE]]) b.box(0, CASE, w, w, FLOOR + y0, FLOOR + y1, hex === BRASS ? metal : paint, hex, { r: 0.02 }); 
  // (Plump, drawn in between its corners, pressed down where the crown lies.)
  const PILLOW = 0.23, puff = (u, t, up_) => { const x = u * 2 - 1, z = 1 - t * 2, edge = Math.sqrt(Math.max(0, (1 - x ** 4) * (1 - z ** 4))), dent = up_ > 0 ? 0.018 * Math.exp(-((x * x + z * z) * 2.2)) : 0; return [x * PILLOW * (1 - 0.1 * (1 - z * z) * x * x), FLOOR + 0.948 + up_ * 0.046 * edge ** 0.7 - dent, CASE + z * PILLOW * (1 - 0.1 * (1 - x * x) * z * z)]; };
  b.sheet((u, t) => puff(u, t, 1), 24, 24, KIND.cloth, RED).sheet((u, t) => puff(1 - u, t, -1), 24, 12, KIND.cloth, RED);
  for (const s of [-1, 1]) for (const e of [-1, 1]) b.box(s * 0.31, CASE + e * 0.31, 0.005, 0.005, FLOOR + 0.9, FLOOR + 1.34, metal, BRASS); for (const e of [-1, 1]) b.box(0, CASE + e * 0.31, 0.31, 0.005, FLOOR + 1.332, FLOOR + 1.342, metal, BRASS).box(e * 0.31, CASE, 0.005, 0.31, FLOOR + 1.332, FLOOR + 1.342, metal, BRASS);
  for (const e of [-1, 1]) {
    // (Beside the stairs a rail on thin posts.)
    const y = (n) => FLOOR + (n + 1) * rise, z = (n) => first - (n + 0.5) * run; for (let n = 0; n < 7; n += 1) b.bar([e * 2.8, y(n), z(n)], [e * 2.8, y(n) + 0.9, z(n)], 0.016, metal, STEEL, { sides: 8 }); b.bar([e * 2.8, y(0) + 0.9, z(0) + 0.1], [e * 2.8, y(6) + 0.9, z(6)], 0.032, metal, FINE, { sides: 10 }).bar([e * 2.8, y(6) + 0.9, z(6)], [e * 2.8, y(6) + 0.9, BACK], 0.032, metal, FINE, { sides: 10 });
    for (const pz of [-2, -5, -8.4]) b.lathe(e * 3.35, pz, [[FLOOR, 0.42], [FLOOR + 0.16, 0.42], [FLOOR + 0.2, 0.36], [FLOOR + 0.3, 0.33], [CEIL - 0.42, 0.28], [CEIL - 0.36, 0.33], [CEIL - 0.2, 0.42], [CEIL, 0.44]], panel, PLATE, { sides: 28 }).lathe(e * 3.35, pz, [[FLOOR + 0.3, 0.338], [FLOOR + 0.31, 0.352], [FLOOR + 0.38, 0.352], [FLOOR + 0.39, 0.33]], metal, STEEL, { sides: 28 }).lathe(e * 3.35, pz, [[CEIL - 0.5, 0.28], [CEIL - 0.49, 0.302], [CEIL - 0.44, 0.302], [CEIL - 0.43, 0.28]], metal, STEEL, { sides: 28 });
    // Slabs of the deeper clay on the walls, a bench before them, a great plant either side of the stairs.
    for (const pz of [-1.6, -3.5, -5.4, -7.3, -9.1]) { b.box(e * (HALF - 0.03), pz, 0.04, 0.78, FLOOR + 0.3, CEIL - 0.9, printed, RUST, { luck: 0.1 * -pz }); for (const s of [-1, 1]) b.box(e * (HALF - 0.07), pz + s * 0.78, 0.03, 0.02, FLOOR + 0.3, CEIL - 0.9, metal, STEEL); }
    b.box(e * 4.65, -3.5, 0.24, 0.9, FLOOR + 0.36, FLOOR + 0.46, paint, SEATS, { r: 0.06 }); for (const s of [-0.7, 0.7]) b.box(e * 4.65, -3.5 + s, 0.2, 0.03, FLOOR, FLOOR + 0.36, metal, STEEL);
    const px = e * 3.35, pz = -6.6; b.lathe(px, pz, [[FLOOR, 0.24], [FLOOR + 0.1, 0.27], [FLOOR + 0.52, 0.36], [FLOOR + 0.56, 0.36], [FLOOR + 0.5, 0.31], [FLOOR + 0.48, 0.001]], panel, PLATE, { sides: 28 }); for (let n = 0; n < 22; n += 1) { const a = n * 2.4, lean = 0.25 + 0.75 * (n / 22), long = 1.75 - 0.6 * (n / 22), c = Math.cos(a), s = Math.sin(a), wide = 0.11; b.sheet((u, t) => { const out = lean * long * t * (0.55 + 0.45 * t), high = long * t * (1 - 0.42 * lean * t), w = (u * 2 - 1) * wide * Math.sin(Math.PI * Math.min(1, 0.08 + t * 0.95)), fold = Math.abs(u * 2 - 1) * 0.03; return [px + c * out - s * w, FLOOR + 0.5 + high + fold, pz + s * out + c * w]; }, 2, 7, paint, ["#3f6a35", "#4c7a3c", "#35592f"][n % 3], { both: true }); }
    // A lamp on each side near the doors.
    b.bar([e * 3.9, CEIL, -2.4], [e * 3.9, 4.75, -2.4], 0.012, metal, STEEL).lathe(e * 3.9, -2.4, [[4.45, 0.02], [4.47, 0.12], [4.55, 0.19], [4.65, 0.19], [4.73, 0.12], [4.75, 0.02]], lamp, COOL, { sides: 24 });
  }
  hoop(b, 0, -4.6, 1.25, 0.05, 4.86, 5, metal, STEEL, 48); hoop(b, 0, -4.6, 1.25, 0.04, 4.82, 4.86, lamp, COOL, 48); hoop(b, 0, -4.6, 0.7, 0.04, 5.2, 5.32, metal, STEEL, 40); hoop(b, 0, -4.6, 0.7, 0.032, 5.16, 5.2, lamp, COOL, 40); for (let n = 0; n < 6; n += 1) { const a = (n / 6) * 6.2832, c = Math.cos(a), s = Math.sin(a); b.bar([c * 1.25, 5, -4.6 + s * 1.25], [c * 0.7, 5.2, -4.6 + s * 0.7], 0.008, metal, STEEL, { sides: 4 }).bar([c * 0.7, 5.32, -4.6 + s * 0.7], [0, CEIL, -4.6], 0.008, metal, STEEL, { sides: 4 }); }
  for (let n = 0; n < 5; n += 1) b.box(0, -1.2 - n * 1.95, HALF, 0.11, CEIL - 0.16, CEIL, panel, PLATE); emblem(b, 0, 5.32, BACK + 0.04, 0.7, clays[1]);
  for (const e of [-1, 1]) b.quad([[e * 2.3 - 0.55, up + 0.2, BACK + 0.05], [e * 2.3 + 0.55, up + 0.2, BACK + 0.05], [e * 2.3 + 0.55, CEIL - 0.3, BACK + 0.05], [e * 2.3 - 0.55, CEIL - 0.3, BACK + 0.05]], printed, RUST);
  // --- The chamber: ribs of clay behind the chair, a ceiling in squares, three rings of light, a gallery on both sides.
  shell(WIDE, REAR, UP, TOP, STONE, printed, PLATE); b.quad([[-WIDE, UP, 0], [WIDE, UP, 0], [WIDE, UP, REAR], [-WIDE, UP, REAR]], trodden, CARPET); for (const e of [-1, 1]) for (const [y0, y1, s0, s1] of [[UP, WINDOW[0][0], 0, 0], [WINDOW[0][0], WINDOW[1][0], WINDOW[0][1], WINDOW[1][1]], [WINDOW[1][0], WINDOW[2][0], WINDOW[1][1], WINDOW[2][1]], [WINDOW[2][0], TOP, 0, 0]]) { const row = [[e * s0, y0, -0.36], [e * s1, y1, -0.36], [e * WIDE, y1, -0.36], [e * WIDE, y0, -0.36]]; b.quad(e > 0 ? row : row.reverse(), panel, STONE); }
  for (let n = 0; n < 30; n += 1) b.box(-4.35 + n * 0.3, REAR + 0.07, 0.1, 0.07, UP, TOP - 1.3, printed, n % 2 ? RUST : clays[3]); b.box(0, REAR + 0.1, 4.6, 0.12, TOP - 1.3, TOP - 1.12, metal, STEEL); emblem(b, 0, 11.1, REAR + 0.16, 1.35, clays[1]);
  for (let n = 0; n < 5; n += 1) b.box(0, -0.9 - n * 1.95, WIDE, 0.13, TOP - 0.34, TOP, panel, PLATE); for (let n = 0; n < 6; n += 1) b.box(-4.9 + n * 1.96, REAR / 2, 0.13, -REAR / 2, TOP - 0.3, TOP, panel, PLATE);
  for (const e of [-1, 1]) { b.box(e * 4.95, REAR / 2 - 0.3, 0.55, -REAR / 2 - 0.4, 9.6, 9.85, panel, PLATE); for (let n = 0; n < 9; n += 1) b.bar([e * 4.55, 9.85, -1 - n * 0.95], [e * 4.55, 10.7, -1 - n * 0.95], 0.018, metal, STEEL, { sides: 6 }); b.box(e * 4.55, REAR / 2 - 0.3, 0.05, -REAR / 2 - 0.4, 10.7, 10.77, metal, FINE); for (const z of [-2.2, -5, -7.8]) b.lathe(e * 4.7, z, [[UP, 0.2], [9.6, 0.17]], panel, PLATE, { sides: 20 }).lathe(e * 4.7, z, [[9.85, 0.17], [TOP - 0.3, 0.15]], panel, PLATE, { sides: 20 }); }
  for (const [x, y, z] of LAMPS.slice(4)) { hoop(b, x, z, 0.95, 0.055, y + 0.08, y + 0.24, metal, STEEL, 40); hoop(b, x, z, 0.95, 0.045, y + 0.03, y + 0.08, lamp, COOL, 40); for (let n = 0; n < 4; n += 1) { const a = n * 1.5708 + 0.4; b.bar([x + Math.cos(a) * 0.95, y + 0.24, z + Math.sin(a) * 0.95], [x, y + 1.5, z], 0.008, metal, STEEL, { sides: 4 }); } b.bar([x, y + 1.5, z], [x, TOP, z], 0.014, metal, STEEL); }
  // (Seats in a half round before the chair, and its desk.)
  for (const r of [2.6, 3.7]) for (let n = 0; n < 11; n += 1) { const a = 0.35 + (n / 10) * (Math.PI - 0.7), x = Math.cos(a) * r, z = -6.6 + Math.sin(a) * r, y = UP + (r > 3 ? 0.3 : 0); b.block(rounded(x, z, 0.24, 0.05, 0.04, Math.PI / 2 - a), y + 0.4, y + 1.15, paint, SEATS, { under: true }); } b.box(0, -7.6, 1.2, 0.35, UP, UP + 1.05, printed, clays[1], { r: 0.1 }).box(0, -7.24, 1.1, 0.012, UP + 0.86, UP + 0.89, lamp, BLUE).block(circle(0, -7.6, 0.12, 16), UP + 1.05, UP + 1.07, metal, STEEL);
  return b.done();
};

/** Sets it into the house: { meshes, dispose }. `seat`: { x, z, turn } where its doors stand. */
export const createInside = (all, { x, z, turn }, clays) => {
  const place = new Matrix4().makeRotationY(turn).setPosition(x, 0, z), one = (shape, stuff) => { const mesh = new InstancedMesh(shape, stuff, 1); mesh.setMatrixAt(0, place); return mesh; };
  const front = one(doors(clays), createStuff(all)), pane = one(glass(), paneStuff(all)), room = one(new BufferGeometry(), roomStuff(all, { key: "seat", lamps: LAMPS })), finery = regalia([{ name: "throne", at: [0, FLOOR + 7 * 0.165 + 0.14, -9.24], reach: 130, own: [[0, 4.6, -7.4, 1.2]] }, { name: "crown", at: [0, FLOOR + 0.974, CASE], reach: 45, own: [[0.12, FLOOR + 1.75, CASE + 0.4, 1.6], [-0.5, FLOOR + 1.5, CASE + 0.5, 1]] }], { place, lamps: LAMPS.slice(0, 4), all }), meshes = [front, room, pane]; front.castShadow = front.receiveShadow = true; pane.renderOrder = 3; room.visible = false; let gone = false;
  workOut(lightRoom(rooms(clays), { lamps: LAMPS, from: [-6.1, 0.7, -10.2], to: [6.1, 14.5, 0.4], cell: 0.1, longest: 0.34, opening: (px, y) => (y > FLOOR && y < DOORWAY.high && Math.abs(px) < DOORWAY.half) || Math.abs(px) < sideAt(y) }), () => gone, (shape) => { room.geometry.dispose(); room.geometry = shape; room.visible = true; room.computeBoundingSphere(); });
  return { meshes: [...meshes, ...finery.meshes], dispose() { gone = true; finery.dispose(); for (const mesh of meshes) { mesh.geometry.dispose(); mesh.material.dispose(); mesh.dispose(); } } };
};
