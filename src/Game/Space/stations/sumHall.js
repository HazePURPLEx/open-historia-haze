/*! Open Historia — the harbour of the station of the Ordin, as large as every harbour of its size © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As ironHall.js: hall.js draws it for whoever walks there, look.js the very same for whoever flies up (`sumSeen`). The inside of a sleeve of black sheets: straight frames, blades that point in, lines of light from its mouth to its end, and there
// a core between two towers, over the lift. Along x from its mouth (-) to the lift (+), across z, the floor at 0. Metres.
import { builder, KIND } from "../walk/shapes.js";
import { eight, heated } from "./ironStreet.js";
import { ball, block, CUT, gate, goods, here, INKS, line, plate, shrine, steps, strut } from "./sumStreet.js";
import { spot } from "./tide.js";
import { seenAs } from "./tideHall.js";
import { diceOf } from "./trenchStreet.js";

const { wall, deck, ray, core, edge } = CUT, { black: BLACK, dark: DARK, deck: DECK, ice: ICE } = INKS, TURN = Math.PI * 2, mix = (a, b, t) => a + (b - a) * t;
/** Where the last shrine stands: from there on the harbour is no way through. */
export const SHUT = ({ long, wide }) => [long / 2 - 4, wide - 3.4];
// What stands along the sides: [what, how far along, which side, how large]. Nothing where whoever works beside a ship stands, nor where one steps down.
const GOODS = [["cubes", -17.4, 1, 1.25], ["ball", 5.4, 1, 1.3], ["cubes", 8.6, 1, 1.35], ["rods", 12, 1, 1.4], ["rods", -13.4, -1, 1.3], ["ball", -9.6, -1, 1.2], ["cubes", 5.2, -1, 1.3], ["rods", 8.6, -1, 1.35], ["ball", 12, -1, 1.3], ["cubes", 15.6, -1, 1.3], ["ball", -20.4, 1, 1.4], ["cubes", -18, -1, 1.25], ["rods", 19.4, -1, 1.2]];
/** `it`: hallOf's (hall.js), `wall`: what wallOf there gives. `seen`: for whoever only sees it from outside, in fewer pieces. */
export const sumHall = (it, round, seen = false) => {
  const { r, long, wide, high } = it, b = builder(), lights = [], half = long / 2, { at, ribs } = round, side = wide - 0.75, dice = diceOf(7, 12), MANY = 9;
  { const rows = [-1, -0.8, -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.8, 1].map((k) => k * side), nx = Math.round(long / 2); b.sheet((u, v) => [mix(-half, half, u), 0, rows[Math.round((1 - v) * 10)]], nx, 10, deck, DECK, { luck: 0.6, skin: (u, v) => [mix(-half, half, u), rows[Math.round((1 - v) * 10)]] }); }
  // Where a ship stands: a line of light in the floor, and one of steel inside it. Along both sides a low step with a line of light under its edge.
  const c = wide - 3.4, frame = (k) => eight(-1, 0, half - 6 + k, c + k, 0.45); b.band(frame(0.10), frame(-0.02), 0.014, ray, ICE, { luck: 0.3 }).band(frame(-0.30), frame(-0.36), 0.014, edge, INKS.edge);
  for (const s of [-1, 1]) { block(b, here, [-half, half, Math.min(s * (wide - 0.7), s * (wide + 0.3)), Math.max(s * (wide - 0.7), s * (wide + 0.3))], 0, 0.14, { bevel: 0, hex: DARK }); line(b, [-half, 0.05, s * (wide - 0.72)], [half, 0.05, s * (wide - 0.72)], 0.014); }
  // The sleeve: nine flat sheets round it in every bay, every other one a hand's breadth farther in, with a line of light where two of them meet.
  const flat = (t0, t1, x0, x1, k, luck) => { const [z0, y0] = at(t0, k), [z1, y1] = at(t1, k), wide_ = Math.hypot(z1 - z0, y1 - y0); b.sheet((u, v) => [mix(x0, x1, v), mix(y0, y1, u), mix(z0, z1, u)], seen ? 1 : 2, seen ? 1 : 2, wall, BLACK, { luck, skin: (u, v) => [u * wide_, v * (x1 - x0)] }); };
  for (let k = 1; k < ribs.length; k += 1) for (let n = 0; n < MANY; n += 1) { const [t0, t1] = [n / MANY, (n + 1) / MANY]; flat(t0, t1, ribs[k - 1], ribs[k], 1, 0.05); if (n % 2 === 0 || n === 1 || n === MANY - 2) flat(t0 + 0.012, t1 - 0.012, ribs[k - 1] + 0.5, ribs[k] - 0.5, 1 - (n % 2 ? 0.28 : 0.5) / r, (0.13 + n * 0.29 + k * 0.17) % 1); }
  for (const n of [2, 4, 5, 7]) { const [z, y] = at(n / MANY, 1 - 0.32 / r); for (let k = 1; k < ribs.length; k += 1) { const [a, e] = [ribs[k - 1] + 0.45, ribs[k] - 0.45]; strut(b, [a, y, z], [e, y, z], n === 4 || n === 5 ? 0.10 : 0.05, n === 4 || n === 5 ? 0.05 : 0.05, { kind: ray, hex: ICE }); lights.push({ x: (a + e) / 2, y: y - (y > high ? 0.8 : 0), z: z * 0.95, r: 4.6, much: n === 4 || n === 5 ? 0.55 : 0.34, long: (e - a) / 2 }); } }
  // Frames, straight from corner to corner, and on them blades that point in and down.
  ribs.forEach((x, n) => { for (let m = 0; m < MANY; m += 1) { const [z0, y0] = at(m / MANY, 1 - 0.35 / r), [z1, y1] = at((m + 1) / MANY, 1 - 0.35 / r); strut(b, [x, y0, z0], [x, y1, z1], 0.30, 0.55, { luck: 0.1 + (m % 3) * 0.05 }); }
    for (const s of [0, 1]) { const m = (q) => (s ? 1 - q : q), way = s ? 1 : -1, z0 = at(m(0.16), 1 - 0.6 / r)[0]; if (!seen) for (const [y0, y1, d, w] of [[0, 9.4, 1.0, 0.34], [0, 6.2, 1.6, 0.22], [0, 3.4, 2.1, 0.13]]) { const out = Math.abs(z0) + 0.7, from = Math.max(wide - 0.9, Math.abs(at(m(0.02), 1)[0]) - d - 0.6), z = Math.sign(z0) * mix(from, out, 0.25); block(b, here, [x - w, x + w, Math.min(z, Math.sign(z0) * (out + 0.6)), Math.max(z, Math.sign(z0) * (out + 0.6))], y0, y1, { lean: [0, Math.sign(z0) * 0.9], bevel: 0.05, luck: (0.2 + d) % 1 }); } void way; void n; } });
  if (!seen) for (const x of ribs.slice(1, -1)) for (const s of [-1, 1]) { const [z, y] = at(s < 0 ? 0.64 : 0.36, 1 - 0.8 / r); block(b, here, [x - 0.16, x + 0.16, z - 0.55, z + 0.55], y - 4.4, y + 0.4, { lean: [0, 0], bevel: 0.05, luck: 0.62, under: true }); line(b, [x - 0.19, y - 4.2, z], [x - 0.19, y, z], 0.022); line(b, [x + 0.19, y - 4.2, z], [x + 0.19, y, z], 0.022); lights.push({ x, y: y - 3.4, z, r: 2.6, much: 0.36 }); }
  // The end: a wall of blocks, highest in the middle, a core between two towers, and under it the gate of the lift.
  const top = (z) => high + Math.sqrt(Math.max(0, r * r - z * z)), x = half - 0.3, heart = Math.min(9.6, high + r - 5.4), step = 1.7, n1 = Math.floor((r - 0.4) / step);
  for (let n = -n1 - 1; n <= n1; n += 1) { const z0 = n * step, z1 = z0 + step - 0.03, e = Math.abs(n + 0.5), y = Math.min(top(z0), top(z1)) - 0.2, [a, d] = [Math.max(z0, -r + 0.1), Math.min(z1, r - 0.1)]; if (y < 0.6 || d - a < 0.3) continue; const low = Math.max(0, high - Math.sqrt(Math.max(0, r * r - Math.max(z0 * z0, z1 * z1)))); block(b, here, [half - 0.5, half, a, d], low, Math.max(low + 0.4, y), { bevel: 0.03, luck: (e * 0.37) % 1 }); if (e > 2.4 && y > 4) block(b, here, [half - 1.7 + e * 0.07 + (Math.floor(e) % 2) * 0.3, half - 0.5, a + 0.07, d - 0.07], low, y * (Math.floor(e) % 2 ? 0.58 : 0.82), { lean: [0.7, 0], bevel: 0.05, luck: (e * 0.61) % 1 }); }
  for (const s of [-1, 1]) { const y = Math.min(top(4.9) - 0.4, heart + 5.6); block(b, here, [half - 2.6, half - 0.4, s > 0 ? 3.6 : -5.0, s > 0 ? 5.0 : -3.6], 0, y, { lean: [0, -s * 0.8], bevel: 0.1, luck: 0.2 }); line(b, [half - 2.63, 0.3, s * 4.3], [half - 2.63, y - 0.2, s * 4.3], 0.035); for (const q of [2, 6, 10]) lights.push({ x: half - 3.4, y: q, z: s * 4.3, r: 2.0, much: 0.4 }); }
  block(b, here, [half - 2.0, half - 0.4, -2.6, 2.6], 5.3, heart - 3.0 > 5.6 ? heart - 3.0 : 5.9, { bevel: 0.07, under: true, luck: 0.05 }); ball(b, [half - 1.7, heart, 0], 2.7, { sides: seen ? 20 : 36 }); lights.push({ x: half - 5.5, y: heart, z: 0, r: 4.0, much: 0.75 });
  block(b, here, [x - 2.3, x + 0.2, -2.2, 2.2], 0, 5.3, { bevel: 0.1, luck: 0.1 }); gate(b, lights, spot(x - 2.75, 0, -Math.PI / 2), 1.1, 2.9); plate(b, half - 3.1, 0, 2.0, 4.58, 5.22);
  // The mouth: a frame of straight pieces, a line of light on it, and the thin uprights that hold the glass.
  for (let m = 0; m < MANY; m += 1) { const [z0, y0] = at(m / MANY, 1 - 0.4 / r), [z1, y1] = at((m + 1) / MANY, 1 - 0.4 / r); strut(b, [-half + 0.35, y0, z0], [-half + 0.35, y1, z1], 0.42, 0.6, { luck: 0.1 }); const [p0, q0] = at(m / MANY, 1 - 1.08 / r), [p1, q1] = at((m + 1) / MANY, 1 - 1.08 / r); line(b, [-half + 0.35, q0, p0], [-half + 0.35, q1, p1], 0.035); } block(b, here, [-half, -half + 0.65, -wide, wide], 0, 0.18, { bevel: 0, hex: DARK }); line(b, [-half + 0.67, 0.10, -wide], [-half + 0.67, 0.10, wide], 0.02);
  if (seen) { const low = Array.from({ length: 25 }, (_, n) => { const a = Math.asin(-high / r) - (n / 24) * (Math.PI + 2 * Math.asin(-high / r)); return [Math.cos(a) * r, high + Math.sin(a) * r]; }); for (let n = 0; n < 24; n += 1) b.quad([[-half + 0.1, 0, low[n][0]], [-half + 0.1, low[n][1], low[n][0]], [-half + 0.1, low[n + 1][1], low[n + 1][0]], [-half + 0.1, 0, low[n + 1][0]]], wall, DARK, { both: true }); }
  else { for (let k = -3; k <= 3; k += 1) { const z = (k / 3.6) * r, y = top(z) - 0.4; block(b, here, [-half + 0.04, -half + 0.22, z - 0.09, z + 0.09], 0.1, y, { bevel: 0.02, luck: 0.1 }); } for (const y of [high + 1.2 - r * 0.3, high + 1.2 + r * 0.3]) if (y > 1.5) strut(b, [-half + 0.13, y, -Math.sqrt(r * r - (y - high) ** 2) + 0.4], [-half + 0.13, y, Math.sqrt(r * r - (y - high) ** 2) - 0.4], 0.07, 0.07); }
  for (const [what, along, s, k] of GOODS) if (along > 5 - half && along < half - 3) goods[what](b, along, s * (side - 1.0 * k), k, dice, s > 0 ? 0 : Math.PI, lights);
  // In the corners by the lift three shrines.
  for (const [s, dx, dz] of [[-1, 4.0, 3.4], [-1, 7.4, 2.4], [1, half - SHUT(it)[0], wide - SHUT(it)[1]]]) { const px = half - dx, pz = s * (wide - dz); steps(b, here, px, pz, 1.15, { many: 1 }); shrine(b, lights, spot(px, pz, Math.PI / 2), 0, 0, 3.6, { luck: (dx * 0.37 + s * 0.21 + 1) % 1 }); }
  return heated(b.done(), lights);
};
/** What one of them pushes through the harbour, its front at -z: a black slab that floats over a line of light, with cubes on it, all of one size. */
export const sumCart = () => {
  const b = builder(); block(b, here, [-0.42, 0.42, -0.76, 0.76], 0.30, 0.46, { bevel: 0.03, under: true, luck: 0.1 }); for (const s of [-1, 1]) { strut(b, [s * 0.30, 0.27, -0.7], [s * 0.30, 0.27, 0.7], 0.02, 0.02, { kind: ray, hex: ICE }); block(b, here, [Math.min(s * 0.36, s * 0.42), Math.max(s * 0.36, s * 0.42), 0.62, 0.76], 0.46, 1.02, { bevel: 0.01 }); } strut(b, [-0.42, 1.03, 0.72], [0.42, 1.03, 0.72], 0.025, 0.025, { kind: edge, hex: INKS.edge });
  for (let n = 0; n < 6; n += 1) { const px = n % 2 ? 0.19 : -0.19, pz = -0.52 + Math.floor(n / 2) * 0.38; block(b, here, [px - 0.16, px + 0.16, pz - 0.16, pz + 0.16], 0.46, 0.78, { bevel: 0.015, luck: n / 7 }); } return b.done();
};
const PLATES = { [wall]: "shade", [deck]: "deck", [ray]: "strip", [core]: "rib", [edge]: "mark", [KIND.paint]: "rib" };
export const sumSeen = (it, round) => seenAs(sumHall(it, round, true), PLATES);
/** The rim round its mouth, seen from outside: eight straight pieces, and a line of light on each. `inner`, `outer`: how wide; at `z`, bulging to -z. */
export const sumMouth = (inner, outer, z) => {
  const put = (name, work) => { const b = builder(); work(b); const g = b.done().toNonIndexed(); for (const key of ["tint", "stuff"]) g.deleteAttribute(key); return [name, g]; }, SIDES = 16, p = (n, r, z_) => { const a = (n / SIDES) * TURN; return [Math.cos(a) * r, Math.sin(a) * r, z_]; };
  return [put("shade", (b) => { for (let n = 0; n < SIDES; n += 1) for (const [r0, z0, r1, z1] of [[inner, 0.2, inner, -0.9], [inner, -0.9, outer + 0.2, -0.9], [outer + 0.2, -0.9, outer + 0.4, 0.2]]) b.quad([p(n, r0, z + z0), p(n + 1, r0, z + z0), p(n + 1, r1, z + z1), p(n, r1, z + z1)], wall, BLACK, { both: true }); }), put("strip", (b) => { for (let n = 0; n < SIDES; n += 1) line(b, p(n, inner + 0.35, z - 0.95), p(n + 1, inner + 0.35, z - 0.95), 0.06); })];
};
