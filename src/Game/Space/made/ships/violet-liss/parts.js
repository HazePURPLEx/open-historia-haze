/*! Open Historia — the ships of the violet Liss: what all four share © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The owner's design: docs/design/races/ships/violet-liss.md. Large flat plates of black steel that meet in sharp silver edges, one broad band of midnight violet laid slantwise over each, and very little light: thin slits of violet.
import { HULL } from "../clay.js";

export const BLACK = "#4a4a52", DEEP = "#2a2a30", VIOLET = "#5f4763", SILVER = "#c3c2c8", STEEL = "#45454d", NEON = "#9a4cff", ROOM = "#6a35b8", GLASS = "#56286f", TINT = [0.6, 0.25, 1];
/** A hull of flat plates, the same on both sides: `rows` [{ z, at: [[x, y], …] }], its right half from the middle of its back to that of its keel; `edges`: corners that are silver. Gives what lays a band over it. */
export const plated = (c, rows, { hue = BLACK, hues = [], edges = [], r = 0.3, caps = [true, true] } = {}) => {
  const last = rows.length - 1, count = rows[0].at.length, row = (z) => { let k = 0; while (k < last - 1 && z > rows[k + 1].z) k += 1; const t = (z - rows[k].z) / (rows[k + 1].z - rows[k].z); return rows[k].at.map(([x, y], i) => [x + (rows[k + 1].at[i][0] - x) * t, y + (rows[k + 1].at[i][1] - y) * t]); };
  const inner = (z) => { const at = row(z); return [0, (at[0][1] + at[count - 1][1]) / 2, z]; }, put = (s, [x, y], z) => [s * x, y, z];
  c.both((s) => { for (let j = 0; j < last; j += 1) for (let k = 0; k + 1 < count; k += 1) { const [a, b] = [rows[j], rows[j + 1]]; c.face([put(s, a.at[k], a.z), put(s, b.at[k], b.z), put(s, b.at[k + 1], b.z), put(s, a.at[k + 1], a.z)], hues[k] || hue, HULL.pearl, inner((a.z + b.z) / 2)); } for (const k of edges) c.line(rows.map(({ z, at }) => put(s, at[k], z)), r, SILVER, { over: 0 }); });
  [0, last].forEach((j, e) => { if (caps[e]) c.face([...rows[j].at.map((p) => put(1, p, rows[j].z)), ...rows[j].at.slice(1, -1).reverse().map((p) => put(-1, p, rows[j].z))], DEEP, HULL.pearl, inner(rows[e ? 0 : last].z)); });
  return {
    row,
    /** A band over it on the side `s`: `ways` [[corner, z from, z to], …], a corner may lie between two (1.5). `out`: how far off the hull. */
    band(s, ways, out, more = VIOLET) {
      const on = (i, z) => { const at = row(z), k = Math.min(count - 2, Math.floor(i)), t = i - k, p = at[k].map((v, n) => v + (at[k + 1][n] - v) * t), m = inner(z), l = Math.hypot(p[0], p[1] - m[1]) || 1; return [s * (p[0] + (p[0] / l) * out), p[1] + ((p[1] - m[1]) / l) * out, z]; }, n = c.less(6, 2);
      for (let w = 0; w + 1 < ways.length; w += 1) { const [[i, a0, a1], [k, b0, b1]] = [ways[w], ways[w + 1]], m = c.less(3, 1); for (let q = 0; q < n; q += 1) { const t = (v) => v / n, za = (v) => a0 + (a1 - a0) * t(v), zb = (v) => b0 + (b1 - b0) * t(v); for (let g = 0; g < m; g += 1) { const of = (e, v) => { const f = e / m, a = za(v), b = zb(v); return on(i + (k - i) * f, a + (b - a) * f); }; c.face([of(g, q), of(g, q + 1), of(g + 1, q + 1), of(g + 1, q)], more, HULL.pearl, inner((za(q) + zb(q + 1)) / 2)); } } }
      for (const e of [1, 2]) c.line(ways.map((w) => on(w[0], w[e])), r, SILVER, { over: 0 }); return on;
    },
  };
};
/** A flat piece with an upper and a lower side and silver round it: corners seen from above, `thick` metres. */
export const wing = (c, at, thick, hue = BLACK, r = 0.06) => { const low = at.map(([x, y, z]) => [x, y - thick, z]), mid = at.concat(low).reduce((sum, p) => sum.map((v, k) => v + p[k] / (at.length * 2)), [0, 0, 0]); c.face(at, hue, HULL.pearl, mid); c.face(low, DEEP, HULL.pearl, mid); for (let k = 0; k < at.length; k += 1) { const m = (k + 1) % at.length; c.face([at[k], at[m], low[m], low[k]], hue, HULL.pearl, mid); } if (r) c.line(at, r, SILVER, { closed: true, over: 0 }); };
/** A drive hidden in a flat housing: all one sees is a slit of light. */
export const slit = (c, [x, y, z], [w, h, d], hue = BLACK, r = h * 0.05) => { c.block([x, y, z - d / 2], [w, h, d], hue, { kind: HULL.pearl, cut: h * 0.25, slim: 0.25, rims: true, ends: [false, true], r, rim: SILVER }); c.face([[x - w * 0.4, y - h * 0.16, z + 0.02 * h], [x + w * 0.4, y - h * 0.16, z + 0.02 * h], [x + w * 0.4, y + h * 0.16, z + 0.02 * h], [x - w * 0.4, y + h * 0.16, z + 0.02 * h]], NEON, HULL.light, [x, y, z - d]); };
