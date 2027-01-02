/*! Open Historia — made worlds: what a shot or a look meets on its way © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. stops.js knows what stops feet: how high that goes it seldom knows, and a thin wall is easily stepped over between two points. A shot asks what is really drawn: the triangles of every shape,
// in one of its plainer drawings, sorted into boxes once (`sorted`), so that a line through a street costs next to nothing. Leaves, water and light stop nothing.
import { atOnce } from "../../../runtime/quiet.js";
import { OF } from "./net.js";
import { ROW } from "./spread.js";

const SOFT = new Set([OF.leaf, OF.leaves, OF.water, OF.light]), LEAF = 6, FAR = 60;
/** The triangles of a shape in boxes within boxes. `at(n, k)`: where point `n` lies; `index`; `soft(n)`: that point belongs to something that stops nothing. */
export const sorted = (at, index, soft = () => false) => {
  const of = []; for (let n = 0; n < index.length; n += 3) if (!soft(index[n])) of.push(n); const many = of.length, tris = new Float32Array(many * 9), mid = new Float32Array(many * 3), low = [], high = [], kids = [], order = Array.from({ length: many }, (_, n) => n);
  of.forEach((from, n) => { for (let p = 0; p < 3; p += 1) for (let k = 0; k < 3; k += 1) { const v = at(index[from + p], k); tris[n * 9 + p * 3 + k] = v; mid[n * 3 + k] += v / 3; } });
  const box = (a, b) => {
    const id = kids.length / 3, lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity], ml = [Infinity, Infinity, Infinity], mh = [-Infinity, -Infinity, -Infinity]; for (let n = a; n < b; n += 1) { const o = order[n]; for (let k = 0; k < 3; k += 1) { for (let p = 0; p < 3; p += 1) { const v = tris[o * 9 + p * 3 + k]; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; } const m = mid[o * 3 + k]; if (m < ml[k]) ml[k] = m; if (m > mh[k]) mh[k] = m; } }
    low.push(...lo); high.push(...hi); kids.push(0, a, b); if (b - a <= LEAF) return id; let k = 0; for (let q = 1; q < 3; q += 1) if (mh[q] - ml[q] > mh[k] - ml[k]) k = q; if (mh[k] - ml[k] < 1e-6) return id;
    const part = order.slice(a, b).sort((p, q) => mid[p * 3 + k] - mid[q * 3 + k]); for (let n = a; n < b; n += 1) order[n] = part[n - a]; const m = (a + b) >> 1; box(a, m); kids[id * 3] = box(m, b); return id;
  };
  if (many) box(0, many); const own = new Float32Array(many * 9); order.forEach((o, n) => own.set(tris.subarray(o * 9, o * 9 + 9), n * 9)); return { many, tris: own, low: Float32Array.from(low), high: Float32Array.from(high), kids: Int32Array.from(kids) };
};
const stack = new Int32Array(96);
/** Where the line from `o` by `d` first meets one of them, as a part of `d` below `most`; else `most`. */
export const crossed = (net, ox, oy, oz, dx, dy, dz, most) => {
  if (!net.many) return most; const { tris, low, high, kids } = net; let top = 0, best = most; stack[top++] = 0; const ix = 1 / (dx || 1e-12), iy = 1 / (dy || 1e-12), iz = 1 / (dz || 1e-12);
  while (top) {
    const id = stack[--top], b = id * 3; let t0 = 0, t1 = best, p = (low[b] - ox) * ix, q = (high[b] - ox) * ix; if (p > q) [p, q] = [q, p]; t0 = Math.max(t0, p); t1 = Math.min(t1, q); p = (low[b + 1] - oy) * iy; q = (high[b + 1] - oy) * iy; if (p > q) [p, q] = [q, p]; t0 = Math.max(t0, p); t1 = Math.min(t1, q); p = (low[b + 2] - oz) * iz; q = (high[b + 2] - oz) * iz; if (p > q) [p, q] = [q, p]; t0 = Math.max(t0, p); t1 = Math.min(t1, q); if (t0 > t1 + 1e-6) continue;
    if (kids[b]) { stack[top++] = kids[b]; stack[top++] = id + 1; continue; }
    for (let n = kids[b + 1] * 9; n < kids[b + 2] * 9; n += 9) {
      const ax = tris[n], ay = tris[n + 1], az = tris[n + 2], ux = tris[n + 3] - ax, uy = tris[n + 4] - ay, uz = tris[n + 5] - az, vx = tris[n + 6] - ax, vy = tris[n + 7] - ay, vz = tris[n + 8] - az, px = dy * vz - dz * vy, py = dz * vx - dx * vz, pz = dx * vy - dy * vx, det = ux * px + uy * py + uz * pz; if (Math.abs(det) < 1e-12) continue;
      const k = 1 / det, sx = ox - ax, sy = oy - ay, sz = oz - az, u = (sx * px + sy * py + sz * pz) * k; if (u < 0 || u > 1) continue; const wx = sy * uz - sz * uy, wy = sz * ux - sx * uz, wz = sx * uy - sy * ux, v = (dx * wx + dy * wy + dz * wz) * k; if (v < 0 || u + v > 1) continue; const t = (vx * wx + vy * wy + vz * wz) * k; if (t > 1e-6 && t < best) best = t;
    }
  }
  return best;
};
/** `near()`: the squares of what stands there, [{ x, z, r, rows: [[name, list]] }]; `shape(name)`: its drawing, { attributes, index }, or null for what nothing stops; `stops`: stops.js's. */
export const createShots = ({ near, shape, stops }) => {
  const nets = new Map(), net = (name) => { let it = nets.get(name); if (it === undefined) { const g = shape(name); it = null; if (g?.index) { const { position, stuff } = g.attributes, get = ["getX", "getY", "getZ"]; it = sorted((n, k) => position[get[k]](n), g.index.array, stuff ? (n) => SOFT.has(stuff.getX(n)) : undefined); it.wide = 0; for (let n = 0; n < it.tris.length; n += 3) it.wide = Math.max(it.wide, Math.hypot(it.tris[n], it.tris[n + 2])); } nets.set(name, it); } return it; };
  const off = (x, z, ax, az, dx, dz, l2) => { const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2)); return Math.hypot(ax + dx * t - x, az + dz * t - z); };
  // (What a line meets first of all that stands there: `tell`: told each time something nearer is found.)
  const along = ([ax, ay, az], [bx, by, bz], best, tell) => {
    const dx = bx - ax, dy = by - ay, dz = bz - az, l2 = dx * dx + dz * dz || 1e-9;
    for (const it of near()) {
      if (!it.rows || off(it.x, it.z, ax, az, dx, dz, l2) > it.r + FAR * 2.6) continue;
      for (const [name, list] of it.rows) { const own = net(name); if (!own?.many) continue; for (let n = 0; n < list.length; n += ROW) { const x = list[n], z = list[n + 2], w = list[n + 4] || 1, tall = list[n + 5] || 1; if (off(x, z, ax, az, dx, dz, l2) > own.wide * w) continue; const c = Math.cos(list[n + 3]), s = Math.sin(list[n + 3]), px = ax - x, pz = az - z, part = crossed(own, (px * c + pz * s) / w, (ay - list[n + 1]) / tall, (pz * c - px * s) / w, (dx * c + dz * s) / w, dy / tall, (dz * c - dx * s) / w, best); if (part < best) { best = part; tell?.(it, name, list, n); } } }
    }
    return best;
  };
  return {
    /** Sorts everything that stands within so many metres, so that the first shot waits for nothing. */
    ready(x, z, far) { atOnce(this.readies(x, z, far)); },
    /** The same in pieces (runtime/quiet.js). */
    *readies(x, z, far) { for (const it of [...near()]) if (it.rows && Math.hypot(it.x - x, it.z - z) < it.r + far) for (const [name] of it.rows) if (!nets.has(name)) { net(name); yield; } },
    /** The first thing between two points, as a part of the way (0 to 1); 1: nothing. */
    first(a, b) { return along(a, b, stops ? stops.struck(...a, ...b) : 1); },
    /** The same, and what it is: { part, key: the square it came with, name: the shape's, list, n: where in `list` its row begins }, or null. */
    struck(a, b) { let got = null; const part = along(a, b, 1, (it, name, list, n) => { got = { key: it.key, name, list, n }; }); return got && { part, ...got }; },
  };
};
