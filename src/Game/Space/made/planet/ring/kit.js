/*! Open Historia — the ring of docks round the Liss' world: the shapes of its pieces © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A keel like a string of shells, cream and gold, and on both of its faces what plan.js says of a piece: gardens under glass, quarters with towers, open shells with ships in them, houses of light, crowns, and the seven
// gates. In lengths of UNIT mil (plan.js), laid out straight and bent round the planet by clay.js: x along the ring, y along its axis, z outward from the middle of the keel. `fine`: 1 near, down to 0.1 for the far side.
// Everybody else who builds for this people out in space may take what is exported here: `clay.js` for the stuff, `hoop`, `shellRoof`, `tower`, `petal` for the shapes.
import { hash, rgb } from "../../noise.js";
import { AMBER, CREAM, createClay, DEEP, GLOW, GOLD, IS, less, mix, PEARL, SEA, SHADE, shadeIn, TURN, WHITE } from "./clay.js";
import { LONG } from "./plan.js";

const HALF = LONG / 2, sgn = Math.sign, dyes = new Map(), dyed = (hex, k) => { if (!dyes.has(hex)) dyes.set(hex, rgb(hex)); return dyes.get(hex).map((v) => v * k); }, soft = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** The keel's cut: half as wide and half as high as at x, swelling between its ribs. */
const swell = (x) => Math.abs(Math.sin((x / HALF) * Math.PI)) ** 0.7, WIDE = 20, HIGH = 7.6, cut = (a, x, k = 1) => { const c = Math.cos(a), s = Math.sin(a), w = (WIDE + 1.5 * swell(x)) * k, h = (HIGH + 1.0 * swell(x)) * k; return [x, sgn(s) * Math.abs(s) ** 0.8 * h, sgn(c) * Math.abs(c) ** 0.62 * w]; };
const along = (v) => (v - 0.5) * LONG;

/** What every piece has: the keel, its lit rows of windows, the rails of gold, two ribs, and the two light rails beside it on their struts. */
const keel = (n) => {
  const { fine } = n, from = (v) => [along(v), 0, 0];
  n.skin((u, v) => cut(u * TURN, along(v)), 44, 14, (u) => dyed(PEARL, 0.72 + 0.28 * Math.abs(Math.sin(u * TURN))), IS.plates, { from, skin: (u, v) => [along(v), u * 104] });
  for (const side of [0, Math.PI]) {
    for (const [a, b] of [[0.10, 0.46], [-0.46, -0.10]]) n.skin((u, v) => cut(side + mix(a, b, u), along(v), 1.012), 5, 12, SHADE, IS.panes, { from, skin: (u, v) => [along(v), (a > 0 ? u : 1 - u) * 4.4 + (side ? 20 : 0)] });
    for (const [a, r] of [[0, 0.62], [0.50, 0.42], [-0.50, 0.42]]) n.edge((v) => cut(side + a, along(v), 1.02), r, 14, GOLD, IS.metal, 5);
    for (const a of [0.60, -0.60]) n.lit((v) => cut(side + a, along(v), 1.016), 0.42, 12, GLOW, [0, 0, 1]);
  }
  // (Ribs: a broad one where two pieces meet, a slender one in the middle. As on a shell, each is a hoop that stands out, gold on both its edges.)
  for (const [x, w, out] of fine < 0.2 ? [[-HALF, 1.7, 1.10]] : [[-HALF, 1.7, 1.10], [0, 0.9, 1.055]]) {
    const on = (a, t) => { const p = cut(a, x + t * w, out - 0.03 * t * t); return p; }; n.skin((u, v) => on(u * TURN, v * 2 - 1), 40, 2, PEARL, IS.shell, { from: () => [x, 0, 0] });
    if (fine > 0.2) { for (const t of [-1, 1]) { n.edge((v) => on(v * TURN, t), 0.26, 40, GOLD, IS.metal, 4); n.skin((u, v) => { const p = cut(u * TURN, x + t * w, mix(0.98, out - 0.03, v)); return p; }, 40, 1, dyed(PEARL, 0.6), IS.shell, { from: () => [x - t * 9, 0, 0] }); } }
  }
  // (The rails: along the outer one trains go round the whole world, along the inner one light.)
  for (const [z, r, sides] of [[31, 1.05, 8], [-29.5, 0.8, 7]]) {
    n.edge((v) => [along(v), 0, z], r, 8, PEARL, IS.shell, sides); n.lit((v) => [along(v), 0, z + sgn(z) * r * 1.03], 0.55, 6, GLOW, [0, 1, 0]); if (fine > 0.2) for (const s of [-1, 1]) n.edge((v) => [along(v), s * r * 0.86, z - sgn(z) * r * 0.5], 0.16, 8, GOLD, IS.metal, 4);
    for (let k = 0; k < (fine < 0.2 ? 1 : 3); k += 1) { const x = -HALF + (k * LONG) / 3; for (const s of fine > 0.5 ? [-1, 1] : [0]) n.edge((v) => [x, s * 2.6 * (1 - v), mix(sgn(z) * 19, z, v)], (v) => 0.75 - 0.4 * v, 3, k ? PEARL : GOLD, k ? IS.shell : IS.metal, 5); n.edge((v) => [x + (v - 0.5) * 2.4, 0, z], r * 1.45, 1, GOLD, IS.metal, sides); }
  }
};
/** A tree's head as it is seen from far: a few lumps of leaves that have grown together. */
const lump = (n, x, y, z, r, s, k) => { const many = n.fine > 0.5 ? 3 : 1, hue = k % 9 === 0 ? "#b8707c" : k % 3 ? "#38682f" : "#57793a"; for (let q = 0; q < many; q += 1) {
  const way = k * 1.7 + q * 2.4, far = many > 1 ? r * (q ? 0.52 : 0.1) : 0, w = many > 1 ? r * (0.72 - 0.09 * q) : r, up = y + s * (r * (q ? 0.15 + 0.22 * hash(k, q, 51) : 0.55)), cx = x + Math.cos(way) * far, cz = z + Math.sin(way) * far;
  n.skin((u, v) => { const a = u * TURN, e = mix(-0.6, 1.57, v), o = w * (1 + 0.13 * Math.sin(a * 3 + k + q) * Math.cos(e) + 0.10 * Math.sin(a * 5 + e * 4 + q)); return [cx + Math.cos(a) * Math.cos(e) * o, up + s * Math.sin(e) * o * 0.8, cz + Math.sin(a) * Math.cos(e) * o]; }, many > 2 ? 6 : 5, 3, hue, IS.leaf, { from: () => [cx, up, cz] });
} };

/** A garden under a long bubble of glass, one on each face, with houses in steps to both sides of it. */
const garden = (n) => {
  keel(n); const { fine } = n, y0 = 7.9, wide = (v, k = 1) => 9.2 * k * Math.sqrt(Math.max(0.0001, 1 - Math.abs(2 * v - 1) ** 5)), X = (v) => (v - 0.5) * (LONG - 5);
  for (const s of [1, -1]) {
    const from = () => [0, s * y0, 0], over = (a, v, k = 1) => [X(v), s * (y0 + 0.6 + Math.sin(a) * wide(v, k) * 0.92), Math.cos(a) * wide(v, k)];
    n.skin((u, v) => [X(v), s * (y0 + 0.75), (u - 0.5) * 2 * wide(v, 0.97)], 6, 12, "#ffffff", IS.ground, { from: () => [0, 0, 0], skin: (u, v) => [X(v), (u - 0.5) * 18] });
    if (fine > 0.2) { for (let k = 0; k < less(96, fine ** 0.8, 16); k += 1) { const v = 0.05 + 0.9 * hash(k, 3, 7), q = (hash(k, 5, 7) - 0.5) * 2; if (Math.abs(q) < 0.22) continue; lump(n, X(v), s * (y0 + 0.8), q * wide(v, 0.80), 0.40 + 0.62 * hash(k, 9, 7), s, k); }
      n.sheet((u, v) => [X(0.04 + v * 0.92), s * (y0 + 0.95), (u - 0.5) * 2.0 + 1.3 * Math.sin(v * 9)], 1, less(16, fine, 4), GLOW, IS.light); }
    n.skin((u, v) => over(u * Math.PI, v), 14, 18, "#bfeef0", IS.vault, { from });
    if (fine > 0.2) for (let k = 0; k <= (fine > 0.5 ? 12 : 6); k += 1) { const v = k / (fine > 0.5 ? 12 : 6), big = k % 6 === 0; n.edge((u) => over(u * Math.PI, 0.012 + v * 0.976, 1.012), big ? 0.34 : 0.2, 12, big ? GOLD : PEARL, big ? IS.metal : IS.shell, 4); }
    n.edge((v) => over(Math.PI / 2, 0.01 + v * 0.98, 1.02), 0.3, 16, GOLD, IS.metal, 4); for (const a of [0, Math.PI]) { n.edge((v) => over(a, v, 1.03), 0.5, 18, PEARL, IS.shell, 5); n.lit((v) => over(a, 0.01 + v * 0.98, 1.10), 0.4, 14, AMBER, [0, 0, 1]); }
    // (The steps beside it: a wall of windows, a terrace, and again.)
    for (const side of [-1, 1]) for (const [k, z0, h, l] of [[0, 18.2, 1.3, 0.90], [1, 15.4, 2.7, 0.80]]) {
      const z_ = (v) => side * (z0 - 2.4 * Math.abs(2 * v - 1) ** 4), x_ = (v) => (v - 0.5) * LONG * l, base = y0 - 1.6; n.skin((u, v) => [x_(v), s * mix(base, base + h + 0.9, u), z_(v)], 1, 10, SHADE, IS.panes, { from: () => [0, 0, 0], skin: (u, v) => [x_(v), u * (h + 0.9) + k * 7] });
      n.skin((u, v) => [x_(v), s * (base + h + 0.9), mix(z_(v), side * 10.2, u)], 2, 10, "#ffffff", IS.ground, { from: () => [0, 0, 0], skin: (u, v) => [x_(v) + 40 * k, 30 + u * 7] }); n.edge((v) => [x_(v), s * (base + h + 1.0), z_(v)], 0.2, 10, k ? GOLD : PEARL, k ? IS.metal : IS.shell, 4);
      if (fine > 0.5) for (let q = 0; q < 16; q += 1) { const v = 0.05 + 0.90 * hash(q, k + side, 21); lump(n, x_(v), s * (base + h + 1), z_(v) - side * (0.8 + 1.2 * hash(q, k, 23)), 0.26 + 0.28 * hash(q, k, 22), s, q); }
    }
  }
};

/** A tower as they build them: a leaf of glass that turns as it rises, white ribs from foot to tip, gold where they meet. `r` half as wide at its foot, `h` high; `s`: up (1) or down (-1). */
export const tower = (n, [x, y, z], r, h, s = 1, { turn = 0.9, way = 0, flat = 0.62, ribs = 4, top = true } = {}) => {
  const { fine } = n, R = (v) => r * (1.12 - 0.30 * v - 0.62 * v ** 3.2 + 0.16 * Math.sin(v * Math.PI)), at = (a, v, k = 1) => { const c = Math.cos(a) * R(v) * k, q = Math.sin(a) * R(v) * k * flat, w = way + turn * v; return [x + c * Math.cos(w) - q * Math.sin(w), y + s * h * v, z + c * Math.sin(w) + q * Math.cos(w)]; }, from = (v) => [x, y + s * h * v, z];
  const small = r < 1.7; n.skin((u, v) => at(u * TURN, v), small ? 9 : 14, small ? 7 : 12, SEA, IS.panes, { from, skin: (u, v) => [u * r * 5, 100 + h * v] });
  for (let k = 0; k < (fine < 0.2 || small && fine < 0.5 ? 0 : ribs); k += 1) { const a = (k / ribs) * TURN; n.edge((v) => at(a, v * 0.995, 1.03), (v) => r * (0.11 - 0.06 * v), small ? 7 : 12, PEARL, IS.shell, small ? 4 : 5); if (fine > 0.5 && !small) n.lit((v) => at(a + 0.16, 0.04 + v * 0.9, 1.035), 0.12, 10, k % 2 ? GLOW : AMBER, [0, 0, 1]); }
  if (fine > 0.2 && !small) for (const v0 of [0.22, 0.42, 0.60, 0.76, 0.88]) n.edge((v) => at(v * TURN, v0, 1.05), r * 0.04, 16, GOLD, IS.metal, 4);
  if (top) { const w = way + turn; void w; n.edge((v) => [x, y + s * h * (0.97 + 0.24 * v), z], (v) => r * 0.12 * (1 - v) + 0.04, 2, GOLD, IS.metal, 5); }
};
/** A quarter: a round place on each face with towers of many heights, low houses between them. */
const city = (n) => {
  keel(n); const { fine } = n;
  for (const s of [1, -1]) {
    const y0 = s * 8.0; n.skin((u, v) => { const a = u * TURN, k = mix(0.02, 1, v); return [Math.cos(a) * 25 * k, y0 + s * 0.5, Math.sin(a) * 17.6 * k]; }, 24, 3, "#ffffff", IS.ground, { from: () => [0, 0, 0], skin: (u, v) => [Math.cos(u * TURN) * 25 * v, 60 + Math.sin(u * TURN) * 17 * v] }); n.edge((v) => [Math.cos(v * TURN) * 25, y0 + s * 0.5, Math.sin(v * TURN) * 17.6], 0.5, 30, GOLD, IS.metal, 5); n.skin((u, v) => [Math.cos(u * TURN) * 25, y0 + s * (0.5 - 3 * v), Math.sin(u * TURN) * 17.6], 26, 1, SHADE, IS.panes, { from: () => [0, y0, 0], skin: (u, v) => [u * 134, v * 3] });
    // (Two great ones and a crowd that grows lower towards the edge, each with its own turn; more of them on the upper face.)
    const all = [[1.5, 0.5, 3.1, 35], [-6.2, -2.6, 2.3, 25], [8.4, 3.2, 2.2, 22]]; for (let k = 0; all.length < 34 && k < 220; k += 1) { const a = k * 2.39996, q = Math.sqrt((k + 6) / 120); if (q > 0.93) break; const x = Math.cos(a) * 23.4 * q, z = Math.sin(a) * 16.2 * q, r = 0.75 + 0.95 * hash(k, 1, s + 40), h = mix(17, 4.5, q ** 0.8) * (0.55 + 0.75 * hash(k, 2, s + 40)); if (!all.some(([p, w, o]) => Math.hypot(p - x, w - z) < o + r + 0.7)) all.push([x, z, r, h]); }
    all.forEach(([x, z, r, h], k) => { if (fine < 0.2 && k > 9) return; tower(n, [x, y0 + s * 0.4, z], r, h * (s > 0 ? 1 : 0.84), s, { way: k * 1.3, turn: 0.6 + 0.6 * hash(k, 2, 4), ribs: k < 3 ? 5 : 3, flat: 0.55 + 0.3 * hash(k, 3, 4) }); });
    if (fine > 0.5) for (let k = 0; k < 60; k += 1) { const a = k * 2.39996, q = 0.42 + 0.52 * hash(k, 4, 30), x = Math.cos(a) * 24 * q, z = Math.sin(a) * 16.6 * q; if (all.some(([p, w, r]) => Math.hypot(p - x, w - z) < r + 0.8)) continue; if (k % 3) lump(n, x, y0 + s * 0.5, z, 0.32 + 0.34 * hash(k, 5, 30), s, k); else { const h = 0.9 + 1.3 * hash(k, 6, 30), r = 0.7; n.skin((u, v) => { const e = v * 1.57; return [x + Math.cos(u * TURN) * r * Math.cos(e * 0.999), y0 + s * (0.5 + h * Math.sin(e)), z + Math.sin(u * TURN) * r * Math.cos(e * 0.999)]; }, 10, 5, SHADE, IS.panes, { from: () => [x, y0, z], skin: (u, v) => [u * 7 + k, v * h] }); } }
  }
};

/** Half an open shell that leans out from the keel: `w` to each side, `d` deep, rising to `h`; ribs like a fan, a rim of gold. `s`: the upper half or the lower. */
export const shellRoof = (n, [x, y, z], w, d, h, s = 1, { ribs = 11, curl = 0.16 } = {}) => {
  const { fine } = n, at = (u, v, k = 0) => { const a = (u - 0.5) * 2 * 1.42, fan = Math.abs(Math.sin(u * ribs * Math.PI)), rise = Math.sin(v * 1.75) / Math.sin(1.75), r = v * (1 + 0.03 * fan * v); return [x + Math.sin(a) * w * r, y + s * (h * rise * (1 - 0.30 * Math.abs(Math.sin(a)) ** 3) + (0.05 + 0.055 * fan) * h * v + k - curl * h * v ** 6), z + Math.cos(a) * d * r]; };
  const many = less(ribs * 5, fine, 11), deep = less(12, fine, 4), from = (up) => () => [x, y + (up ? -99 : 99) * s, z];
  n.skin((u, v) => at(u, v, 0.45), many, deep, (u, v) => dyed(PEARL, 0.80 + 0.20 * Math.abs(Math.sin(u * ribs * Math.PI)) + 0.05 * v), IS.shell, { from: from(true), rough: true }); n.skin((u, v) => at(u, v, -0.15), many, deep, (u, v) => { const k = Math.abs(Math.sin(u * ribs * Math.PI)); return dyed(CREAM, (0.42 + 0.5 * k) * (0.55 + 0.45 * v)); }, IS.haze, { from: from(false), rough: true, skin: (u, v) => [u * ribs, v] });
  n.edge((v) => at(v, 1, 0.15), 0.62, ribs * 5, GOLD, IS.metal, 6); if (fine > 0.2) for (let k = 1; k < ribs; k += 1) n.edge((v) => at(k / ribs, 0.12 + v * 0.88, 0.5), 0.24, 8, GOLD, IS.metal, 4); n.lit((v) => at(0.01 + v * 0.98, 0.93, -0.5), 0.6, ribs * 3, GLOW, [0, 0, 1]);
};
/** A harbour: a shell, open outward, wider than the keel; between its halves the quays with their lamps. Ships lie at them (ring.js BERTHS). */
const harbour = (n) => {
  keel(n); const { fine } = n; shellRoof(n, [0, 3.2, 15], 25.5, 31, 12.5, 1); shellRoof(n, [0, -3.2, 15], 25.5, 31, 12.5, -1);
  // (Its throat: rows of lit galleries where the two halves meet the keel.)
  n.skin((u, v) => { const a = (u - 0.5) * 2.7; return [Math.sin(a) * 15, (v - 0.5) * 10.5, 14 + Math.cos(a) * 9.5]; }, 18, 3, SHADE, IS.panes, { from: () => [0, 0, 10], skin: (u, v) => [u * 40, 200 + v * 10.5] }); for (const y of [-5.2, 0, 5.2]) n.edge((v) => { const a = (v - 0.5) * 2.7; return [Math.sin(a) * 15.2, y, 14 + Math.cos(a) * 9.8]; }, y ? 0.35 : 0.55, 18, GOLD, IS.metal, 5);
  for (const x of [-13.5, 0, 13.5]) {
    const z0 = x ? 21 : 23, z1 = x ? 45 : 54, w = 1.5; n.skin((u, v) => { const a = u * TURN, k = w * (1 - 0.35 * v); return [x + Math.cos(a) * k, Math.sin(a) * k * 0.55, mix(z0, z1, v)]; }, 10, 4, PEARL, IS.shell, { from: (v) => [x, 0, mix(z0, z1, v)] }); for (const s of [-1, 1]) { n.lit((v) => [x + s * w * 0.80, 0.62, mix(z0, z1 - 1, v)], 0.35, 5, AMBER, [1, 0, 0]); n.lit((v) => [x + s * w * 0.80, -0.62, mix(z0, z1 - 1, v)], 0.35, 5, AMBER, [1, 0, 0]); }
    n.edge((v) => [x + Math.cos(v * TURN) * 1.9, Math.sin(v * TURN) * 1.9, z1], 0.34, 14, GOLD, IS.metal, 5); n.sheet((u, v) => { const a = u * TURN, k = mix(1.45, 1.05, v); return [x + Math.cos(a) * k, Math.sin(a) * k, z1 + 0.05]; }, 14, 1, GLOW, IS.light); n.sheet((u, v) => { const a = u * TURN; return [x + Math.cos(a) * 1.05 * v, Math.sin(a) * 1.05 * v, z1 - 0.2 + 0.5 * (1 - v)]; }, 10, 1, DEEP, IS.glass); if (fine > 0.2) for (const z of [0.33, 0.66]) n.edge((v) => [x + Math.cos(v * TURN) * 1.65, Math.sin(v * TURN) * 1.0, mix(z0, z1, z)], 0.22, 12, GOLD, IS.metal, 4);
  }
  // (On its two faces a low hall with a roof of glass, and round lamps.)
  for (const s of [1, -1]) { const over = (a, v) => { const w = 7.2 * Math.sqrt(Math.max(0.0001, 1 - Math.abs(2 * v - 1) ** 4)); return [(v - 0.5) * 34, s * (7.6 + Math.sin(a) * w * 0.62), -5.5 + Math.cos(a) * w]; }; n.skin((u, v) => over(u * Math.PI, v), 10, 12, SEA, IS.panes, { from: () => [0, 0, -5.5], skin: (u, v) => [v * 34, 100 + u * 18] }); for (let k = 0; k <= (fine > 0.2 ? 6 : 0); k += 1) n.edge((u) => { const p = over(u * Math.PI, 0.02 + (k / 6) * 0.96); return [p[0], p[1] + s * 0.1, p[2]]; }, 0.28, 10, k % 3 ? PEARL : GOLD, k % 3 ? IS.shell : IS.metal, 4); n.edge((v) => { const p = over(Math.PI / 2, v); return [p[0], p[1] + s * 0.15, p[2]]; }, 0.3, 12, GOLD, IS.metal, 4); }
};

/** A house of light: on each face a drum on which a cannon of light sleeps, folded like a bud (`petal`, `lens`: pieces of their own, for they move). */
const light = (n) => {
  keel(n); const { fine } = n;
  for (const s of [1, -1]) {
    const f = (y) => s * y, ring = (rows, hue, kind, sides = 30, skin = null) => n.skin((u, v) => { const t = v * (rows.length - 1), i = Math.min(rows.length - 2, Math.floor(t)), k = t - i, y = mix(rows[i][0], rows[i + 1][0], k), r = mix(rows[i][1], rows[i + 1][1], k); return [Math.cos(u * TURN) * r, f(y), Math.sin(u * TURN) * r]; }, sides, (rows.length - 1) / Math.min(1, Math.max(fine, 0.34)), hue, kind, { from: (v) => [0, f(rows[0][0] - 2 + v), 0], ...(skin ? { skin } : {}) });
    ring([[6.6, 18.6], [9.2, 17.2], [9.8, 16.2]], PEARL, IS.plates, 34, (u, v) => [u * 110, 400 + v * 4]); ring([[9.8, 16.2], [10.0, 13.5]], "#ffffff", IS.ground, 30, (u, v) => [u * 90, 90 + v * 3]); ring([[9.6, 13.6], [12.6, 13.0]], SHADE, IS.panes, 30, (u, v) => [u * 82, 20 + v * 3]); ring([[12.6, 13.4], [13.6, 12.2], [13.9, 10.2], [13.5, 0.1]], PEARL, IS.shell, 30);
    for (const [y, r, w] of [[9.8, 16.3, 0.5], [12.6, 13.5, 0.55], [13.8, 10.6, 0.4]]) n.edge((v) => [Math.cos(v * TURN) * r, f(y), Math.sin(v * TURN) * r], w, 34, GOLD, IS.metal, 5); n.lit((v) => [Math.cos(v * TURN) * 11.6, f(13.95), Math.sin(v * TURN) * 11.6], 0.6, 30, GLOW, [1, 0, 0]);
    // (Seven stays from the drum down to the keel's edge.)
    if (fine > 0.2) for (let k = 0; k < 14; k += 1) { const a = ((k + 0.5) / 14) * TURN; n.edge((v) => [Math.cos(a) * mix(13.6, 19.6, v), f(mix(12.4, 6.2, v ** 0.8)), Math.sin(a) * mix(13.6, 19.6, v)], (v) => 0.7 - 0.25 * v, 4, k % 2 ? GOLD : PEARL, k % 2 ? IS.metal : IS.shell, 5); }
    for (const x of [-22.8, 22.8]) for (const [z, r, h] of [[-8, 1.0, 6], [-3.2, 1.4, 10], [1.2, 1.7, 13], [5.6, 1.2, 8], [9.2, 0.8, 5]]) tower(n, [x + (z > 0 ? 0.6 : -0.5), f(7.6), z], r, h, s, { way: x + z, turn: 0.8, ribs: 3 });
  }
};
/** A petal of a bud of seven, shut: its foot at 0, its tip on the y axis at 19. It is turned open about its foot (ring.js). */
export const petal = (fine) => {
  const n = createClay(fine), at = (u, v, k = 1) => { const a = (u - 0.5) * (TURN / 7) * 1.16 * (1 - 0.10 * v), r = (9.4 * (1 - v) ** 0.62 * (0.80 + 0.62 * Math.sin(Math.min(1, v * 1.15 + 0.12) * Math.PI) ** 0.8) + 0.12) * (k + 0.045 * Math.cos((u - 0.5) * Math.PI)); return [Math.sin(a) * r, 19 * v, Math.cos(a) * r]; };
  n.skin((u, v) => at(u, v, 1), 10, 14, (u) => dyed(PEARL, 0.78 + 0.22 * Math.abs(Math.sin(u * Math.PI * 4))), IS.shell, { from: () => [0, 8, 0] }); n.skin((u, v) => at(u, v, 0.955), 8, 12, (u, v) => dyed(CREAM, 0.5 + 0.4 * v), IS.haze, { from: () => [0, 8, 99], skin: (u, v) => [u * 4, v] });
  for (const u of [0.03, 0.97]) n.edge((v) => at(u, 0.01 + v * 0.98, 1.0), 0.2, 14, GOLD, IS.metal, 5); n.edge((v) => at(0.5, v * 0.96, 1.03), (v) => 0.34 - 0.2 * v, 12, GOLD, IS.metal, 5); if (fine > 0.2) n.lit((v) => at(0.5, 0.18 + 0.5 * v, 1.075), 0.24, 8, GLOW, [1, 0, 0]); return n.done();
};
/** What the bud hides: a tall crystal in three hoops of gold, each a lens, and mirrors round its foot. The light goes out at y 21. */
export const lens = (fine) => {
  const n = createClay(fine), cut_ = (rows, sides, hue, kind) => n.skin((u, v) => { const t = v * (rows.length - 1), i = Math.min(rows.length - 2, Math.floor(t)), k = t - i, r = mix(rows[i][1], rows[i + 1][1], k), a = u * TURN; return [Math.cos(a) * r, mix(rows[i][0], rows[i + 1][0], k), Math.sin(a) * r]; }, sides, rows.length - 1, hue, kind, { from: (v) => [0, mix(rows[0][0], rows.at(-1)[0], v), 0], rough: true });
  // (Its stem: it goes up out of the drum with it.)
  cut_([[-11, 3.4], [-1.2, 3.0], [-0.6, 5.2], [0.2, 8.6]], less(18, fine, 7), PEARL, IS.shell); for (const y of [-7.5, -4, -1.2]) n.edge((v) => [Math.cos(v * TURN) * 3.4, y, Math.sin(v * TURN) * 3.4], 0.4, 16, GOLD, IS.metal, 5);
  // (The crystal: six flat sides, each with its own shine.)
  for (let k = 0; k < 6; k += 1) { const a = (k / 6) * TURN, b = ((k + 1) / 6) * TURN, side = (y0, r0, y1, r1) => n.skin((u, v) => { const r = mix(r0, r1, v), y = mix(y0, y1, v), p = mix(Math.cos(a), Math.cos(b), u), q = mix(Math.sin(a), Math.sin(b), u); return [p * r, y, q * r]; }, 1, 1, "#7ff2ea", IS.crystal, { from: () => [0, 7, 0], rough: true, skin: () => [k, y0] }); side(0, 0.9, 3.4, 2.5); side(3.4, 2.5, 12, 1.9); side(12, 1.9, 17, 0.05); }
  for (const [y, r, w] of [[6, 6.6, 0.55], [12.5, 5.0, 0.48], [18.4, 3.5, 0.42]]) { n.edge((v) => [Math.cos(v * TURN) * r, y, Math.sin(v * TURN) * r], w, 30, GOLD, IS.metal, 7); n.lit((v) => [Math.cos(v * TURN) * (r - w * 1.05), y, Math.sin(v * TURN) * (r - w * 1.05)], 0.35, 26, GLOW); n.skin((u, v) => { const a = u * TURN, q = (r - w) * (1 - v * 0.999); return [Math.cos(a) * q, y + 0.5 * v * v, Math.sin(a) * q]; }, 22, 3, "#aef6f0", IS.vault, { from: () => [0, y - 9, 0] }); }
  for (let k = 0; k < 3; k += 1) { const a = (k / 3) * TURN; n.edge((v) => { const y = v * 18.4, r = 8.4 - 3.4 * v ** 0.8 - 1.4 * v * v; return [Math.cos(a) * r, y, Math.sin(a) * r]; }, (v) => 0.62 - 0.32 * v, 9, PEARL, IS.shell, 6); }
  cut_([[-0.2, 9.0], [1.0, 8.6], [1.6, 7.2], [1.2, 0.05]], less(26, fine, 9), PEARL, IS.shell); for (let k = 0; k < less(7, fine, 3); k += 1) { const a = (k / 7) * TURN; n.skin((u, v) => { const q = (u - 0.5) * 2.6 * (1 - 0.5 * v), r = 6.2 - 2.0 * v, y = 1.5 + 3.4 * v; return [Math.cos(a) * r - Math.sin(a) * q, y, Math.sin(a) * r + Math.cos(a) * q]; }, 1, 2, "#dfe9ea", IS.metal, { from: () => [Math.cos(a) * 30, 0, Math.sin(a) * 30] }); } return n.done();
};

/** A crown: over the keel a dome of pearl in two rows of petals, and out of it a spire with a hoop of light round its head; the same below. Where a row of the ring is ruled from. */
const crown = (n) => {
  keel(n); const { fine } = n;
  for (const s of [1, -1]) {
    const f = (y) => s * y, leaf = (many, r0, high, lean, w, k0) => { for (let k = 0; k < many; k += 1) { const a = ((k + k0) / many) * TURN, at = (u, v, o = 0) => { const half = w * Math.sin(Math.PI * (0.18 + 0.82 * v)) ** 0.75 * (u - 0.5) * 2, r = r0 + lean * Math.sin(v * 1.9) - o + 0.10 * half * half / w, y = 7.4 + high * v; return [Math.cos(a) * r * 1.12 - Math.sin(a) * half, f(y), (Math.sin(a) * r + Math.cos(a) * half) * 0.94]; }; n.skin((u, v) => at(u, v), 6, 9, (u, v) => dyed(PEARL, 0.62 + 0.38 * v), IS.plates, { from: () => [0, f(9), 0], skin: (u, v) => [u * 10 + k * 13, 600 + v * high] }); n.skin((u, v) => at(u, v, 0.5), 5, 8, (u, v) => dyed(CREAM, 0.35 + 0.5 * v), IS.haze, { from: () => [Math.cos(a) * 99, f(9), Math.sin(a) * 99], skin: (u, v) => [u * 3, v] }); for (const u of [0.01, 0.99]) n.edge((v) => at(u, v, 0.2), 0.27, 10, GOLD, IS.metal, 4); } };
    n.skin((u, v) => [Math.cos(u * TURN) * mix(26, 24.4, v), f(6.2 + 2.6 * v), Math.sin(u * TURN) * mix(20.5, 19, v)], 40, 1, SHADE, IS.panes, { from: () => [0, f(7), 0], skin: (u, v) => [u * 140, v * 2.6] }); n.skin((u, v) => [Math.cos(u * TURN) * 24.4 * (1 - v * 0.7), f(8.8), Math.sin(u * TURN) * 19 * (1 - v * 0.7)], 34, 2, "#ffffff", IS.ground, { from: () => [0, 0, 0], skin: (u, v) => [u * 120, 40 + v * 13] }); n.edge((v) => [Math.cos(v * TURN) * 24.5, f(8.8), Math.sin(v * TURN) * 19.1], 0.5, 40, GOLD, IS.metal, 5);
    leaf(12, 14.4, 10, 4.2, 4.6, 0); leaf(8, 10.6, 17, 2.4, 4.8, 0.5);
    n.skin((u, v) => { const e = v * 1.56; return [Math.cos(u * TURN) * 11 * Math.cos(e), f(9 + 13.5 * Math.sin(e)), Math.sin(u * TURN) * 10.4 * Math.cos(e)]; }, 26, 9, SEA, IS.panes, { from: () => [0, f(9), 0], skin: (u, v) => [u * 60, 100 + v * 17] });
    tower(n, [0, f(19), 0], 3.4, 40, s, { turn: 1.6, ribs: 5, flat: 0.9 }); n.edge((v) => [Math.cos(v * TURN) * 8.6, f(50 + 1.6 * Math.cos(v * TURN * 2)), Math.sin(v * TURN) * 8.6], 0.75, 34, GOLD, IS.metal, 7); n.lit((v) => [Math.cos(v * TURN) * 7.7, f(50 + 1.6 * Math.cos(v * TURN * 2)), Math.sin(v * TURN) * 7.7], 0.7, 30, GLOW); for (let k = 0; k < 4; k += 1) { const a = (k / 4) * TURN; n.edge((v) => [Math.cos(a) * mix(1.6, 8.4, v), f(51.4 * v + (1 - v) * 43), Math.sin(a) * mix(1.6, 8.4, v)], 0.3, 3, PEARL, IS.shell, 5); }
  }
};

/** A hoop that stands upright, its axis along x, `r` to its middle: a white wing bent into a ring, `w` broad and `t` thick, gold on its edges and on its back, light on its inner side. The sign of this people, from their city's great ring to a pearl's hoop. */
export const hoop = (n, r, w, t, { x = 0, y = 0, z = 0, crest = true, cells = 40 } = {}) => {
  const { fine } = n, P = (a, q, o) => [x + o, y + Math.sin(a) * q, z + Math.cos(a) * q], out = (c) => t * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, 0.06 + c * 0.88)) ** 0.7), from = (k) => (v) => { void v; return P(0, r + (k ? -t * 9 : 0), 0); };
  void from; const ring = (a, c, outer) => P(a, outer ? r + out(c) : r - t * 0.55 - 0.18 * t * Math.sin(Math.PI * c), (c - 0.5) * w), many = less(cells * 2, fine, 28);
  n.sheet((u, v) => ring(u * TURN, v, true), many, less(8, fine, 3), (u, v) => dyed(PEARL, 0.84 + 0.16 * Math.sin(v * Math.PI)), IS.plates, { flip: true, skin: (u, v) => [u * TURN * r, 700 + v * w] }); n.sheet((u, v) => ring(u * TURN, v, false), many, less(6, fine, 3), dyed(CREAM, 0.8), IS.haze, { skin: (u, v) => [u * cells, v] });
  for (const c of [0, 1]) { n.sheet((u, v) => { const a = u * TURN, p = ring(a, c, true), q = ring(a, c, false); return p.map((k, i) => mix(k, q[i], v)); }, many, 1, SHADE, IS.panes, { flip: c > 0.5, skin: (u, v) => [u * TURN * r, v * t * 0.8] }); n.edge((v) => ring(v * TURN, c, true), t * 0.10, cells * 2, GOLD, IS.metal, 6); n.edge((v) => ring(v * TURN, c, false), t * 0.085, cells * 2, GOLD, IS.metal, 5); }
  // (The light inside: one broad band and two fine ones.)
  for (const [c, wide] of [[0.5, 0.30], [0.22, 0.06], [0.78, 0.06]]) n.sheet((u, v) => { const p = ring(u * TURN, c + (v - 0.5) * wide, false), k = 1 - (0.06 * t) / r; return [p[0], y + (p[1] - y) * k, z + (p[2] - z) * k]; }, many, 1, GLOW, IS.light);
  if (fine > 0.2) for (let k = 0; k < cells; k += 1) { const a = (k / cells) * TURN; n.edge((v) => P(a, r + out(v) + 0.02 * t, (v - 0.5) * w), t * (k % 5 ? 0.05 : 0.11), 6, k % 5 ? PEARL : GOLD, k % 5 ? IS.shell : IS.metal, 4); }
  if (crest) for (const s of [1, -1]) { const top = r + t; n.edge((v) => [x, y + s * (top - t * 0.3 + v * t * 3.4), z], (v) => t * 0.30 * (1 - v) ** 0.8 + 0.03 * t, 5, GOLD, IS.metal, 7); for (const q of [-1, 1]) n.edge((v) => { const a = (s > 0 ? Math.PI / 2 : -Math.PI / 2) + q * mix(0.30, 0.015, v); return P(a, top + t * (0.15 + 1.5 * v * v), 0); }, (v) => t * (0.20 - 0.12 * v), 8, PEARL, IS.shell, 6); }
};
/** The gate itself: the hoop the keel goes through, GATE to its middle. It stands on two pairs of wings of shell that grow out of the keel, one to the planet and one away from it, and is open between: ships lie along its inner side, and what comes through it comes out of the light. */
export const GATE = 60;
const gate = (n) => {
  const { fine } = n; hoop(n, GATE, 17, 6.4, { cells: 60 });
  for (const side of [1, -1]) for (const s of [1, -1]) {
    // (A wing: broad where it leaves the keel, along the way of the ring; it turns as it goes and lies on the hoop's back edge at the end.)
    const on = (v) => { const a = (side > 0 ? 0 : Math.PI) + side * s * 0.62 * v ** 1.5, r = mix(17, GATE - 3.5, v ** 0.9); return [0, Math.sin(a) * r + s * 5.2 * (1 - v), Math.cos(a) * r]; }, wide = (v) => mix(20, 6.6, Math.sin(v * 1.57) ** 0.8), at = (u, v, o = 0) => { const p = on(v), q = (u - 0.5) * 2; return [q * wide(v), p[1] + s * (o + 1.7 * (1 - q * q) * (1 - 0.5 * v)), p[2]]; };
    n.skin((u, v) => at(u, v), 12, 14, (u, v) => dyed(PEARL, 0.86 + 0.14 * Math.abs(Math.sin(u * 5 * Math.PI)) - 0.1 * v), IS.shell, { from: (v) => at(0.5, v, -9) }); n.skin((u, v) => at(u, v, -1.5 + 1.0 * v), 10, 14, dyed(CREAM, 0.8), IS.haze, { from: (v) => at(0.5, v, 9), skin: (u, v) => [u * 5, 1 - v] });
    for (const u of [0, 1]) n.edge((v) => at(u, v, -0.6), (v) => 0.62 - 0.2 * v, 16, GOLD, IS.metal, 6); if (fine > 0.2) for (const u of [0.2, 0.4, 0.6, 0.8]) n.edge((v) => at(u, v, 0.12), 0.24, 14, GOLD, IS.metal, 4); n.lit((v) => at(0.5, 0.05 + v * 0.93, 0.35), 0.7, 14, GLOW, [1, 0, 0]);
  }
  // (Moorings along the inner side: balconies of light, a ship at each.)
  for (let k = 0; k < 12; k += 1) { const a = (k / 12) * TURN; if (Math.abs(Math.cos(a)) > 0.8) continue; for (const o of [-1, 1]) n.edge((v) => { const b = a + (v - 0.5) * 0.44; return [o * 4.4, Math.sin(b) * (GATE - 5.4), Math.cos(b) * (GATE - 5.4)]; }, (v) => 0.25 + 0.75 * Math.sin(v * Math.PI) ** 0.5, 8, PEARL, IS.shell, 6); n.sheet((u, v) => { const b = a + (u - 0.5) * 0.40; return [(v - 0.5) * 8.2, Math.sin(b) * (GATE - 5.9), Math.cos(b) * (GATE - 5.9)]; }, less(8, fine, 3), 1, AMBER, IS.light); }
};
/** The keel where a gate stands round it: broad collars, and rows of light that run to it. */
const collar = (n) => { keel(n); for (const x of [-15, -10.5, 10.5, 15]) { n.skin((u, v) => cut(u * TURN, 0, 1.10 + 0.03 * Math.sin(v * Math.PI)).map((c, k) => (k ? c : x + (v - 0.5) * 2.6)), 40, 3, PEARL, IS.shell, { from: () => [x, 0, 0] }); for (const s of [-1, 1]) n.edge((v) => cut(v * TURN, 0, 1.105).map((c, k) => (k ? c : x + s * 1.3)), 0.3, 40, GOLD, IS.metal, 4); } for (const s of [1, -1]) for (let k = 0; k < 9; k += 1) n.sheet((u, v) => { const a = u * TURN; return [(k - 4) * 2.3, s * 8.75, Math.sin(a) * 1.0 * v + 0].map((c, i) => (i === 0 ? c + Math.cos(a) * 0.8 * v : c)); }, 8, 1, k === 4 ? AMBER : GLOW, IS.light); };

/** What is made of each: { build(n), bent, nets: [fine, up to how many mil away] }. */
const BENT = { garden, city, harbour, light, crown, collar, gate };
export const PIECES_OF = Object.freeze(Object.keys(BENT));
export const pieceOf = (kind, fine) => { const n = createClay(fine, { bent: true }); BENT[kind](n); return shadeIn(n.done()); };
export { WHITE };
