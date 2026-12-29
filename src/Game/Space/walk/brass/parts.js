/*! Open Historia — the houses, stalls and streets of the round city of the Kessari © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Their sign is the frill, as they have it on their own heads: ribs of brass spread like a fan with cloth or scales between them. It is an awning, a crest on a roof, a collar round a tower.
// Every step of a house ends in an eave of scales. A thing is set down by `spot(x, z, turn)`: its front looks along `turn`, 0 to the north.
import { hash } from "../../ground/land.js";
import { builder, circle, KIND, rounded } from "../shapes.js";
import { rope, spot } from "../../stations/tide.js";
import { BRASS, HUES } from "./look.js";
import { ARCHES, at, AVENUE, BAZAAR, GROUND, HOUSE, HOUSES, LOW, MESAS, plotLine, RIM, ROAD, sand, SQUARE, STALLS, STOREY, TURN, WARM } from "./plan.js";

const { clay, bronze, brass, scale, rooms, cloth, paving, warm, stalls, leaf, dune, cliff } = BRASS, { lamp } = KIND, { sand: SAND, clay: CLAY, dark: DARK, brass: GOLD, light: LIGHT, blue: BLUE, rust: RUST, cream: CREAM, stone: STONE, basalt: BASALT, leaf: LEAF } = HUES;
export const diceOf = (...seed) => { let n = 0; return () => hash(n += 1, Math.round(seed[0]), 90 + (seed[1] || 0)); };
const SMALL = { tint: "#ff9f4d", power: 24, reach: 12, pool: 6 };
export const ball = (b, x, y, z, r, kind = lamp, hex = LIGHT, sides = r > 0.1 ? 12 : 7) => { const many = r > 0.1 ? 7 : 4; return b.lathe(x, z, Array.from({ length: many + 1 }, (_, n) => { const a = (n / many) * Math.PI; return [y - Math.cos(a) * r, Math.max(0.001, Math.sin(a) * r)]; }), kind, hex, { sides }); };
/** A slope between two lines of as many corners: from `low` at y0 to `high` at y1. */
export const slope = (b, low, y0, high, y1, kind, hex, luck = 0) => { let u = 0; const put = (p, y) => [p[0], y, p[1]]; for (let n = 0; n < low.length; n += 1) { const m = (n + 1) % low.length, long = Math.hypot(low[m][0] - low[n][0], low[m][1] - low[n][1]), from = u, tall = Math.hypot(y1 - y0, high[n][0] - low[n][0], high[n][1] - low[n][1]); b.sheet((s, t) => { const [p, q, r, w] = [put(low[m], y0), put(low[n], y0), put(high[m], y1), put(high[n], y1)]; return p.map((_, k) => (p[k] * (1 - s) + q[k] * s) * (1 - t) + (r[k] * (1 - s) + w[k] * s) * t); }, 1, 1, kind, hex, { luck, skin: (s, t) => [from + long * (1 - s), t * tall] }); u += long; } return b; };
/** An eave of scales round a step of a house, with a brass edge; `grow(inset)` gives the line that many metres further in (or out, below 0). */
export const eave = (b, grow, y, luck, out = 0.9) => { slope(b, grow(-out), y - 0.55, grow(0.02), y + 0.55, scale, DARK, luck); b.walls(grow(-out), y - 0.66, y - 0.55, brass, GOLD); slope(b, grow(0), y - 0.75, grow(-out), y - 0.66, bronze, DARK); return b; };
/** A frill: `ribs` ribs of brass from one point, with something between them. `lay(across, along)` puts it into the world: across -1 to 1 times how wide it opens, along 0 to 1. */
export const frill = (b, lay, { ribs = 9, kind = cloth, hex = RUST, luck = 0.5, open = 1.35, r = 0.035, back = null } = {}) => {
  const shape = (u, v) => { const a = (u - 0.5) * 2 * open, s = Math.abs(Math.sin(u * ribs * Math.PI)); return lay(Math.sin(a) * v * (1 - 0.075 * s * v * v), Math.cos(a) * v * (1 - 0.075 * s * v * v), 0.10 * s * v); };
  b.sheet(shape, ribs * 4, 5, kind, hex, { luck, ...(back ? { thick: 0.05, inner: back } : { both: true }), skin: (u, v) => [u * ribs / 1.6, v * 3] }); for (let n = 0; n <= ribs; n += 1) rope(b, [0, 0.35, 0.7, 1.0].map((v) => shape(n / ribs, v)), r, brass, GOLD, 5); return b;
};
/** Over a door or a window: it leans out from the wall at `y`. */
export const awning = (b, x, y, z, turn, wide, out, hex, luck) => { const to = spot(x, z, turn); return frill(b, (across, along, up) => to(across * wide, y + 0.35 - along * out * 0.42 - 0.16 * along * along * out + up, -Math.max(0, along) * out - 0.05), { hex, luck: 0.4 + 0.6 * luck, ribs: 8, open: 1.22 }); };
/** Upright on a roof: a crest of scales. */
export const crest = (b, x, y, z, turn, wide, tall, luck) => { const to = spot(x, z, turn); return frill(b, (across, along, up) => to(across * wide, y + Math.max(-0.4, along * tall), 0.18 * along * tall + up), { kind: scale, hex: DARK, luck, ribs: 11, open: 1.25, r: 0.07, back: [bronze, DARK] }); };
/** What grows in a dry place: thick pointed leaves in a rosette. */
export const agave = (b, x, y, z, r, dice) => { for (let n = 0; n < 15; n += 1) { const a = n * 2.39996, up = 0.35 + 1.05 * (n / 15), l = r * (1.05 - 0.35 * (n / 15)) * (0.85 + 0.3 * dice()), c = Math.cos(a), s = Math.sin(a); b.sheet((u, v) => { const w = r * 0.17 * Math.sin(Math.PI * Math.min(1, 0.22 + 0.78 * v)) * (u - 0.5) * 2, out = Math.cos(up) * l * v + 0.1 * r * v * v, high = Math.sin(up) * l * v - 0.08 * r * v * v + Math.abs(u - 0.5) * r * 0.12; return [x + c * out - s * w, y + high, z + s * out + c * w]; }, 2, 4, leaf, LEAF, { both: true, luck: dice() }); } return b; };
export const pot = (b, x, y, z, r, dice) => { b.lathe(x, z, [[y, r * 0.5], [y + r * 0.5, r * 0.82], [y + r * 0.95, r * 0.9], [y + r * 1.05, r], [y + r * 1.1, r * 0.8]], bronze, DARK, { sides: 14 }).lathe(x, z, [[y + r * 0.6, r * 0.86], [y + r * 0.68, r * 0.91], [y + r * 0.76, r * 0.88]], brass, GOLD, { sides: 14 }); return agave(b, x, y + r * 0.9, z, r * 1.7, dice); };
/** A lamp of brass and orange glass, hanging from `y`. */
export const hanging = (b, x, y, z, r) => { ball(b, x, y - r * 1.3, z, r * 0.8); return b.lathe(x, z, [[y - r * 0.75, r * 0.8], [y - r * 0.35, r * 0.62], [y, 0.02]], brass, GOLD, { sides: 12 }).lathe(x, z, [[y - r * 2.4, 0.01], [y - r * 2.05, r * 0.6], [y - r * 1.9, r * 0.72]], brass, GOLD, { sides: 12 }); };
/** Cloth hung from four points, that sags. */
export const sail = (b, a, c, d, e, hex, luck, sag = 0.9) => b.sheet((u, v) => { const p = a.map((_, k) => (a[k] * (1 - u) + c[k] * u) * (1 - v) + (e[k] * (1 - u) + d[k] * u) * v); p[1] -= sag * (4 * u * (1 - u) * 0.6 + 4 * v * (1 - v) * 0.4) ; return p; }, 9, 7, cloth, hex, { both: true, luck, skin: (u, v) => [u * Math.hypot(...a.map((w, k) => w - c[k])) / 1.6, v * 4] });

const house = (b, one, out) => {
  const { steps, luck, ring, r0, r1, a0, a1 } = one, dice = diceOf(one.id, 5), tone = luck > 0.72 ? CLAY : luck > 0.4 ? SAND : CREAM, mid = (a0 + a1) / 2, front = ring === 1 ? r1 : r0, turn = ring === 1 ? mid : mid + Math.PI; let inset = 0, y = GROUND;
  b.walls(plotLine(one), 0, GROUND, stalls, tone, { luck }).walls(plotLine(one, -0.16), 0, 0.42, bronze, DARK);
  steps.forEach((floors, n) => {
    const cut = 1.3 + n * 0.9, grow = (more) => plotLine(one, inset + more, cut), top = y + floors * STOREY; if (n) b.walls(grow(0), y - 0.05, top, rooms, n === steps.length - 1 && luck > 0.55 ? STONE : tone, { luck: (luck + n * 0.31) % 1 }); else b.walls(plotLine(one), y, top, rooms, tone, { luck });
    // (Brass up the corners.)
    const line = grow(-0.02); line.forEach(([x, z], k) => { if (k === 0 || k === 3 || k === 6 || k === 9) b.bar([x, n ? y : 0, z], [x, top, z], 0.16, bronze, DARK, { sides: 6 }).bar([x, top - 0.7, z], [x, top - 0.4, z], 0.23, brass, GOLD, { sides: 8 }); });
    eave(b, grow, top, luck); b.lid(grow(0), top + 0.5, paving, SAND); inset += 1.9 + 0.8 * dice(); y = top;
    // (On the step: pots, and cloth against the noon.)
    if (n < steps.length - 1) for (const s of [0.2, 0.5, 0.8]) if (dice() > 0.35) { const [x, z] = at(ring === 1 ? r1 - inset + 0.95 : r0 + inset - 0.95, a0 + (a1 - a0) * s); pot(b, x, top + 0.5, z, 0.42, dice); }
  });
  const [cx, cz] = at((r0 + r1) / 2, mid), roof = y + 0.5, half = (r1 - r0) / 2 - inset + 1.6;
  if (one.gate || luck > 0.8) { const w = Math.max(2.6, half); b.lathe(cx, cz, [[roof, w * 0.86], [roof + 1.5, w * 0.84]], rooms, STONE, { sides: 24, luck }).lathe(cx, cz, [[roof + 1.35, w * 1.02], [roof + 1.95, w * 0.8], [roof + 2.5, w * 0.42], [roof + 2.7, 0.3]], scale, DARK, { sides: 24, luck }).lathe(cx, cz, [[roof + 1.27, w * 1.0], [roof + 1.35, w * 1.03]], brass, GOLD, { sides: 24 }).bar([cx, roof + 2.6, cz], [cx, roof + 4.4, cz], 0.07, brass, GOLD); ball(b, cx, roof + 3.4, cz, 0.3); ball(b, cx, roof + 4.4, cz, 0.13, brass, GOLD); crest(b, ...((p) => [p[0], roof + 0.6, p[1]])(at((r0 + r1) / 2 - (ring === 1 ? -1 : 1) * w * 0.9, mid)), turn + Math.PI, w * 1.05, w * 1.25, luck); }
  else if (luck > 0.3) { const w = Math.max(2, half * 0.8), to = spot(cx, cz, turn), four = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => to(s * w, roof + (t < 0 ? 2.2 : 2.9), t * w)); for (const p of four) b.bar([p[0], roof, p[2]], p, 0.05, brass, GOLD); sail(b, ...four, luck > 0.55 ? RUST : BLUE, 0.4 + 0.6 * dice(), 0.5); b.box(cx, cz, w * 0.6, w * 0.35, roof, roof + 0.4, clay, CLAY, { turn }); }
  else { crest(b, cx, roof - 0.1, cz, turn, Math.max(2.2, half), Math.max(2.4, half), luck); }
  // Over the arches on the street of the bazaar: awnings, and lamps between them.
  for (const s of ring === 1 ? [0.2, 0.5, 0.8] : [0.25, 0.75]) { const a = a0 + (a1 - a0) * s, [x, z] = at(front, a); awning(b, x, 4.15, z, ring === 1 ? a : a + Math.PI, 1.9, 2, dice() > 0.35 ? RUST : BLUE, dice()); }
  for (const s of [0.35, 0.65]) { const a = a0 + (a1 - a0) * s, [x, z] = at(front + (ring === 1 ? 0.55 : -0.55), a); b.bar([x, 4.05, z], [...((p) => [p[0], 4.05, p[1]])(at(front, a))], 0.03, brass, GOLD); hanging(b, x, 4.05, z, 0.2); out.lamps.push({ x, y: 3.6, z, ...SMALL }); }
};
const GOODS = [
  // Bowls of brass and spice, rolls of cloth, jars, lamps.
  (b, to, dice) => { for (let n = 0; n < 5; n += 1) { const [x, , z] = to(-1.35 + n * 0.68, 0, -0.1); b.lathe(x, z, [[0.92, 0.1], [0.98, 0.24], [1.08, 0.28], [1.06, 0.24]], brass, GOLD, { sides: 14 }).lathe(x, z, [[1.05, 0.245], [1.13, 0.15], [1.22, 0.01]], clay, [RUST, "#d19a3c", "#6b3a22", CREAM, "#b7702c"][Math.floor(dice() * 5)], { sides: 14 }); } },
  (b, to, dice) => { for (let n = 0; n < 9; n += 1) { const row = n < 5 ? 0 : 1, x = -1.4 + (n - row * 5) * 0.68 + row * 0.34, y = 1.05 + row * 0.24, hex = [RUST, BLUE, CREAM, CLAY][Math.floor(dice() * 4)]; b.bar(to(x, y, -0.45), to(x, y, 0.4), 0.13, cloth, hex, { sides: 12 }).bar(to(x, y, -0.45), to(x, y, -0.47), 0.13, cloth, hex, { sides: 12, r2: 0.004 }).bar(to(x, y, 0.4), to(x, y, 0.42), 0.13, cloth, hex, { sides: 12, r2: 0.004 }); } },
  (b, to, dice) => { for (let n = 0; n < 7; n += 1) { const [x, , z] = to(-1.4 + n * 0.47, 0, -0.15 + 0.25 * (n % 2)), s = 0.8 + 0.5 * dice(); b.lathe(x, z, [[0.92, 0.07 * s], [1.02, 0.15 * s], [1.16, 0.15 * s], [1.28, 0.06 * s], [1.36, 0.075 * s]], n % 3 ? bronze : warm, n % 3 === 1 ? DARK : n % 3 ? "#7a4a24" : BLUE, { sides: 14 }).lathe(x, z, [[1.24, 0.095 * s], [1.27, 0.075 * s]], brass, GOLD, { sides: 12 }); } },
];
export const stall = (b, one, out) => {
  const to = spot(one.x, one.z, one.turn), dice = diceOf(one.id, 7), hex = one.hex || (one.luck > 0.66 ? RUST : one.luck > 0.33 ? CREAM : BLUE), [cx, , cz] = to(0, 0, 0);
  b.box(cx, cz, 1.75, 0.55, 0, 0.84, bronze, DARK, { turn: one.turn, r: 0.12 }).box(cx, cz, 1.85, 0.66, 0.84, 0.92, brass, GOLD, { turn: one.turn, r: 0.12 }); GOODS[one.id % 3](b, to, dice);
  const four = [[-1.85, 2.35, -1.1], [1.85, 2.35, -1.1], [1.85, 3, 0.95], [-1.85, 3, 0.95]].map((p) => to(...p)); four.forEach((p) => b.bar([p[0], 0, p[2]], p, 0.045, brass, GOLD)); sail(b, ...four, hex, one.hex ? 0.2 : 0.4 + 0.6 * one.luck, 0.3); for (const x of [-0.9, 0.9]) { const [px, , pz] = to(x, 0, -0.85); hanging(b, px, 2.3, pz, 0.15); } out.lamps.push({ x: cx, y: 2.1, z: cz, ...SMALL });
  if (dice() > 0.4) { const [px, , pz] = to(2.35, 0, 0.3); b.lathe(px, pz, [[0, 0.2], [0.25, 0.42], [0.6, 0.44], [0.85, 0.2], [0.98, 0.26]], bronze, "#6a4326", { sides: 16 }).lathe(px, pz, [[0.4, 0.45], [0.46, 0.47], [0.52, 0.45]], brass, GOLD, { sides: 16 }); }
};
/** Arches all round at `r`, `many` of them, but not where a street goes out. */
const arcade = (b, out) => {
  const many = 72, step_ = TURN / many, shut = (n) => Math.abs((n + 0.5) / many - 0.5) < 0.012;
  for (let n = 0; n < many; n += 1) {
    const a = n * step_, [x, z] = at(ARCHES, a); b.box(x, z, 0.62, 0.62, 0, 0.7, bronze, DARK, { turn: a }).lathe(x, z, [[0.7, 0.42], [0.85, 0.36], [4.1, 0.31], [4.35, 0.5], [4.5, 0.56]], clay, SAND, { sides: 14 }).lathe(x, z, [[3.95, 0.33], [4.05, 0.37], [4.15, 0.34]], brass, GOLD, { sides: 14 }); if (shut(n)) continue;
    const arch = (u) => { const t = Math.abs(u - 0.5) * 2; return 4.45 + 2.0 * Math.sqrt(Math.max(0, 1 - ((t + 0.55) / 1.55) ** 2)) / 0.935 * 0.98; };
    for (const [r, flip] of [[ARCHES + 0.4, false], [ARCHES - 0.4, true]]) b.sheet((u, v) => { const s = flip ? 1 - u : u, p = at(r, a + step_ * (1 - s)), lo = arch(1 - s); return [p[0], lo + (7.4 - lo) * v, p[1]]; }, 10, 1, clay, SAND, { skin: (u, v) => [u * 8, v * 3] });
    b.sheet((u, v) => { const p = at(ARCHES + 0.4 - 0.8 * v, a + step_ * u); return [p[0], arch(u), p[1]]; }, 10, 1, clay, CLAY, { both: true, skin: (u, v) => [u * 8, v] }); const [lx, lz] = at(ARCHES, a + step_ / 2); b.bar([lx, 5.0, lz], [lx, 6.3, lz], 0.02, brass, GOLD, { sides: 4 }); hanging(b, lx, 5.05, lz, 0.28); if (n % 3 === 0) out.lamps.push({ x: lx, y: 4.6, z: lz });
  }
  const ringOf = (r) => (inset) => circle(0, 0, r - inset, 144); eave(b, ringOf(ARCHES + 0.4), 7.5, 0.3, 0.8); b.band(circle(0, 0, ARCHES + 0.4, 144), circle(0, 0, ARCHES - 0.45, 144), 8.02, paving, SAND).walls(circle(0, 0, ARCHES - 0.45, 144), 7.35, 8.02, brass, GOLD, { inside: true });
};
/** The House of Shares: one tower in steps, each with a collar, and a lamp at the top that is seen from the whole desert. */
const shares = (b, out) => {
  const line = (r) => (inset) => Array.from({ length: 96 }, (_, n) => { const a = (n / 96) * TURN, q = (r - inset) * (1 + 0.045 * Math.cos(a * 12)); return [Math.cos(a) * q, Math.sin(a) * q]; }), rows = [[HOUSE, 0, 17], [12.4, 17, 37], [9.7, 37, 58], [7.0, 58, 77], [4.6, 77, 92], [2.7, 92, 103]];
  rows.forEach(([r, y0, y1], n) => {
    const grow = line(r); b.walls(grow(0), y0 ? y0 - 0.5 : 4.6, y1, rooms, n % 2 ? STONE : CLAY, { luck: 0.21 + n * 0.13 }); if (!n) b.walls(grow(0), 0, 4.6, stalls, CLAY, { luck: 0.33 }).walls(grow(-0.25), 0, 0.6, bronze, DARK);
    for (let k = 0; k < 12; k += 1) { const a = (k / 12) * TURN, p = (q, y) => [Math.cos(a) * q, y, Math.sin(a) * q]; b.bar(p(r * 1.05, y0), p(r * 1.05, y1), 0.24 * (1 - n * 0.09), brass, GOLD, { sides: 8 }); }
    eave(b, grow, y1, 0.4 + n * 0.1, 0.9); b.flat(circle(0, 0, r * 1.02, 48), y1 + 0.52, paving, SAND);
    // (The collar: a frill all the way round, open to the sky.)
    if (n < 5) { const reach = [5.4, 4.6, 3.8, 3.0, 2.2][n], ribs = [48, 40, 32, 26, 20][n], shape = (u, v) => { const a = -u * TURN, s = Math.abs(Math.sin(u * ribs * Math.PI)), q = r * 0.97 + reach * v * (1 - 0.06 * s * v) * 0.72; return [Math.cos(a) * q, y1 + 0.5 + reach * (0.95 * v - 0.22 * v * v) * (1 - 0.06 * s * v) - 0.16 * s * v, Math.sin(a) * q]; }; b.sheet(shape, ribs * 4, 5, scale, DARK, { thick: 0.06, luck: 0.6, inner: [cloth, RUST], skin: (u, v) => [u * ribs * 0.9, v * reach] }); for (let k = 0; k < ribs; k += 1) rope(b, [0, 0.35, 0.7, 1.0].map((v) => shape(k / ribs, v)), 0.075, brass, GOLD, 5); for (let k = 0; k < 12; k += 1) { const a = ((k + 0.5) / 12) * TURN; ball(b, Math.cos(a) * r * 1.12, y1 + 1.0, Math.sin(a) * r * 1.12, 0.2); } }
  });
  b.lathe(0, 0, [[103.5, 2.2], [105, 1.4], [106, 1.5]], bronze, DARK, { sides: 24 }); ball(b, 0, 108.4, 0, 2.1, lamp, LIGHT, 24); for (let n = 0; n < 12; n += 1) { const a = (n / 12) * TURN; rope(b, Array.from({ length: 9 }, (_, k) => { const t = (k / 8) * Math.PI; return [Math.cos(a) * 2.45 * Math.sin(t), 108.4 - Math.cos(t) * 2.7, Math.sin(a) * 2.45 * Math.sin(t)]; }), 0.09, brass, GOLD, 6); } b.lathe(0, 0, [[110.9, 0.7], [111.3, 0.5], [118, 0.12], [118.1, 0.01]], brass, GOLD, { sides: 12 });
  for (const q of [0, 1, 2, 3]) { const a = (q / 4) * TURN, [x, z] = at(HOUSE + 0.75, a); gate(b, spot(x, z, a), 1.7, 3); awning(b, ...((p) => [p[0], 6.6, p[1]])(at(HOUSE + 0.4, a)), a, 3.6, 3.4, RUST, 0.7); out.lamps.push({ x: x * 1.12, y: 4.4, z: z * 1.12, tint: SMALL.tint, power: 80, reach: 22 }); }
};
/** A pointed gate with two leaves of bronze. */
export const gate = (b, to, half, high) => {
  const top = half * 1.5, edge = (t) => high + top * Math.sqrt(Math.max(0, 1 - ((Math.abs(t) + 0.5) / 1.5) ** 2)) / 0.943, line = (grow, off) => [to(-half - grow, 0, off), ...Array.from({ length: 21 }, (_, n) => { const t = (n / 20 - 0.5) * 2; return to(t * (half + grow), edge(t) + grow, off); }), to(half + grow, 0, off)];
  rope(b, line(0.18, 0), 0.2, clay, SAND, 8); rope(b, line(0, -0.12), 0.08, brass, GOLD, 6); for (const s of [-1, 1]) b.sheet((u, v) => { const x = s > 0 ? u : u - 1; return to(x * half, v * edge(x), 0.02); }, 8, 5, bronze, DARK, { both: true, skin: (u, v) => [u * half, v * high * 1.4] }); for (const s of [-0.12, 0.12]) b.bar(to(s, 0.9, -0.08), to(s, 1.8, -0.08), 0.035, brass, GOLD); return b;
};
const strip = (b, r0, r1, y, kind, hex, many = 144) => b.band(circle(0, 0, r1, many), circle(0, 0, r0, many), y, kind, hex);

/** The city, in pieces that can be left out one by one when they aren't to be seen: { shapes, lamps }. */
export const cityParts = () => {
  const out = { lamps: [] }, pieces = Array.from({ length: 8 }, builder), of = (a) => pieces[Math.floor((((a % TURN) + TURN) % TURN) / (TURN / 8)) % 8], middle = builder(), rim = builder();
  for (const one of HOUSES) house(of((one.a0 + one.a1) / 2), one, out); for (const one of STALLS) stall(of(one.a), one, out);
  // Sails over the bazaar, from house to house, and strings of lamps between them.
  for (let n = 0; n < 40; n += 1) { const a = ((n + 0.5) / 40) * TURN, off = Math.abs(((a / (TURN / 4)) % 1 + 1.5) % 1 - 0.5); if (off < 0.07) continue; const b = of(a), h = 0.052, dice = diceOf(n, 9), p = (r, e, y) => { const [x, z] = at(r, e); return [x, y, z]; }, y0 = 7.2 + dice(), y1 = 7 + dice(); if (dice() > 0.22) sail(b, p(BAZAAR[0] - 0.1, a - h, y0), p(BAZAAR[0] - 0.1, a + h, y0 + 0.4), p(BAZAAR[1] + 0.1, a + h * 0.92, y1), p(BAZAAR[1] + 0.1, a - h * 0.92, y1 + 0.4), [RUST, CREAM, CLAY, BLUE][Math.floor(dice() * 3.4)], dice(), 1.1);
    const e = a + TURN / 80, y = (t) => 6.4 - 4 * t * (1 - t) * 1.3, q = (t) => p(BAZAAR[0] + (BAZAAR[1] - BAZAAR[0]) * t, e, y(t)); rope(b, Array.from({ length: 11 }, (_, k) => q(k / 10)), 0.018, bronze, DARK, 4); for (const t of [0.2, 0.4, 0.6, 0.8]) { const [x, ly, z] = q(t); hanging(b, x, ly, z, 0.17); } }
  // The ground, and a border of dark stone and brass along every ring.
  strip(middle, 0, SQUARE, 0, paving, SAND); strip(middle, SQUARE, RIM, 0, paving, SAND, 160); for (const r of [18.6, 33.5]) { strip(middle, r, r + 0.7, 0.012, warm, BASALT); strip(middle, r - 0.1, r, 0.016, brass, GOLD); strip(middle, r + 0.7, r + 0.8, 0.016, brass, GOLD); } for (const r of [61.6, 90.5]) { strip(middle, r, r + 0.45, 0.012, warm, BASALT); strip(middle, r + 0.45, r + 0.53, 0.016, brass, GOLD); }
  shares(middle, out);
  // The square: slabs to lie on, basins with what grows here between them, and masts with lamps.
  for (const { x, z, turn, luck } of WARM) { const line = (k) => rounded(x, z, 1.85 + k, 1.05 + k, 0.62, turn, 6); middle.walls(line(-0.35), 0, 0.3, bronze, DARK); slope(middle, line(-0.3), 0.3, line(0.02), 0.4, warm, BASALT, luck); middle.walls(line(0.02), 0.4, 0.58, warm, BASALT, { luck }); slope(middle, line(0.02), 0.58, line(-0.08), 0.66, warm, BASALT, luck); middle.lid(line(-0.08), 0.66, warm, BASALT, { luck }).walls(line(-0.33), 0.12, 0.18, brass, GOLD); const to = spot(x, z, turn); middle.bar(to(1.3, 0.79, -0.55), to(1.3, 0.79, 0.55), 0.15, cloth, luck > 0.5 ? RUST : BLUE, { sides: 14 }); }
  for (let n = 0; n < 8; n += 1) { const a = ((n + 0.5) / 8) * TURN, [x, z] = at(30.2, a), dice = diceOf(n, 11); middle.lathe(x, z, [[0, 1.7], [0.5, 1.75], [0.62, 1.9], [0.7, 1.75], [0.6, 1.55]], clay, SAND, { sides: 28 }).lathe(x, z, [[0.4, 1.77], [0.46, 1.83], [0.52, 1.78]], brass, GOLD, { sides: 28 }).flat(circle(x, z, 1.6, 24), 0.55, dune, HUES.dune); agave(middle, x, 0.5, z, 1.9, dice); agave(middle, x + 0.9, 0.5, z - 0.6, 0.8, dice); agave(middle, x - 0.8, 0.5, z + 0.8, 0.7, dice);
    const [mx, mz] = at(21, a), to = spot(mx, mz, a); middle.lathe(mx, mz, [[0, 0.4], [0.3, 0.3], [0.5, 0.13]], bronze, DARK, { sides: 12 }).bar([mx, 0.4, mz], [mx, 6.2, mz], 0.09, brass, GOLD, { sides: 8 }); frill(middle, (across, along, up) => to(across * 1.5, 5.6 + Math.max(-0.1, along) * 1.4 + up, 0.05), { hex: n % 2 ? RUST : BLUE, ribs: 7, open: 1.45, luck: 0.8 }); for (const s of [-1, 1]) { const [lx, , lz] = to(s * 0.8, 0, -0.2); middle.bar([mx, 5.2, mz], [lx, 5.2, lz], 0.035, brass, GOLD); hanging(middle, lx, 5.2, lz, 0.3); } out.lamps.push({ x: mx, y: 4.6, z: mz, tint: SMALL.tint, power: 70, reach: 20 }); }
  // The terrace: arches, a low wall, seats of warm stone, and the drum below it with the windows of those who live under the ground.
  arcade(rim, out); for (let n = 0; n < 36; n += 1) { const a = ((n + 0.5) / 36) * TURN, [x, z] = at(94.4, a); if (Math.abs(n + 0.5 - 18) < 1) continue; if (n % 2) rim.box(x, z, 1.5, 0.42, 0, 0.46, warm, BASALT, { turn: a, r: 0.2 }); else pot(rim, x, 0, z, 0.62, diceOf(n, 12)); }
  const half = Math.asin((AVENUE + 0.6) / RIM);
  for (let n = 0; n < 90; n += 1) { const a = Math.PI + half + ((TURN - 2 * half) * n) / 90, e = Math.PI + half + ((TURN - 2 * half) * (n + 1)) / 90, p = [at(RIM, a), at(RIM, e), at(RIM - 0.5, e), at(RIM - 0.5, a)]; rim.walls(p, 0, 1.0, clay, SAND).flat(p, 1.0, brass, GOLD); }
  const drum = [[0, RIM], [-0.5, RIM + 0.7], [-0.9, RIM + 0.75], [-1, RIM + 0.3]]; for (let n = 1; n < drum.length; n += 1) slope(rim, circle(0, 0, drum[n][1], 120), drum[n][0], circle(0, 0, drum[n - 1][1], 120), drum[n - 1][0], n === 1 ? scale : brass, n === 1 ? DARK : GOLD, 0.2); rim.walls(circle(0, 0, RIM + 0.3, 120), -9, -1, rooms, STONE, { luck: 0.47 }).walls(circle(0, 0, RIM + 0.9, 120), LOW - 1, -8.4, bronze, DARK).band(circle(0, 0, RIM + 0.9, 120), circle(0, 0, RIM + 0.3, 120), -8.4, brass, GOLD);
  for (let n = 0; n < 60; n += 1) { const a = ((n + 0.5) / 60) * TURN; if (Math.abs(a - Math.PI) < 0.09) continue; const [x, z] = at(RIM + 0.55, a), [wx, wz] = at(RIM + 1.7, a); rim.bar([wx, LOW - 1, wz], [x, -1.0, z], 0.75, clay, SAND, { sides: 8, r2: 0.42 }); }
  // The road down, with a wall and lamps on both sides.
  const road = ROAD, side = (s) => { const x0 = s * road.half, x1 = s * (road.half + 0.6), low = LOW - 2, y = (z) => ((z - RIM) / (road.to - RIM)) * LOW; const face = (x, y0, y1, kind, hex) => rim.sheet((u, v) => { const z = road.from + (road.to - road.from) * u, a = y0 === null ? low : y(Math.max(RIM, z)) + y0; return [x, a + (y(Math.max(RIM, z)) + y1 - a) * v, z]; }, 12, 1, kind, hex, { both: true, skin: (u, v) => [u * 74, v * 5] }); face(x0, 0, 0.9, clay, SAND); face(x1, null, 0.9, clay, STONE); rim.sheet((u, v) => { const z = road.from + (road.to - road.from) * u; return [x0 + (x1 - x0) * v, y(Math.max(RIM, z)) + 0.9, z]; }, 12, 1, brass, GOLD, { both: true }); rim.box((x0 + x1) / 2, road.to + 0.35, 0.6, 0.6, low, LOW + 1.25, clay, SAND).box((x0 + x1) / 2, road.to + 0.35, 0.7, 0.7, LOW + 1.25, LOW + 1.4, brass, GOLD); for (let n = 0; n < 7; n += 1) { const z = RIM + 5 + n * 11, h = y(z) + 0.9, x = (x0 + x1) / 2; rim.bar([x, h, z], [x, h + 4.4, z], 0.07, brass, GOLD, { sides: 8 }); const to = spot(x, z, s > 0 ? -Math.PI / 2 : Math.PI / 2); frill(rim, (across, along, up) => to(across * 1.0, h + 4 + Math.max(-0.1, along) * 1.0 + up, 0.05), { hex: n % 2 ? BLUE : RUST, ribs: 7, open: 1.45, luck: 0.8 }); hanging(rim, x - s * 0.5, h + 3.7, z, 0.26); rim.bar([x, h + 3.7, z], [x - s * 0.5, h + 3.7, z], 0.03, brass, GOLD); out.lamps.push({ x: x - s * 0.5, y: h + 3.2, z }); } };
  side(-1); side(1); rim.sheet((u, v) => { const z = road.from + (road.to - road.from) * (1 - v); return [-road.half + 2 * road.half * u, ((Math.max(RIM, z) - RIM) / (road.to - RIM)) * LOW + 0.01, z]; }, 2, 24, paving, SAND, {}); 
  return { shapes: [...pieces, middle, rim].map((b) => b.done()), lamps: out.lamps };
};
/** The desert, finer near the city, and table mountains at its edge. */
export const desert = () => {
  const b = builder(), reach = (v) => RIM - 1 + 4200 * v ** 2.6; b.sheet((u, v) => { const [x, z] = at(reach(v), u * TURN); return [x, sand(x, z), z]; }, 260, 130, dune, HUES.dune);
  for (const [x, z, wide, high] of MESAS) { const dice = diceOf(Math.round(wide * 9), 13), a0 = dice() * 9, a1 = dice() * 9, edge = (u) => { const a = -u * TURN; return 1 + 0.22 * Math.sin(a * 2 + a0) + 0.13 * Math.sin(a * 5 + a1) + 0.05 * Math.sin(a * 13 + a0 * 3) + 0.03 * Math.sin(a * 29 + a1 * 5); }, rows = [[-30, 1.75], [0.22, 1.32], [0.3, 1.13], [0.62, 1.06], [0.66, 1.0], [0.97, 0.96], [1, 0.9], [1.01, 0]]; b.sheet((u, v) => { const k = v * (rows.length - 1), i = Math.min(rows.length - 2, Math.floor(k)), f = k - i, r = rows[i][1] + (rows[i + 1][1] - rows[i][1]) * f, y = Math.max(-30, (i ? rows[i][0] * high : -30) * (1 - f) + rows[i + 1][0] * high * f), a = -u * TURN, e = 1 + (edge(u) - 1) * Math.min(1, r); return [x + Math.cos(a) * wide * r * e, y, z + Math.sin(a) * wide * r * e]; }, 120, 21, cliff, "#a5683d", { skin: (u, v) => [u * wide * 6, v * high] }); }
  return b.done();
};
