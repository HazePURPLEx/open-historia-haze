/*! Open Historia — creatures: the net of points a body is drawn from, and its hard and thin parts © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// All of a body is one net. Each point has, besides where it is and how it lies: `dye` its colour and how much light reaches it, `coat` [pattern: over 0 marked, light: over 0 it shines, armour: 0 the soft skin below,
// 1 the one above, 2 horn; sways: how far it hangs loose, in metres], `fold` [where it is in a row of folds, in turns of a circle; how deep they are; how fine the skin is; the mouth: how far above its line, in gaps], `sort` what it is made of: 0 skin, 1 horn, 2 a thin web, 3 an eye, 4 a lamp. Pure.
import { add, clamp, cross, dot, length, less, mix, unit } from "./skinned.js";

export const SORT = Object.freeze({ skin: 0, horn: 1, web: 2, eye: 3, lamp: 4 });
export const createNet = (names) => {
  const at = [], lean = [], dye = [], coat = [], fold = [], sort = [], bones = [], much = [], faces = [], index = new Map(names.map((name, n) => [name, n]));
  const point = (p, n, colour, lit, own, what, by) => { at.push(p[0], p[1], p[2]); lean.push(n[0], n[1], n[2]); dye.push(colour[0], colour[1], colour[2], lit); coat.push(own[0], own[1], own[2], own[3] || 0); fold.push(own[4] || 0, own[5] || 0, own[6] || 0, own[7] ?? 12); sort.push(what); for (let k = 0; k < 4; k += 1) { bones.push(by[k] ? index.get(by[k][0]) ?? 0 : 0); much.push(by[k] ? by[k][1] : 0); } return at.length / 3 - 1; };
  /** A sheet of `u` by `v` squares: on(u, v) → { p, colour, lit, own, n }; `round`: it closes in u. Both sides are drawn if `both`. */
  const sheet = (on, u, v, what, by, { both = false, flip = false } = {}) => {
    const rows = []; for (let j = 0; j <= v; j += 1) for (let i = 0; i <= u; i += 1) rows.push(on(i / u, j / v)); const w = u + 1, P = (i, j) => rows[clamp(j, 0, v) * w + clamp(i, 0, u)].p;
    const first = at.length / 3, lay = (k, own = 1) => { for (let j = 0; j <= v; j += 1) for (let i = 0; i <= u; i += 1) { const r = rows[j * w + i]; let n = r.n && r.n.map((q) => q * own * k); if (!n) { const closes = length(less(P(0, j), P(u, j))) < 1e-6, a = closes ? less(P(i === u ? 1 : i + 1, j), P(i === 0 ? u - 1 : i - 1, j)) : less(P(i + 1, j), P(i - 1, j)), b = less(P(i, j + 1), P(i, j - 1)); n = unit(cross(a, b)); if (!(length(n) > 0.5)) n = [0, 1, 0]; } point(r.p, [n[0] * k, n[1] * k, n[2] * k], r.colour, r.lit ?? 1, r.own, what, r.by || by); } };
    const s = flip ? -1 : 1; lay(s, s); const quads = (o, turn) => { for (let j = 0; j < v; j += 1) for (let i = 0; i < u; i += 1) { const a = o + j * w + i, b = a + 1, c = a + w, d = c + 1; if (turn) faces.push(a, c, b, b, c, d); else faces.push(a, b, c, b, d, c); } }; quads(first, flip); if (both) { const second = at.length / 3; lay(-s, s); quads(second, !flip); }
  };
  /** A round thing along points, `r`: how thick at each: a horn, a claw, a thread. `look(t, round)` → { colour, own, lit }. */
  const tube = (points, r, sides, what, by, look, { rings = null, flat = 1, side = null } = {}) => {
    const many = points.length, ways = points.map((_, n) => unit(less(points[Math.min(many - 1, n + 1)], points[Math.max(0, n - 1)]))); let s = side ? unit(cross(cross(ways[0], side), ways[0])) : unit(cross(ways[0], Math.abs(ways[0][1]) > 0.9 ? [0, 0, 1] : [0, 1, 0]));
    const frames = ways.map((w) => { s = unit(less(s, w.map((v) => v * dot(s, w)))); return [s, unit(cross(w, s))]; });
    sheet((u, v) => { const n = Math.round(v * (many - 1)), [a, b] = frames[n], q = u * Math.PI * 2, e = rings ? rings(v, u) : 1, c = Math.cos(q), d = Math.sin(q), l = look(v, u); return { p: add(add(points[n], a, c * r[n] * e), b, d * r[n] * e * flat), ...l, by: l.by }; }, sides, many - 1, what, by);
  };
  // (How far a place goes with the jaw is told by where it lies, `jaws`, and not by the piece it lies on, so that no seam opens when the mouth does. What isn't of the head at all stays with its own bones.)
  const bite = (by, jaws) => { const of = (name) => by.reduce((s, [b, w]) => s + (b === name ? w : 0), 0), jaw = of("jaw"), head = of("head"), goes = jaws * Math.min(1, (jaw + head) * 2); return [["jaw", goes], ["head", (head + jaw) * (1 - goes)], ...by.filter(([b]) => b !== "jaw" && b !== "head").map(([b, w]) => [b, w * (1 - goes)])].filter(([, w]) => w > 0.002).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([b, w], _, all) => [b, w / all.reduce((s, [, q]) => s + q, 0)]); };
  const skin = (made, paint) => { const o = at.length / 3, many = made.at.length / 3; for (let n = 0; n < many; n += 1) { const p = [made.at[n * 3], made.at[n * 3 + 1], made.at[n * 3 + 2]], l = [made.lean[n * 3], made.lean[n * 3 + 1], made.lean[n * 3 + 2]], got = paint(p, l, made.main[n], made.dark[n]); point(p, l, got.colour, made.dark[n], got.own, SORT.skin, got.jaws == null ? made.by[n] : bite(made.by[n], got.jaws)); } for (const f of made.faces) faces.push(f + o); };
  return { point, sheet, tube, skin, done: () => { const sq = (v) => Math.round(255 * Math.sqrt(clamp(v))); return { at: Float32Array.from(at), lean: Int8Array.from(lean, (v) => Math.round(127 * clamp(v, -1, 1))), dye: Uint8Array.from(dye, (v, n) => (n % 4 === 3 ? Math.round(255 * clamp(v)) : sq(v))), coat: Float32Array.from(coat), fold: Float32Array.from(fold), sort: Uint8Array.from(sort), bones: Uint8Array.from(bones), much: Uint8Array.from(much, (v) => Math.round(v * 255)), faces: at.length / 3 > 65535 ? Uint32Array.from(faces) : Uint16Array.from(faces) }; } };
};
/** A bent line of `many` points: from `p` along `way`, `long`, bending toward `bend`. */
export const bent = (p, way, long, bend, many) => { const out = [p]; let w = unit(way), q = p; for (let n = 1; n < many; n += 1) { w = unit(add(w, bend, 1 / (many - 1))); q = add(q, w, long / (many - 1)); out.push(q); } return out; };
/** As many numbers from `a` to `b`, each `power` along. */
export const thins = (a, b, many, power = 1) => Array.from({ length: many }, (_, n) => mix(a, b, (n / (many - 1)) ** power));
