/*! Open Historia — the Fate Engine's ships: round hulls and bent limbs © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What clay.js doesn't have: bodies without corners. Every piece here finds by itself which of its sides looks out.
import { HULL } from "./clay.js";

const TURN = Math.PI * 2, sub = (a, b) => a.map((v, k) => v - b[k]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
/** A bent sheet `at(u, v)` that is seen from the side away from `from(v)`. */
export const sheet = (c, at, nu, nv, hue, kind, from, more = {}) => { const e = 0.01, p = at(0.5, 0.5), way = cross(sub(at(0.5 + e, 0.5), at(0.5 - e, 0.5)), sub(at(0.5, 0.5 + e), at(0.5, 0.5 - e))); c.net.sheet(at, nu, nv, hue, kind, { flip: dot(way, sub(p, from(0.5))) < 0, ...more }); };
/** A limb through `points` [[x, y, z, r], …], smooth and as thick as each of them says; it is wider than high: `up` says which way its broad side looks, from a point of it. */
export const limb = (c, points, hue, { kind = HULL.stone, sides = 7, step = 5, wide = 1.3, high = 0.72, up = () => [0, 1, 0] } = {}) => {
  const many = points.length, of = (k) => points[Math.max(0, Math.min(many - 1, k))], parts = many - 1, n = Math.max(2, c.less(parts * step, parts + 1)), on = Array.from({ length: n + 1 }, (_, j) => { const t = (j / n) * parts, k = Math.min(parts - 1, Math.floor(t)), f = t - k, [a, b, d, g] = [of(k - 1), of(k), of(k + 1), of(k + 2)]; return b.map((v, i) => 0.5 * (2 * v + (d[i] - a[i]) * f + (2 * a[i] - 5 * v + 4 * d[i] - g[i]) * f * f + (3 * v - a[i] - 3 * d[i] + g[i]) * f ** 3)); });
  const ways = on.map((_, j) => unit(sub(on[Math.min(n, j + 1)].slice(0, 3), on[Math.max(0, j - 1)].slice(0, 3)))), long = [0]; for (let j = 1; j <= n; j += 1) long.push(long[j - 1] + Math.hypot(...sub(on[j].slice(0, 3), on[j - 1].slice(0, 3))));
  let side = unit(cross(ways[0], Math.abs(ways[0][1]) > 0.8 ? [1, 0, 0] : [0, 1, 0])); const frames = ways.map((w, j) => { const broad = up(on[j]), flat = cross(w, broad), turn = Math.hypot(...flat) > 0.35 * Math.hypot(...broad) ? unit(flat) : side; side = unit(sub(turn, w.map((v) => v * dot(turn, w)))); return [side, cross(w, side)]; }), s = Math.max(4, c.less(sides, 4));
  const ring = (j, a) => on[j].slice(0, 3).map((v, k) => v + (frames[j][0][k] * Math.cos(a) * wide + frames[j][1][k] * Math.sin(a) * high) * on[j][3]), at = (u, v) => { const t = v * n, j = Math.min(n - 1, Math.floor(t + 1e-9)), f = t - j, a = ring(j, u * TURN), b = ring(j + 1, u * TURN); return a.map((q, k) => q + (b[k] - q) * f); };
  sheet(c, at, s, n, hue, kind, () => { const j = Math.floor(n / 2), f = n / 2 - j, a = on[j], b = on[Math.min(n, j + 1)]; return [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * f); }, { face: (u, v) => { const j = Math.round(v * n), [p, q] = frames[j]; return unit(p.map((w, k) => w * Math.cos(u * TURN) * high + q[k] * Math.sin(u * TURN) * wide)); }, skin: (u, v) => { const t = v * n, j = Math.min(n - 1, Math.floor(t + 1e-9)); return [long[j] + (long[j + 1] - long[j]) * (t - j), u * 9]; } });
};
/** A long round hull: `size(z)` gives { x, y, w, up, low } (its middle, half its width, how far it goes up and down), on the side `s`. */
export const husk = (c, s, size, z0, z1, { square = 0.8, lean = 1.25 } = {}) => {
  const pow = (v) => Math.sign(v) * Math.abs(v) ** square, zOf = (v) => z0 + (z1 - z0) * v ** lean, mid = (z) => { const { x, y } = size(z); return [s * x, y, z]; };
  /** A point of it: `a` in turns (0 its outer side, 0.25 its back, 0.5 its inner side), `out` metres off. */
  const at = (a, z, out = 0) => { const { x, y, w, up, low } = size(z), co = Math.cos(a * TURN), si = Math.sin(a * TURN); return [s * (x + w * pow(co) + out * co), y + (si > 0 ? up : low) * pow(si) + out * si, z]; };
  return {
    at, mid,
    part(a0, a1, hue, kind, { nu = 12, nv = 30, out = 0, from = z0, to = z1, sway = 0, skin = null, seams = true } = {}) { const b = (v) => (from === z0 && to === z1 ? zOf(v) : from + (to - from) * v), lo = typeof a0 === "function" ? a0 : () => a0, hi = typeof a1 === "function" ? a1 : () => a1, big = Math.max(...[0.3, 0.5, 0.7].map((v) => { const { w, up } = size(b(v)); return w + up; })); sheet(c, (u, v) => { const z = b(v); return at(lo(z) + (hi(z) - lo(z)) * u, z, out); }, c.less(nu, 3), c.less(nv, 7), hue, kind, (v) => mid(b(v)), { skin: skin || ((u, v) => { const z = b(v); return [z, (lo(z) + (hi(z) - lo(z)) * u) * big * (seams ? 3 : 0)]; }), sway: () => sway }); },
    line(a, from, to, r, hue, { out = 0.1, kind = HULL.edge, many = 24, over = 0 } = {}) { const n = c.less(many, 6), on = typeof a === "function" ? a : () => a; c.line(Array.from({ length: n + 1 }, (_, k) => { const z = from + ((to - from) * k) / n; return at(on(z), z, out); }), r, hue, { kind, over }); },
    cap(z, hue, kind) { c.face(Array.from({ length: 16 }, (_, k) => at(k / 16, z)), hue, kind, mid(z + (z < (z0 + z1) / 2 ? 1 : -1))); },
  };
};
/** A ball, as wide, high and long as `r` says. */
export const ball = (c, [x, y, z], [rx, ry, rz], hue, kind = HULL.plate, { nu = 24, nv = 14, sway = 0 } = {}) => sheet(c, (u, v) => { const a = u * TURN, b = Math.PI * (0.004 + 0.992 * v); return [x + Math.cos(a) * Math.sin(b) * rx, y + Math.cos(b) * ry, z + Math.sin(a) * Math.sin(b) * rz]; }, c.less(nu, 5), c.less(nv, 3), hue, kind, () => [x, y, z], { skin: (u, v) => [u * TURN * rx, v * Math.PI * ry], sway: () => sway });
/** A round or long deck that stands on another: its middle, half its width and length, floor, top, and how much its walls lean in. */
export const deck = (c, [x, z], [w, l], low, top, hue, kind, { slope = 0.15, rim = null, r = 0.4, band = null } = {}) => {
  const n = c.less(28, 8), at = (u, v, out = 0) => { const a = u * TURN, k = 1 - slope * v, co = Math.cos(a), si = Math.sin(a); return [x + (w * k + out) * Math.sign(co) * Math.abs(co) ** 0.8, low + (top - low) * v, z + (l * k + out) * Math.sign(si) * Math.abs(si) ** 0.8]; }, from = () => [x, low, z], run = (w + l) * 3.1;
  sheet(c, (u, v) => at(u, v), n, 1, hue, kind, from, { skin: (u, v) => [u * run, v * (top - low)] }); sheet(c, (u, v) => { const [p, , q] = at(u, 1); return [x + (p - x) * v, top, z + (q - z) * v]; }, n, 1, hue, kind, from, { face: () => [0, 1, 0], flip: true, skin: (u, v) => { const [p, , q] = at(u, 1); return [z + (q - z) * v, x + (p - x) * v]; } });
  if (rim) c.line(Array.from({ length: n }, (_, k) => at(k / n, 1)), r, rim, { closed: true, over: 0 }); if (band) sheet(c, (u, v) => at(u, band.from + (band.to - band.from) * v, 0.15), n, 1, band.hue, band.kind || HULL.panes, from, { skin: (u, v) => [u * run, v * (band.to - band.from) * (top - low)], sway: () => band.sway || 0 });
};
