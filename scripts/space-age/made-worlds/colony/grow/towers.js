/*! Open Historia — how a colony grows: the tall houses of a large town, four shapes of them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. Every shape has its foot at y 0, a middle at 0, 0, and storeys of STOREY metres at whatever height it is made; so they are made at a few heights and never pulled long.
// Grown rather than stacked: thick stems of the world's own earth that widen into the ground, windows as deep bands under a brow, a garden on every head (under glass where there is no air).
import { BufferAttribute, BufferGeometry } from "three";
import { builder, circle, KIND, rounded } from "../../../../../src/Game/Space/walk/shapes.js";
import { cap } from "./homes.js";

const TAU = Math.PI * 2, STOREY = 3.4, EARTH = "#a2603f", PALE = "#e2d6c0", FLOOR = "#d9ccb6", ROOM = "#5c4a40", GREEN = "#4a6b28";
/** The heights each shape is made at. */
export const HIGH = [110, 180, 280, 400];
export const SHAPES = ["steps", "round", "twins", "slim"];

/** A tower in the making: `b` what is solid, `pane(corners)` a sheet of glass. */
const tools = () => {
  const b = builder(), pos = [], nor = [], luck = [], trees = [];
  const pane = (corners, seed = 0) => { const [p, q, , s] = corners, u = q.map((v, n) => v - p[n]), v = s.map((w, n) => w - p[n]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1; for (const i of [0, 1, 2, 0, 2, 3]) { pos.push(...corners[i]); nor.push(...n.map((w) => w / l)); luck.push(seed); } };
  /** A garden on a flat place: soil with an edge round it; what grows there is told in `trees`, as grow/trees.js has them. `spots`: [x, z, how large]. */
  const garden = (line, y, spots) => { b.block(line, y, y + 0.55, KIND.panel, PALE, { luck: 0.3, top: KIND.grass, lid: GREEN }); for (const [x, z, r] of spots) trees.push({ x, y: y + 0.5, z, r, bush: r < 1.5 }); };
  /** A rail of thin bars along `line`. */
  const rail = (line, y) => { line.forEach((at, n) => { const to = line[(n + 1) % line.length]; if (Math.hypot(at[0] - to[0], at[1] - to[1]) < 0.05) return; b.bar([at[0], y + 1.15, at[1]], [to[0], y + 1.15, to[1]], 0.07, KIND.metal, "#4b443d", { sides: 4 }); b.bar([at[0], y, at[1]], [at[0], y + 1.15, at[1]], 0.06, KIND.metal, "#4b443d", { sides: 4 }); }); };
  /** A vault of glass on thin arches, over a place w by d (half), its ridge along z. */
  const vault = (x, z, w, d, y, high, turn = 0) => { const c = Math.cos(turn), s = Math.sin(turn), at = (a, q) => { const px = -Math.cos(a) * w, h = Math.sin(a) ** 0.75 * high; return [x + px * c - q * s, y + h, z + px * s + q * c]; }, bays = Math.max(2, Math.round((d * 2) / 5)), sides = 8; for (let n = 0; n <= bays; n += 1) { const q = -d + (2 * d * n) / bays; for (let k = 0; k < sides; k += 1) { const a0 = (k / sides) * Math.PI, a1 = ((k + 1) / sides) * Math.PI; b.bar(at(a0, q), at(a1, q), 0.16, KIND.panel, PALE, { sides: 5 }); if (n < bays) pane([at(a0, q), at(a1, q), at(a1, q + (2 * d) / bays), at(a0, q + (2 * d) / bays)], ((n * 7 + k * 3) % 10) / 10); } } for (const q of [-d, d]) for (let k = 0; k < sides; k += 1) { const a0 = (k / sides) * Math.PI, a1 = ((k + 1) / sides) * Math.PI, m = [x - q * s, y, z + q * c]; pane(q > 0 ? [at(a0, q), at(a1, q), m, m] : [at(a1, q), at(a0, q), m, m], k / 9); } for (const a of [0.25, 0.5, 0.75]) b.bar(at(a * Math.PI, -d), at(a * Math.PI, d), 0.1, KIND.panel, PALE, { sides: 5 }); };
  /** A red lamp on a thin mast. */
  const mast = (x, z, y, high) => { b.bar([x, y, z], [x, y + high, z], 0.28, KIND.metal, "#4b443d", { sides: 6, r2: 0.1 }); b.lathe(x, z, [[y + high, 0.35], [y + high + 0.5, 0.4], [y + high + 0.9, 0.05]], KIND.lamp, "#ff5a3c", { sides: 8 }); };
  const done = () => { const g = b.done(); g.setAttribute("color", g.attributes.color || g.attributes.tint); const glass = new BufferGeometry(); for (const [name, list, many] of [["position", pos, 3], ["normal", nor, 3], ["luck", luck, 1]]) glass.setAttribute(name, new BufferAttribute(new Float32Array(list), many)); return { frame: g.index ? g.toNonIndexed() : g, glass, trees }; };
  return { b, pane, garden, rail, vault, mast, done };
};
/** Spots for bushes and trees in a rectangle, spread without luck. */
const planted = (x, z, w, d, many, big = 2) => Array.from({ length: many }, (_, n) => [x + w * (((n * 0.618 + 0.3) % 1) * 2 - 1), z + d * (((n * 0.382 + 0.55) % 1) * 2 - 1), n % 3 ? 1.1 : big]);

const smooth = (k) => { const v = Math.min(1, Math.max(0, k)); return v * v * (3 - 2 * v); };
/** A stem of earth with windows as deep bands all round it. `wide(k)`, `mid(k)` -> [x, z] for k 0 to 1 up its height; it widens into the ground as a tree does. `line(k, r)`: its outline there. */
const stem = (t, { y0 = 0, high, wide, mid = () => [0, 0], line = null, sides = 28, hue = EARTH, flare = 0.55, seed = 0.3, ribs = 6 }) => {
  const { b } = t, many = Math.round((high - y0) / STOREY), root = (y) => 1 + flare * Math.exp(-y / 9), loop = (k, y, more) => { const [x, z] = mid(k), r = wide(k) * root(y) + more; return line ? line(k, r).map(([p, q]) => [x + p, z + q]) : circle(x, z, r, sides); };
  const skin = (l0, l1, a0, a1, kind, colour) => l0.forEach((p, n) => { const m = (n + 1) % l0.length, q = l0[m], u = l1[m], v = l1[n]; b.quad([[q[0], a0, q[1]], [p[0], a0, p[1]], [v[0], a1, v[1]], [u[0], a1, u[1]]], kind, colour, { luck: seed, on: [[m * 1.5, a0], [n * 1.5, a0], [n * 1.5, a1], [m * 1.5, a1]] }); });
  skin(loop(0, 0, y0 ? -3.5 : 9), loop(0, 0, 0), y0 - (y0 ? 7 : 14), y0, KIND.printed, hue); for (let n = 0; n < many; n += 1) { const y = y0 + n * STOREY, k = n / many, k1 = (n + 1) / many, strong = n % 7 === 6 || n < 2, mid_ = k + (k1 - k) * 0.5; if (strong) { skin(loop(k, n * STOREY, 0.25), loop(k1, (n + 1) * STOREY, 0.25), y, y + STOREY, KIND.printed, hue); continue; }
    skin(loop(k, n * STOREY, -0.7), loop(mid_, n * STOREY, -0.7), y, y + 1.75, KIND.glass, ROOM); skin(loop(mid_, n * STOREY, -0.7), loop(mid_, n * STOREY, 0.35), y + 1.72, y + 1.78, KIND.panel, FLOOR); skin(loop(mid_, n * STOREY, 0.35), loop(k1, (n + 1) * STOREY, 0.1), y + 1.78, y + STOREY - 0.1, KIND.printed, hue); skin(loop(k1, (n + 1) * STOREY, 0.1), loop(k1, (n + 1) * STOREY, -0.7), y + STOREY - 0.1, y + STOREY, KIND.printed, hue); }
  for (let c = 0; c < ribs; c += 1) { const on = (n) => { const list = loop(n / many, n * STOREY, 0.1), p = list[Math.floor((c / ribs) * list.length)]; return [p[0], y0 + n * STOREY, p[1]]; }; for (let n = 0; n < many; n += 2) b.bar(on(n), on(Math.min(many, n + 2)), 0.75 - 0.3 * (n / many), KIND.printed, hue, { sides: 5 }); }
  const y1 = y0 + many * STOREY; return { y1, head: loop(1, 999, 0.4), at: mid(1), r: wide(1) };
};
/** A garden on the head of a stem; under a dome of glass where there is no air. */
const crown = (t, { y1, head, at: [x, z], r }, open, low = 0.8) => { const { b } = t; b.block(head, y1, y1 + 0.9, KIND.panel, PALE, { under: true }); t.garden(circle(x, z, r - 0.9, 24), y1 + 0.9, Array.from({ length: Math.max(4, Math.round(r * 0.9)) }, (_, n) => { const a = n * 2.4, q = (r - 2) * Math.sqrt((n + 0.4) / (r * 0.9)); return [x + Math.cos(a) * q, z + Math.sin(a) * q, n % 3 || q > r * 0.5 ? 0.9 : Math.min(1.9, r * 0.19)]; })); if (open) t.rail(circle(x, z, r - 0.1, 20), y1 + 0.9); else { const own = { pane: t.pane }; cap(b, own, x, z, r - 0.2, r * low, y1 + 0.9, { ribs: 12, rings: 4, thick: 0.13 }); } };
const made = {
  /** Like the needles of rock the wind leaves: round stems of different heights grown together at the foot. */
  steps(high, open) { const t = tools(), W = [[0, 0, 1, 9.4, EARTH], [11, 3, 0.74, 7.2, "#93543a"], [-4, 11, 0.56, 6.8, "#b07850"], [-11, -3, 0.42, 6.6, EARTH], [3, -11.5, 0.3, 6.4, "#ad7050"], [11, -8, 0.2, 5.6, "#93543a"]]; for (const [n, [x, z, part, r, hue]] of W.entries()) crown(t, stem(t, { high: high * part, wide: (k) => r * (1 - 0.3 * k), mid: (k) => [x * (1 - 0.16 * k), z * (1 - 0.16 * k)], hue, sides: 22, seed: 0.15 + n * 0.12, flare: 0.6, ribs: 5 }), open); t.mast(0, 0, high + (open ? 2 : 7), high * 0.07); return t.done(); },
  /** One broad stem, narrow in its waist, its head opening like a cup; earth runs crosswise round it. */
  round(high, open) {
    const t = tools(), wide = (k) => 13.5 * (1 - 0.42 * smooth(k * 1.35) + 0.42 * smooth((k - 0.7) / 0.3)), one = stem(t, { high, wide, sides: 36, ribs: 0, flare: 0.6 }); for (let c = 0; c < 9; c += 1) for (const s of [-1, 1]) { const on = (n) => { const k = n / 30, a = (c / 9) * TAU + s * k * (1.2 + high / 260), r = wide(k) * (1 + 0.6 * Math.exp((-k * high) / 9)) + 0.35; return [Math.cos(a) * r, k * one.y1, Math.sin(a) * r]; }; for (let n = 0; n < 30; n += 1) t.b.bar(on(n), on(n + 1), 0.48, KIND.printed, EARTH, { sides: 5 }); } crown(t, one, open, 0.62); return t.done();
  },
  /** Two legs far apart that lean together and go on as one, like an arch of rock; gardens hang between them. */
  twins(high, open) {
    const t = tools(), join = 0.62, off = (k) => 15.5 * Math.sqrt(Math.max(0, 1 - (k / join) ** 2)); for (const s of [-1, 1]) stem(t, { high: high * join, wide: (k) => 7.8 - 0.6 * k, mid: (k) => [s * off(k * join), 0], sides: 24, hue: s > 0 ? EARTH : "#93543a", seed: 0.3 + s * 0.1, ribs: 5, flare: 0.5 }); const y0 = Math.round((high * join) / STOREY) * STOREY;
    crown(t, stem(t, { y0, high, wide: (k) => 10.4 * (1 - 0.42 * k), sides: 28, flare: 0, seed: 0.5 }), open); for (let y = y0 * 0.3, n = 0; y < y0 * 0.84; y += Math.max(15, y0 * 0.17), n += 1) { const k = y / high, w = off(k) - 5.5; if (w < 3) break; t.b.box(0, 0, w, 3.8, y - 1.4, y, KIND.printed, EARTH, { luck: 0.3, top: KIND.paving, lid: PALE }); t.garden(rounded(0, 0, w - 1.2, 1.5, 0.5), y, planted(0, 0, w - 2, 0.9, 5, 1.6)); if (open) t.rail(rounded(0, 0, w, 3.7, 0.2), y); else t.vault(0, 0, 3.7, w, y, 5, Math.PI / 2); } t.mast(0, 0, high + (open ? 2 : 6), high * 0.06); return t.done();
  },
  /** The slimmest: three-sided with soft corners, turning as it rises, wide where it stands and a point of light on its head. */
  slim(high, open) {
    const t = tools(), N = 30, line = (k, r) => Array.from({ length: N }, (_, n) => { const a = (n / N) * TAU, w = r * (1 + 0.17 * Math.cos(3 * (a - k * (1.1 + high / 420)))); return [Math.cos(a) * w, Math.sin(a) * w]; }), one = stem(t, { high, wide: (k) => 12 * (1 - 0.58 * k ** 0.85), line, flare: 0.75, seed: 0.4, ribs: 3 }); crown(t, one, open, 1.9); t.b.lathe(0, 0, [[one.y1 + 11, 0.3], [one.y1 + 12.2, 0.9], [one.y1 + 13.4, 0.1]], KIND.lamp, "#ffd59a", { sides: 10 }).bar([0, one.y1 + 1, 0], [0, one.y1 + 11, 0], 0.3, KIND.panel, PALE); return t.done();
  },
};
/** One of them, made for about this height: { frame, glass, trees }. `open`: under a sky one can breathe its gardens lie open; without one they are under glass. */
export const towerShape = (shape, high, open = false) => made[shape](high, open);
/** Which height a tower is made at, and how much it is pulled to be exactly as high as its plan says. */
export const madeFor = (high) => { const at = HIGH.reduce((best, one) => (Math.abs(Math.log(one / high)) < Math.abs(Math.log(best / high)) ? one : best)); return [at, high / at]; };
