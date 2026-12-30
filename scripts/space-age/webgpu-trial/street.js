/*! Open Historia — a street at night, for trying two ways of drawing it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. Only shapes and lamps, in metres, with nothing in it that belongs to one renderer: both draw exactly this. He looks along -z, down a canal.
// Every point carries `wall` (metres along, metres up, a number of its own from 0 to 1, what it is: look.js) and `dye` (a colour and one number more).
import { BufferAttribute, BufferGeometry } from "three";

export const WATER = 0, FLOOR = 1.4;
export const GLASS = { offices: 0, grid: 1, shop: 2, train: 3, shell: 4 };
/** Always the same numbers, one after another. */
export const rolls = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

export class Net {
  constructor() { this.p = []; this.n = []; this.w = []; this.d = []; this.u = []; this.i = []; }
  v(p, n, w, d, u = null) { this.p.push(...p); this.n.push(...n); this.w.push(w[0], w[1], Math.round(w[2] * 200) / 200, w[3]); this.d.push(...d); if (u) this.u.push(...u); return this.p.length / 3 - 1; }
  quad(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
  get empty() { return !this.i.length; }
  geometry() { const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute("normal", new BufferAttribute(new Float32Array(this.n), 3)); g.setAttribute("wall", new BufferAttribute(new Float32Array(this.w), 4)); g.setAttribute("dye", new BufferAttribute(new Float32Array(this.d), 4)); if (this.u.length) g.setAttribute("uv", new BufferAttribute(new Float32Array(this.u), 2)); g.setIndex(new BufferAttribute(new Uint32Array(this.i), 1)); g.computeBoundingSphere(); return g; }
}

// Outlines seen from above, turned so that the outside is on the right hand of whoever walks along them.
const outward = (plan) => { let area = 0; for (let n = 0; n < plan.length; n += 1) { const [a, b] = plan[n], [c, d] = plan[(n + 1) % plan.length]; area += a * d - c * b; } return area < 0 ? [...plan].reverse() : plan; };
export const rounded = (w, d, r, steps = 6) => { const out = [], a = w / 2 - r, b = d / 2 - r; for (const [x, z, from] of [[a, b, 0], [-a, b, 1], [-a, -b, 2], [a, -b, 3]]) for (let n = 0; n <= steps; n += 1) { const t = (from + n / steps) * Math.PI / 2; out.push([x + Math.cos(t) * r, z + Math.sin(t) * r]); } return outward(out); };
export const round = (a, b = a, steps = 56) => outward(Array.from({ length: steps }, (_, n) => { const t = (n / steps) * Math.PI * 2; return [Math.cos(t) * a, Math.sin(t) * b]; }));
export const put = (plan, x, z, turn = 0) => { const c = Math.cos(turn), s = Math.sin(turn); return plan.map(([a, b]) => [x + a * c - b * s, z + a * s + b * c]); };
const edges = (plan) => plan.map((p, n) => { const q = plan[(n + 1) % plan.length], x = q[0] - p[0], z = q[1] - p[1], long = Math.hypot(x, z) || 1e-6; return { n: [z / long, -x / long], long }; });
/** An outline moved outwards by so much. */
export const wider = (plan, by) => { const e = edges(plan); return plan.map((p, n) => { const a = e[(n + e.length - 1) % e.length].n, b = e[n].n, x = a[0] + b[0], z = a[1] + b[1], k = Math.max(0.5, Math.hypot(x, z)), f = by * 2 / (k * k); return [p[0] + x * f / 1, p[1] + z * f / 1]; }); };

/** Walls round an outline, from one height to the next. `at`: [[height, how much of its width]]. */
export const walls = (net, plan, at, own, kind, dye, from = 0) => {
  const e = edges(plan), N = plan.length, cx = plan.reduce((s, p) => s + p[0], 0) / N, cz = plan.reduce((s, p) => s + p[1], 0) / N; let along = 0;
  for (let n = 0; n < N; n += 1) {
    const q = plan[(n + 1) % N], before = e[(n + N - 1) % N].n, here = e[n].n, after = e[(n + 1) % N].n, soft = (a, b) => { if (a[0] * b[0] + a[1] * b[1] < 0.8) return b; const x = a[0] + b[0], z = a[1] + b[1], k = Math.hypot(x, z); return [x / k, z / k]; };
    const na = soft(before, here), nb = soft(after, here); let last = null;
    for (const [y, k] of at) { const a = net.v([cx + (plan[n][0] - cx) * k, y, cz + (plan[n][1] - cz) * k], [na[0], 0, na[1]], [along, y - from, own, kind], dye), b = net.v([cx + (q[0] - cx) * k, y, cz + (q[1] - cz) * k], [nb[0], 0, nb[1]], [along + e[n].long, y - from, own, kind], dye); if (last) net.quad(last[1], last[0], a, b); last = [a, b]; }
    along += e[n].long;
  }
};
export const lid = (net, plan, y, up, own, dye, k = 1) => { const N = plan.length, cx = plan.reduce((s, p) => s + p[0], 0) / N, cz = plan.reduce((s, p) => s + p[1], 0) / N, n = [0, up, 0], m = net.v([cx, y, cz], n, [cx, cz, own, 0], dye), ring = plan.map(([x, z]) => { const a = cx + (x - cx) * k, b = cz + (z - cz) * k; return net.v([a, y, b], n, [a, b, own, 0], dye); }); for (let q = 0; q < N; q += 1) { const a = ring[q], b = ring[(q + 1) % N]; if (up > 0) net.i.push(m, b, a); else net.i.push(m, a, b); } };
/** A slab that stands out round an outline. */
export const ledge = (net, plan, y, out, high, own, dye) => { const o = wider(plan, out), N = plan.length; walls(net, o, [[y, 1], [y + high, 1]], own, 0, dye, y); for (const [h, up] of [[y + high, 1], [y, -1]]) for (let n = 0; n < N; n += 1) { const m = (n + 1) % N, ids = [plan[n], plan[m], o[m], o[n]].map(([x, z]) => net.v([x, h, z], [0, up, 0], [x, z, own, 0], dye)); if (up > 0) net.quad(...ids); else net.quad(ids[3], ids[2], ids[1], ids[0]); } };
export const box = (net, x, y, z, w, h, d, dye, own = 0.5, kind = 0, turn = 0) => { const plan = put(outward([[w / 2, d / 2], [-w / 2, d / 2], [-w / 2, -d / 2], [w / 2, -d / 2]]), x, z, turn); walls(net, plan, [[y, 1], [y + h, 1]], own, kind, dye, y); lid(net, plan, y + h, 1, own, dye); lid(net, plan, y, -1, own, dye); };
/** A pipe along points; `flat`: how much less thick it is one way, `across`: which way that is. */
export const pipe = (net, points, r, dye, { sides = 6, flat = 1, across = [1, 0, 0], own = 0.5 } = {}) => {
  const less = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], unit = (a) => { const k = Math.hypot(...a) || 1; return a.map((v) => v / k); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; let last = null, along = 0;
  points.forEach((p, n) => { const t = unit(less(points[Math.min(n + 1, points.length - 1)], points[Math.max(0, n - 1)])), s = unit(cross(t, Math.abs(t[0] * across[0] + t[1] * across[1] + t[2] * across[2]) > 0.95 ? [0, 1, 0.01] : across)), o = unit(cross(s, t)), R = typeof r === "function" ? r(n / (points.length - 1)) : r, ring = []; if (n) along += Math.hypot(...less(p, points[n - 1])); for (let k = 0; k < sides; k += 1) { const a = (k / sides) * Math.PI * 2, x = Math.cos(a), y = Math.sin(a) * flat, m = unit([0, 1, 2].map((q) => o[q] * x + s[q] * Math.sin(a) / Math.max(flat, 0.2))); ring.push(net.v([0, 1, 2].map((q) => p[q] + (o[q] * x + s[q] * y) * R), m, [along, k / sides, own, 0], dye)); } if (last) for (let k = 0; k < sides; k += 1) net.quad(last[k], last[(k + 1) % sides], ring[(k + 1) % sides], ring[k]); last = ring; });
};

const WHITE = [0.62, 0.68, 0.68, 0.35], GOLD = [0.72, 0.46, 0.20, 1], DARK = [0.035, 0.045, 0.05, 0.4], STONE = [0.17, 0.185, 0.19, 0], TILE = [0.09, 0.10, 0.105, 0], BARK = [0.075, 0.055, 0.04, 0];
const TURQ = [0.05, 0.85, 0.92], PALE = [0.45, 0.98, 1.0], WARM = [1.0, 0.62, 0.26], glow = (c, k) => [...c, k];
const line = (net, plan, y, r, dye, out = 0.05) => { const o = wider(plan, out); pipe(net, [...o, o[0], o[1]].map(([x, z]) => [x, y, z]), r, dye, { sides: 4, across: [0, 1, 0] }); };

export const createStreet = () => {
  const roll = rolls(77), parts = [], lamps = []; const part = (name, moves = false) => { const it = { name, moves, glass: new Net(), solid: new Net(), glow: new Net(), leaf: new Net(), under: new Net() }; parts.push(it); return it; };
  const lamp = (x, y, z, c, k, reach) => lamps.push({ at: [x, y, z], c, k, reach });

  // The canal's edges, the rails beside it, paths, beds. In pieces of 40 metres, as the game would have it, so that what is out of sight costs nothing.
  for (let z1 = 40; z1 > -640; z1 -= 40) {
    const it = part(`ground ${z1}`), z = z1 - 20, d = 40, s = it.solid, g = it.glow; const slab = (x0, x1, y, dye) => box(s, (x0 + x1) / 2, y - 0.5, z, x1 - x0, 0.5, d, dye);
    slab(-12, -8, FLOOR, TILE); slab(8, 14, FLOOR, TILE); slab(-60, -12, FLOOR, STONE); slab(14, 60, FLOOR + 0.55, STONE); box(it.under, -8.1, -1.5, z, 0.2, 2.4, d, STONE); box(it.under, 8.1, -1.5, z, 0.2, 2.4, d, STONE); box(s, -8.25, FLOOR, z, 0.5, 0.16, d, WHITE); box(s, 8.25, FLOOR, z, 0.5, 0.16, d, WHITE);
    for (const x of [-10.9, -9.5]) { box(s, x, FLOOR, z, 0.09, 0.15, d, [0.30, 0.32, 0.33, 1]); } for (const x of [10.0, 11.45]) box(s, x, FLOOR, z, 0.09, 0.15, d, [0.30, 0.32, 0.33, 1]); for (let q = z1; q > z1 - 40; q -= 1.25) { box(s, -10.2, FLOOR, q, 2.3, 0.05, 0.28, DARK); box(s, 10.7, FLOOR, q, 2.3, 0.05, 0.28, DARK); }
    // the low wall with the line of light, the bed behind it, the path, the second bed
    box(s, -12.3, FLOOR, z, 0.35, 0.62, d, WHITE); box(g, -12.09, FLOOR + 0.44, z, 0.06, 0.07, d, glow([1, 0.80, 0.36], 5)); box(s, -16, FLOOR, z, 7.0, 0.42, d, [0.05, 0.045, 0.035, 0]); box(s, -19.6, FLOOR, z, 0.3, 0.55, d, WHITE); box(g, -19.80, FLOOR + 0.10, z, 0.05, 0.05, d, glow(TURQ, 2.2)); box(s, -29.5, FLOOR, z, 4.6, 0.40, d, [0.05, 0.045, 0.035, 0]); box(s, -27.1, FLOOR, z, 0.25, 0.5, d, WHITE); box(g, -26.93, FLOOR + 0.1, z, 0.05, 0.05, d, glow(WARM, 1.6));
    box(g, 14.02, FLOOR + 0.42, z, 0.05, 0.06, d, glow(TURQ, 3));
    for (let q = z1 - 7; q > z1 - 40; q -= 14) { box(g, -5.6, 0.02, q, 0.09, 0.05, 2.6, glow([1, 0.72, 0.38], 5)); box(g, 6.0, 0.02, q - 5, 0.09, 0.05, 2.6, glow([1, 0.72, 0.38], 5)); }
    // posts and rails of the path
    for (let q = z1 - 5; q > z1 - 40; q -= 10) { box(s, -20.6, FLOOR, q, 0.16, 1.0, 0.16, WHITE); box(g, -20.6, FLOOR + 1.0, q, 0.17, 0.12, 0.17, glow(PALE, 4)); if (z1 > -340) lamp(-20.7, FLOOR + 1.1, q, TURQ, 5, 9); }
    for (let q = z1 - 2.5; q > z1 - 40; q -= 5) box(s, 14.3, FLOOR + 0.55, q, 0.07, 1.05, 0.07, WHITE); pipe(s, [[14.3, FLOOR + 1.62, z1], [14.3, FLOOR + 1.62, z1 - 40]], 0.05, WHITE); pipe(s, [[14.3, FLOOR + 1.1, z1], [14.3, FLOOR + 1.1, z1 - 40]], 0.03, WHITE);
  }

  // Trees: a trunk that forks, and small cards of leaves at the ends of the twigs.
  const tree = (it, x, y, z, high, seed) => {
    const r = rolls(seed), tips = []; const grow = (p, way, long, thick, deep) => { const pts = [p], w = [...way]; let q = p; for (let n = 0; n < 3; n += 1) { w[0] += (r() - 0.5) * 0.35; w[2] += (r() - 0.5) * 0.35; w[1] += 0.06; const k = Math.hypot(...w); q = [q[0] + w[0] / k * long / 3, q[1] + w[1] / k * long / 3, q[2] + w[2] / k * long / 3]; pts.push(q); if (deep < 3) tips.push([q, thick]); } pipe(it.solid, pts, (t) => thick * (1 - 0.35 * t), BARK, { sides: deep > 2 ? 7 : 4 }); if (deep > 0) { const many = deep === 4 ? 4 : 3, turn = r() * 6.28; for (let n = 0; n < many; n += 1) { const a = turn + (n / many) * 6.283 + (r() - 0.5) * 0.7, out = 0.75 + 0.45 * r(); grow(q, [Math.cos(a) * out, 0.62 + 0.3 * r(), Math.sin(a) * out], long * (0.62 + 0.14 * r()), thick * 0.60, deep - 1); } } };
    grow([x, y, z], [0, 1, 0], high * 0.36, high * 0.022, 4); const cx = x, cy = y + high * 0.62, cz = z;
    for (const [q] of tips) for (let k = 0; k < 3; k += 1) { const c = [q[0] + (r() - 0.5) * 1.1, q[1] + (r() - 0.3) * 0.6, q[2] + (r() - 0.5) * 0.9]; card(it.leaf, c, 0.55 + 0.45 * r(), r, [c[0] - cx, (c[1] - cy) * 1.3 + 0.8, c[2] - cz], [0.10 + 0.05 * r(), 0.20 + 0.07 * r(), 0.075, r()]); }
  };
  const card = (net, c, s, r, out, dye) => { const a = r() * 6.283, b = (r() - 0.5) * 1.7, k = Math.hypot(...out) || 1, n = out.map((v) => v / k), t = [Math.cos(a), Math.sin(b) * 0.6, Math.sin(a)], u = [-Math.sin(a) * Math.sin(b), Math.cos(b), Math.cos(a) * Math.sin(b)], own = r(), ids = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => net.v([0, 1, 2].map((m) => c[m] + (t[m] * p + u[m] * q) * s * 0.5), n, [p, q, own, 0], dye, [(p + 1) / 2, (q + 1) / 2])); net.quad(...ids); };
  const bush = (it, x, y, z, a, b, h, seed, dye) => { const r = rolls(seed); for (let n = 0; n < 95 * a * b; n += 1) { const t = r() * 6.283, e = Math.acos(r()), s = [Math.cos(t) * Math.sin(e), Math.cos(e), Math.sin(t) * Math.sin(e)]; card(it.leaf, [x + s[0] * a, y + s[1] * h, z + s[2] * b], 0.34 + 0.26 * r(), r, s, [dye[0] * (0.7 + 0.6 * r()), dye[1] * (0.7 + 0.6 * r()), dye[2], r()]); } };
  for (let n = 0; n < 24; n += 1) {
    const z = -8 - n * 13.5, it = part(`green ${n}`); tree(it, -16.4 + (roll() - 0.5), FLOOR + 0.3, z, 6.2 + 1.6 * roll(), 100 + n % 5); if (n < 16) tree(it, -29.4 + (roll() - 0.5), FLOOR + 0.3, z - 6, 6.8 + 1.8 * roll(), 200 + n % 5); if (n < 14) { tree(it, 21.5, FLOOR + 0.9, z - 22, 6 + 1.4 * roll(), 300 + n % 5); box(it.solid, 21.5, FLOOR + 0.55, z - 22, 1.7, 0.55, 1.7, WHITE); }
    if (n < 18) { lamp(-15.2, FLOOR + 0.9, z + 1.2, n % 3 ? WARM : TURQ, 9, 9); box(it.glow, -15.2, FLOOR + 0.42, z + 1.2, 0.22, 0.10, 0.22, glow(n % 3 ? WARM : PALE, 3)); }
    for (let k = 0; k < (n < 12 ? 6 : 3); k += 1) bush(it, -13.6 - 4.6 * roll(), FLOOR + 0.35, z - 13.5 * roll(), 0.7 + 0.8 * roll(), 0.7 + 0.9 * roll(), 0.5 + 0.5 * roll(), 900 + n * 9 + k, k % 3 ? [0.09, 0.19, 0.06] : [0.12, 0.21, 0.13]); if (n < 14) for (let k = 0; k < 3; k += 1) bush(it, -28.2 - 2.6 * roll(), FLOOR + 0.35, z - 13.5 * roll(), 0.8 + 0.6 * roll(), 1 + roll(), 0.5 + 0.4 * roll(), 1700 + n * 9 + k, [0.08, 0.17, 0.06]);
  }

  // The long low houses on both sides: shops, terraces with lines of light under them.
  const low = (x, z, w, d, floors, own, side) => { const it = part(`low ${z}`), plan = put(rounded(w, d, 5), x, z); let y = FLOOR + (side > 0 ? 0.55 : 0); for (let f = 0; f < floors; f += 1) { const p = wider(plan, -f * 1.6), h = f ? 4.4 : 5.2; walls(it.glass, p, [[y, 1], [y + h, 1]], own + f * 0.11, GLASS.shop, [0.8, 0.9, 0.9, f ? 0.62 : 0.9], y); ledge(it.solid, p, y + h - 0.35, 1.5 - f * 0.2, 0.42, own, WHITE); line(it.glow, wider(p, 1.42 - f * 0.2), y + h - 0.38, 0.045, glow(f === 1 ? PALE : TURQ, f === 1 ? 3.2 : 2.2)); y += h; } lid(it.solid, wider(plan, -(floors - 1) * 1.6), y + 0.07, 1, own, WHITE);
    for (let q = z + d / 2 - 5; q > z - d / 2; q -= 8.5) { lamp(x - side * (w / 2 + 1.4), FLOOR + 4.2, q, WARM, 26, 13); } return y; };
  low(-46, -28, 22, 92, 2, 0.2, -1); low(-46, -128, 22, 86, 3, 0.45, -1); low(-46, -222, 22, 80, 2, 0.7, -1); low(40, -20, 30, 74, 3, 0.35, 1); low(42, -104, 30, 72, 3, 0.6, 1); low(42, -190, 30, 78, 2, 0.85, 1); low(-46, -330, 22, 100, 3, 0.3, -1); low(42, -320, 30, 120, 3, 0.15, 1);

  // Towers.
  const tower = ({ x, z, plan, h, kind = GLASS.offices, own = roll(), tint = [0.45, 0.72, 0.75], lit = 0.4, ledges = 1, edge = 0, crown = "flat", turn = 0, from = FLOOR, lines = 0 }) => {
    const it = part(`tower ${x} ${z}`), p = put(plan, x, z, turn), storey = 3.9, floors = Math.floor(h / storey), top = from + floors * storey; walls(it.glass, p, [[from, 1], [top, 1]], own, kind, [...tint, lit], from); lid(it.solid, p, top, 1, own, DARK);
    if (ledges) for (let f = 1; f <= floors; f += ledges) ledge(it.solid, p, from + f * storey - 0.22, 0.34, 0.24, own, WHITE.map((v, n) => (n < 3 ? v * 0.45 : v)));
    for (let f = 1; lines && f * lines < floors; f += 1) line(it.glow, p, from + f * lines * storey, 0.09, glow(TURQ, 1.9), 0.42);
    if (edge) { const N = p.length, e = edges(p), at = [];
      if (N < 30) { for (let n = 3; n < N; n += 7) at.push(n); } else for (let k = 0; k < 4; k += 1) at.push(Math.floor((k + 0.5) * N / 4)); for (const n of at) { const m = e[n].n, q = [p[n][0] + m[0] * 0.3, p[n][1] + m[1] * 0.3]; pipe(it.glow, [[q[0], from, q[1]], [q[0], top + (crown === "sweep" ? 8 : 2), q[1]]], 0.20, glow(edge > 1 ? PALE : TURQ, 3.4), { sides: 4 }); } line(it.glow, p, top + 0.4, 0.26, glow(PALE, 3.6), 0.3); }
    if (crown === "steps") for (let k = 1; k < 4; k += 1) { const q = wider(p, -k * 1.7), y = top + (k - 1) * 4; walls(it.glass, q, [[y, 1], [y + 4, 1]], own, GLASS.grid, [...tint, 0.8], y); lid(it.solid, q, y + 4, 1, own, DARK); line(it.glow, q, y + 4, 0.13, glow(TURQ, 3)); }
    if (crown === "sweep") { const [w, d] = [Math.max(...plan.map((q) => q[0])), Math.max(...plan.map((q) => q[1]))], c = Math.cos(turn), s = Math.sin(turn), pts = Array.from({ length: 17 }, (_, n) => { const t = n / 16, a = -w + 2 * w * t; return [a, 3 + 16 * t ** 2.6]; }); for (const side of [-d, d]) { pipe(it.glow, pts.map(([a, y]) => [x + a * c - side * s, top + y, z + a * s + side * c]), 0.24, glow(PALE, 3.8), { sides: 5 }); } for (let n = 0; n < 16; n += 1) { const [a, y] = pts[n], [b, y2] = pts[n + 1], P = (q, side, yy) => [x + q * c - side * s, top + yy, z + q * s + side * c]; for (const [side, up] of [[-d, -1], [d, 1]]) { const m = [-s * up, 0, c * up], ids = [P(a, side, 0), P(b, side, 0), P(b, side, y2), P(a, side, y)].map((v, k) => it.glass.v(v, m, [k === 0 || k === 3 ? a : b, v[1] - top, own, GLASS.grid], [...tint, 0.55])); if (up > 0) it.glass.quad(ids[0], ids[1], ids[2], ids[3]); else it.glass.quad(ids[1], ids[0], ids[3], ids[2]); } const r = [P(a, -d, y), P(b, -d, y2), P(b, d, y2), P(a, d, y)].map((v) => it.solid.v(v, [0, 1, 0], [v[0], v[2], own, 0], DARK)); it.solid.quad(r[3], r[2], r[1], r[0]); } }
    if (crown === "mast") { pipe(it.solid, [[x, top, z], [x, top + 26, z]], (t) => 0.7 * (1 - 0.8 * t), WHITE); pipe(it.glow, [[x + 0.8, top + 2, z], [x + 0.3, top + 25, z]], 0.12, glow(PALE, 4), { sides: 4 }); }
    return top;
  };
  // left
  tower({ x: -52, z: -40, plan: round(20, 24, 72), h: 172, own: 0.13, lit: 0.26, lines: 0, ledges: 1, tint: [0.35, 0.62, 0.66] });
  tower({ x: -43, z: -112, plan: rounded(23, 17, 4), h: 128, own: 0.31, lit: 0.30, edge: 2, crown: "flat", ledges: 2 });
  tower({ x: -33, z: -172, plan: rounded(20, 16, 2.4), h: 108, own: 0.47, lit: 0.62, kind: GLASS.grid, edge: 2, crown: "sweep", ledges: 0, tint: [0.30, 0.85, 0.90] });
  tower({ x: -92, z: -120, plan: round(13, 13, 44), h: 150, own: 0.55, lit: 0.35, crown: "mast", ledges: 2 });
  tower({ x: -31, z: -262, plan: round(13, 13, 48), h: 96, own: 0.66, lit: 0.72, ledges: 1, edge: 1, lines: 6 });
  tower({ x: -27, z: -345, plan: rounded(12, 12, 2), h: 60, own: 0.72, lit: 0.8, kind: GLASS.grid, ledges: 0, edge: 2 });
  // right
  tower({ x: 62, z: -24, plan: rounded(44, 46, 14, 12), h: 196, own: 0.83, lit: 0.38, kind: GLASS.grid, ledges: 2, tint: [0.22, 0.78, 0.84], from: FLOOR + 14 });
  tower({ x: 58, z: -84, plan: round(17, 17, 60), h: 142, own: 0.91, lit: 0.44, ledges: 1, tint: [0.36, 0.50, 0.52], from: FLOOR + 14 });
  tower({ x: 46, z: -134, plan: round(18, 18, 64), h: 178, own: 0.27, lit: 0.34, ledges: 1, lines: 9, tint: [0.32, 0.66, 0.70], from: FLOOR + 14 });
  tower({ x: 39, z: -204, plan: rounded(20, 26, 3), h: 168, own: 0.39, lit: 0.36, edge: 1, ledges: 2, from: FLOOR + 9 });
  tower({ x: 34, z: -282, plan: rounded(18, 22, 4), h: 118, own: 0.58, lit: 0.55, kind: GLASS.grid, ledges: 0, edge: 2, crown: "steps", from: FLOOR + 13 });
  tower({ x: 26, z: -372, plan: rounded(14, 14, 2), h: 74, own: 0.79, lit: 0.8, edge: 2, ledges: 0, kind: GLASS.grid });
  // at the end, with the sign: an upright ring
  { const top = tower({ x: 2, z: -560, plan: rounded(30, 24, 4), h: 128, own: 0.12, lit: 0.62, edge: 2, crown: "steps", ledges: 0, lines: 8 }), it = part("sign"), y = top + 26; pipe(it.glow, Array.from({ length: 42 }, (_, n) => { const a = (n / 40) * Math.PI * 2; return [2 + Math.cos(a) * 13, y + Math.sin(a) * 13, -547]; }), 1.1, glow(PALE, 5), { sides: 6, across: [0, 0, 1] }); pipe(it.glow, Array.from({ length: 42 }, (_, n) => { const a = (n / 40) * Math.PI * 2; return [2 + Math.cos(a) * 8.6, y + Math.sin(a) * 8.6, -547]; }), 0.35, glow(TURQ, 4), { sides: 6, across: [0, 0, 1] }); }
  const far = rolls(5); for (let n = 0; n < 92; n += 1) { const side = n % 2 ? 1 : -1, z = -150 - far() * 900, x = side * (n % 5 === 0 ? 22 + far() * 40 : 66 + far() * 260), w = 14 + far() * 16, h = 40 + far() ** 1.6 * 170; if (z > -600 && Math.abs(x) < 60 && z > -400) { far(); continue; } tower({ x, z: z < -600 && Math.abs(x) < 30 ? z - 60 : z, plan: far() < 0.4 ? round(w / 2, w / 2, 28) : rounded(w, w * (0.7 + far() * 0.5), 2 + far() * 3, 3), h, own: far(), lit: 0.3 + 0.5 * far(), kind: far() < 0.5 ? GLASS.grid : GLASS.offices, ledges: 0, edge: far() < 0.42 ? 1 + (far() < 0.5) : 0, crown: far() < 0.25 ? "mast" : far() < 0.4 ? "steps" : "flat", turn: far() * 0.6 }); }

  // The white ribbon that swings up between the towers on the right.
  { const it = part("ribbon"), at = (t) => { const a = t * 2.05; return [29 + 21 * Math.sin(a * 0.72) ** 2 + (t > 0.6 ? (t - 0.6) * 10 : 0), FLOOR + 3 + 112 * t ** 1.55, -30 - 78 * Math.sin(a * 0.75)]; }, pts = Array.from({ length: 61 }, (_, n) => at(n / 60)); pipe(it.solid, pts, 2.5, WHITE, { sides: 14, flat: 0.34, across: [1, 0, 0.2] }); for (const s of [-1, 1]) pipe(it.glow, pts.map(([x, y, z]) => [x - 0.9, y + s * 0.3 - 0.2, z + s * 2.1]), 0.10, glow(PALE, 2.4), { sides: 4 }); }

  // The station: arches of white metal with light behind the glass, and the way the train waits at.
  { const it = part("station"), arch = (z, r, out) => Array.from({ length: 15 }, (_, n) => { const a = Math.PI * (0.02 + 0.70 * n / 14); return [24.5 - Math.cos(Math.PI - a) * -r * 1.15 - out * 0, FLOOR + 0.55 + Math.sin(a) * r * 0.98, z]; }); const zs = Array.from({ length: 11 }, (_, n) => -14 - n * 5.2); for (const z of zs) { pipe(it.solid, arch(z, 7.4, 0), 0.20, WHITE, { sides: 6, across: [0, 0, 1] }); } for (let n = 0; n < zs.length - 1; n += 1) { const a = arch(zs[n], 7.3, 0), b = arch(zs[n + 1], 7.3, 0); for (let k = 3; k < 14; k += 1) { const m = [(a[k][0] + a[k + 1][0]) / 2 - 24.5, (a[k][1] + a[k + 1][1]) / 2 - FLOOR, 0], l = Math.hypot(...m), q = m.map((v) => v / l), ids = [[a, k], [b, k], [b, k + 1], [a, k + 1]].map(([r, j]) => it.glass.v(r[j], q, [r === a ? n * 5.2 : (n + 1) * 5.2, j, 0.5, GLASS.shell], [0.25, 0.9, 0.95, 0.6])); it.glass.quad(...ids); it.glass.quad(ids[3], ids[2], ids[1], ids[0]); } } pipe(it.glow, zs.map((z) => { const q = arch(z, 7.6, 0)[14]; return [q[0], q[1], z]; }), 0.16, glow(PALE, 4), { sides: 5 }); for (let n = 0; n < 10; n += 1) lamp(20.5, FLOOR + 5.2, -16 - n * 5.2, PALE, 34, 14); for (let n = 0; n < 5; n += 1) { box(it.solid, 18, FLOOR + 0.55, -19 - n * 10, 0.55, 0.45, 3.2, WHITE); box(it.solid, 18, FLOOR + 1.0, -19 - n * 10, 0.08, 0.5, 3.2, GOLD); } }

  // Bridges: an arch over the water, with light along it.
  const bridge = (z, wide, k = 1) => { const it = part(`bridge ${z}`), s = it.solid, N = 32, top = (x) => FLOOR + 5.0 + 2.2 * (1 - (x / 34) ** 2), under = (x) => (Math.abs(x) < 15 ? FLOOR + 5.1 * Math.sqrt(1 - (x / 15.2) ** 2) : FLOOR); for (const [q, m] of [[z + wide / 2, 1], [z - wide / 2, -1]]) for (let n = 0; n < N; n += 1) { const a = -34 + 68 * n / N, b = a + 68 / N, ids = [[a, under(a)], [b, under(b)], [b, top(b)], [a, top(a)]].map(([x, y]) => s.v([x, y, q], [0, 0, m], [x, y, 0.4, 0], WHITE)); if (m > 0) s.quad(...ids); else s.quad(ids[3], ids[2], ids[1], ids[0]); } for (let n = 0; n < N; n += 1) { const a = -34 + 68 * n / N, b = a + 68 / N; for (const [f, up, dye] of [[top, 1, STONE], [under, -1, WHITE]]) { const m = [(f(a) - f(b)) * up, (b - a) * up, 0], l = Math.hypot(...m), q = m.map((v) => v / l), ids = [[a, z + wide / 2], [b, z + wide / 2], [b, z - wide / 2], [a, z - wide / 2]].map(([x, y]) => s.v([x, f(x), y], q, [x, y, 0.4, 0], dye)); if (up > 0) s.quad(...ids); else s.quad(ids[3], ids[2], ids[1], ids[0]); } }
    for (const q of [z + wide / 2 + 0.05, z - wide / 2 - 0.05]) { pipe(it.glow, Array.from({ length: 33 }, (_, n) => { const x = -34 + 68 * n / 32; return [x, top(x) - 0.35, q]; }), 0.10, glow(TURQ, 2.6 * k), { sides: 4 }); pipe(it.glow, Array.from({ length: 25 }, (_, n) => { const x = -14.9 + 29.8 * n / 24; return [x, under(x) + 0.05, q]; }), 0.08, glow(PALE, 3 * k), { sides: 4 }); pipe(s, Array.from({ length: 33 }, (_, n) => { const x = -34 + 68 * n / 32; return [x, top(x) + 1.1, q]; }), 0.06, WHITE); for (let x = -33; x < 34; x += 2) box(s, x, top(x) - 0.1, q, 0.06, 1.2, 0.06, WHITE); }
    pipe(s, Array.from({ length: 33 }, (_, n) => { const a = Math.PI * n / 32; return [-Math.cos(a) * 21, FLOOR + 5 + Math.sin(a) * 9, z]; }), 0.5, WHITE, { sides: 8, across: [0, 0, 1] }); for (let n = -4; n < 5; n += 1) { const x = n * 4.2; pipe(s, [[x, top(x), z], [x, FLOOR + 5 + 9 * Math.sqrt(1 - (x / 21) ** 2), z]], 0.05, WHITE, { sides: 4 }); } for (const x of [-10, -4, 4, 10]) lamp(x, FLOOR + 2.6, z, TURQ, 60 * k, 20); };
  bridge(-142, 12, 1); bridge(-300, 10, 1.2); bridge(-452, 10, 1.4);

  // The train: six coaches, light in the windows. It comes, waits and goes (page.js moves it).
  const train = part("train", true); for (let c = 0; c < 6; c += 1) {
    const z = -c * 21.6, L = 21, y = FLOOR + 0.35, x = 10.72; const side = [[1.36, 0.0], [1.46, 0.35], [1.48, 1.15]], band = [[1.48, 1.15], [1.45, 2.35]], roof = [[1.45, 2.35], [1.36, 2.72], [1.06, 3.02], [0.5, 3.16], [0, 3.19]];
    const skin = (net, prof, kind, dye) => { for (const s of [-1, 1]) for (let n = 0; n < prof.length - 1; n += 1) { const [a, h] = prof[n], [b, g] = prof[n + 1], m = [s * (g - h), a - b, 0], l = Math.hypot(...m), q = m.map((v) => v / l), ids = [[a, h, 0], [a, h, -L], [b, g, -L], [b, g, 0]].map(([w, t, d]) => net.v([x + s * w, y + t, z + d], q, [-d, t, 0.1 + c * 0.13, kind], dye)); if (s > 0) net.quad(...ids); else net.quad(ids[3], ids[2], ids[1], ids[0]); } };
    skin(train.solid, side, 0, [0.52, 0.58, 0.60, 0.5]); skin(train.glass, band, GLASS.train, [0.5, 0.75, 0.8, 0.8]); skin(train.solid, roof, 0, [0.10, 0.42, 0.45, 0.6]); for (const s of [-1, 1]) box(train.glow, x + s * 1.44, y + 2.36, z - L / 2, 0.05, 0.16, L, glow(TURQ, 3.6)); box(train.solid, x, y - 0.2, z - L / 2, 2.3, 0.3, L - 1, DARK); for (const e of [0, -L]) { const n = train.solid, m = Math.sign(e + 1); for (const s of [-1, 1]) { const f = [...side, ...band.slice(1), ...roof.slice(1)], ids = f.map(([w, t]) => n.v([x + s * w, y + t, z + e], [0, 0, m], [w, t, 0.5, 0], DARK)), k = n.v([x, y, z + e], [0, 0, m], [0, 0, 0.5, 0], DARK); for (let j = 0; j < ids.length - 1; j += 1) if (s * m > 0) n.i.push(k, ids[j], ids[j + 1]); else n.i.push(k, ids[j + 1], ids[j]); } }
    if (!c) { for (const s of [-1, 1]) box(train.glow, x + s * 0.95, y + 0.75, z + 0.04, 0.42, 0.13, 0.06, glow([1, 0.93, 0.8], 9)); box(train.glow, x, y + 2.62, z + 0.03, 1.5, 0.10, 0.05, glow(TURQ, 5)); box(train.glass, x, y + 1.25, z + 0.02, 2.4, 1.15, 0.05, [0.4, 0.6, 0.65, 0], 0.3, GLASS.train); }
    lamps.push({ at: [8.6, FLOOR + 2.6, z - 5], c: [0.35, 0.9, 1], k: 9, reach: 8, train: true }, { at: [8.6, FLOOR + 2.6, z - 16], c: [0.35, 0.9, 1], k: 9, reach: 8, train: true });
  }
  // What flies over the canal, high up: small lights on slow ways.
  const birds = Array.from({ length: 14 }, (_, n) => { const it = part(`flyer ${n}`, true); pipe(it.solid, [[0, 0, -2.6], [0, 0.1, -1.2], [0, 0.1, 1], [0, 0, 2.6]], (t) => 0.15 + 0.85 * Math.sin(Math.PI * t) ** 0.7, WHITE, { sides: 10, flat: 0.6 }); box(it.glow, 0, -0.1, 2.5, 1.1, 0.12, 0.2, glow(n % 2 ? [1, 0.45, 0.25] : PALE, 7)); box(it.glow, 0, -0.62, 0, 0.3, 0.05, 2.4, glow(TURQ, 4)); return { part: it, high: 34 + (n % 4) * 9, x: (n % 2 ? 1 : -1) * (5 + (n % 3) * 3), speed: (n % 2 ? 1 : -1) * (16 + (n % 5) * 3), start: n * 61 }; });
  return { parts, lamps, train, birds };
};
