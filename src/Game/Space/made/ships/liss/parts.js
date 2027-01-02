/*! Open Historia — the ships of the Liss: what all four share © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The owner's design: docs/design/races/ships/liss.md. Pearl-white metal in large plates, deep blue between, gold on the edges, and turquoise light on all that has to do with warp.
import { HULL } from "../clay.js";

export const PEARL = "#bdb9b4", PALE = "#a5a29e", BLUE = "#323f78", GOLD = "#b6955f", STEEL = "#5b626c", DARK = "#2b3038", WARP = "#45e6dc", GLASS = "#2e4a78", COOL = "#8fe8f4", TINT = [0.25, 0.95, 0.9];
const TURN = Math.PI * 2;
/** A hull the same on both sides: `rows` [{ z, at: [[x, y], …] }], its right half from the middle of its back to that of its keel; `hues` for each strip between two of those [colour, kind]; `gold`: corners with a gold line. */
export const hull = (c, rows, hues, { gold = [], r = 0.5, caps = [true, true], over = 0 } = {}) => {
  c.both((s) => { for (let j = 0; j + 1 < rows.length; j += 1) { const [a, b] = [rows[j], rows[j + 1]], mid = [0, (a.at[0][1] + a.at.at(-1)[1]) / 2, (a.z + b.z) / 2]; for (let k = 0; k + 1 < a.at.length; k += 1) { const [hue, kind = HULL.pearl, sway = 0] = hues[k]; c.face([[s * a.at[k][0], a.at[k][1], a.z], [s * b.at[k][0], b.at[k][1], b.z], [s * b.at[k + 1][0], b.at[k + 1][1], b.z], [s * a.at[k + 1][0], a.at[k + 1][1], a.z]], hue, kind, [s * 1e-3, mid[1], mid[2]], { sway }); } }
    for (const k of gold) c.line(rows.map(({ z, at }) => [s * at[k][0], at[k][1], z]), r, GOLD, { over }); });
  [0, rows.length - 1].forEach((j, e) => { if (!caps[e]) return; const { z, at } = rows[j]; c.face([...at.map(([x, y]) => [x, y, z]), ...at.slice(1, -1).reverse().map(([x, y]) => [-x, y, z])], PALE, HULL.pearl, [0, at[0][1], rows[e ? 0 : rows.length - 1].z]); });
};
/** A ring that stands upright across the ship, or a part of it: its middle, `R` metres, from one angle to another (0 to its right, a quarter turn up); light runs along its inside. */
export const hoop = (c, [x, y, z], R, from, to, { wide = R * 0.16, deep = R * 0.1, many = 40 } = {}) => {
  const n = c.less(many, Math.round(many * 0.5)), whole = Math.abs(to - from) > TURN - 1e-3, at = (t, r, d) => { const a = from + (to - from) * t; return [x + Math.cos(a) * r, y + Math.sin(a) * r, z + d]; }, out = (t, k = 1) => { const a = from + (to - from) * t; return [Math.cos(a) * k, Math.sin(a) * k, 0]; }, run = Math.abs(to - from) * R, h = wide / 2, lo = R - deep / 2, hi = R + deep / 2;
  const band = (one, two, hue, kind, face, more = {}) => c.net.sheet((u, v) => { const [r, d] = v < 0.5 ? one : two; return at(u, r, d); }, n, 1, hue, kind, { face, skin: (u, v) => [u * run, v * wide], flip: false, ...more });
  // (Its faces are told where they look, so that it doesn't matter which way round a strip is laid.)
  const strip = (one, two, hue, kind, face) => { const flat = face(0), p = at(0, ...one), q = at(0, ...two), t = at(0.01, ...one), a = q.map((v, k) => v - p[k]), b = t.map((v, k) => v - p[k]), w = [b[1] * a[2] - b[2] * a[1], b[2] * a[0] - b[0] * a[2], b[0] * a[1] - b[1] * a[0]]; band(one, two, hue, kind, face, { flip: w.reduce((sum, v, k) => sum + v * flat[k], 0) < 0 }); };
  strip([hi, -h * 0.7], [hi, h * 0.7], PEARL, HULL.pearl, (u) => out(u)); for (const s of [1, -1]) { strip([hi, s * h * 0.7], [hi - deep * 0.3, s * h], GOLD, HULL.edge, () => [0, 0, s]); strip([hi - deep * 0.3, s * h], [lo + deep * 0.2, s * h], PEARL, HULL.pearl, () => [0, 0, s]); strip([lo + deep * 0.2, s * h], [lo, s * h * 0.75], GOLD, HULL.edge, () => [0, 0, s]); strip([lo, s * h * 0.75], [lo, s * h * 0.55], DARK, HULL.dark, (u) => out(u, -1)); }
  strip([lo, -h * 0.56], [lo, h * 0.56], WARP, HULL.light, (u) => out(u, -1)); if (!whole) for (const t of [0, 1]) c.block(at(t, R, 0), [deep * 1.25, deep * 1.25, wide * 1.1], GOLD, { kind: HULL.edge, cut: deep * 0.2 });
};
/** A drive: a dark drum in gold hoops with turquoise light round its end. */
export const drive = (c, [x, y], r, z0, z1, hue = STEEL) => {
  const z = (v) => z0 + (z1 - z0) * v; c.round([x, y], [[z(0), r * 0.6], [z(0.08), r * 0.9], [z(0.5), r]], 20, hue); c.round([x, y], [[z(0.5), r * 0.86], [z(0.72), r * 0.86]], 20, WARP, HULL.light); c.round([x, y], [[z(0.72), r * 1.04], [z(0.94), r], [z(1), r * 0.86], [z(1) - 0.02, r * 0.7], [z(0.86), r * 0.6]], 20, PEARL, HULL.pearl);
  for (const [v, k] of [[0.06, 0.98], [0.28, 1.04], [0.47, 1.06], [0.71, 1.09], [0.95, 1.04]]) c.round([x, y], [[z(v), r * (k - 0.1)], [z(v) + 0.01, r * k], [z(v + 0.035), r * k], [z(v + 0.035) + 0.01, r * (k - 0.1)]], 20, GOLD, HULL.edge);
  c.net.sheet((u, v) => { const a = u * TURN; return [x + Math.cos(a) * r * 0.62 * v, y + Math.sin(a) * r * 0.62 * v, z(0.88)]; }, c.less(18, 6), 1, WARP, HULL.light, { flip: true, face: () => [0, 0, 1], skin: () => [0, 0] });
};
/** A rounded deck that stands on another: how far it goes ahead, back and to its sides, its floor and its top. `band`: a strip of windows round it, as shares of its height. */
export const tier = (c, [z0, z1, w, low, top], hue, { slope = 0.12, sharp = 1, band = null, glass = false, r = 0.35 } = {}) => {
  const long = (z1 - z0) / 2, mid = (z0 + z1) / 2, n = c.less(40, 10), plan = (u, k) => { const a = u * TURN, co = Math.cos(a), si = Math.sin(a); return [w * k * Math.sign(co) * Math.abs(co) ** (si < 0 ? sharp : 0.7), mid + long * k * Math.sign(si) * Math.abs(si) ** 0.8]; }, at = (u, v, out = 0) => { const k = 1 - slope * v, [x, z] = plan(u, k); return [x * (1 + out / w), low + (top - low) * v, mid + (z - mid) * (1 + out / long)]; }, around = (w + long) * 3.1;
  c.net.sheet((u, v) => at(u, v), n, 2, hue, HULL.pearl, { flip: true, skin: (u, v) => [u * around, low + (top - low) * v] }); c.net.sheet((u, v) => { const [x, y, z] = at(u, 1); return [x * v, y + (1 - v) * (top - low) * 0.10, mid + (z - mid) * v]; }, n, 2, hue, HULL.pearl, { flip: true, skin: (u, v) => { const [x, , z] = at(u, 1); return [z * v, x * v]; } });
  c.line(Array.from({ length: n + 1 }, (_, k) => at(k / n, 1)), r, GOLD, { over: 0 }); if (band) c.net.sheet((u, v) => at(u, band[0] + (band[1] - band[0]) * v, w * 0.02 + 0.1), n, 1, glass ? GLASS : COOL, glass ? HULL.glazed : HULL.panes, { flip: true, sway: () => (glass ? 0.8 : 0), skin: (u, v) => [u * around, v * (band[1] - band[0]) * (top - low)] });
};
/** A plate with two sides, seen from above: its corners [[x, y, z], …], `thick` metres, gold round it. */
export const slab = (c, at, thick, hue, { r = 0.06, under = PALE } = {}) => {
  const low = at.map(([x, y, z]) => [x, y - thick, z]), mid = at.concat(low).reduce((sum, p) => sum.map((v, k) => v + p[k] / (at.length * 2)), [0, 0, 0]);
  c.face(at, hue, HULL.pearl, mid); c.face(low, under, HULL.pearl, mid); for (let k = 0; k < at.length; k += 1) { const m = (k + 1) % at.length; c.face([at[k], at[m], low[m], low[k]], hue, HULL.pearl, mid); } if (r) c.line(at, r, GOLD, { closed: true, over: 0 });
};
