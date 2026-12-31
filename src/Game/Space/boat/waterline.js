/*! Open Historia — what stands in the sea, cut through where a boat could strike it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. Walkers have rounds and boxes beside every shape (made/stops.js), but those say nothing about its foot in the sea. So here every shape that goes through the water is cut level with it, at three heights a
// boat has, and what is cut are the walls: whatever one sees standing in the water stops a boat, exactly where one sees it, and it passes under what hangs higher than it is. A fourth cut is for the eye behind the boat.
import { ROW } from "../made/spread.js";

const CUTS = [0.08, 0.95, 1.85], EYE = 3.5, CELL = 8, NEAR = 130, AWAY = 420, LEAF = new Set([3, 9]);
/** The walls of a shape `{ position, stuff, index }` at the height `y`: [ax, az, bx, bz, …]. (Leaves are none.) */
export const cutAt = (g, y) => {
  const p = g.attributes.position, of = g.attributes.stuff, at = g.index, many = at ? at.count : p.count, out = [], id = (n) => (at ? at.getX(n) : n);
  for (let n = 0; n < many; n += 3) {
    const a = id(n), b = id(n + 1), c = id(n + 2), ya = p.getY(a) - y, yb = p.getY(b) - y, yc = p.getY(c) - y; if ((ya > 0 && yb > 0 && yc > 0) || (ya <= 0 && yb <= 0 && yc <= 0) || (of && LEAF.has(Math.round(of.getX(a))))) continue;
    const ends = []; for (const [i, j, u, v] of [[a, b, ya, yb], [b, c, yb, yc], [c, a, yc, ya]]) if (u > 0 !== v > 0) { const t = u / (u - v); ends.push(p.getX(i) + (p.getX(j) - p.getX(i)) * t, p.getZ(i) + (p.getZ(j) - p.getZ(i)) * t); }
    if (ends.length === 4 && Math.hypot(ends[2] - ends[0], ends[3] - ends[1]) > 1e-4) out.push(...ends);
  }
  return out;
};

/** `standing(x, z, r, tell)`: tells (key, name, list) of what stands near there, spread.js's rows; `shape(name)`: its net; `level`: how high the sea stands. */
export const createWaterline = ({ standing, shape, level }) => {
  const cells = new Map(), done = new Map(), shapes = new Map(), cuts = new Map(), jobs = [], key = (i, j) => i * 65536 + j, put = (wall, own) => { const [ax, az, bx, bz] = wall, l = Math.hypot(bx - ax, bz - az), many = Math.ceil(l / 3), seen = new Set(); for (let n = 0; n <= many; n += 1) { const t = many ? n / many : 0, x = ax + (bx - ax) * t, z = az + (bz - az) * t; for (const [dx, dz] of [[-1.7, -1.7], [1.7, -1.7], [-1.7, 1.7], [1.7, 1.7]]) { const k = key(Math.floor((x + dx) / CELL), Math.floor((z + dz) / CELL)); if (seen.has(k)) continue; seen.add(k); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(wall); own.add(k); } } };
  const span = (name) => { if (!shapes.has(name)) { const g = shape(name); if (!g) shapes.set(name, null); else { if (!g.boundingBox) g.computeBoundingBox(); shapes.set(name, { g, low: g.boundingBox.min.y, high: g.boundingBox.max.y }); } } return shapes.get(name); };
  /** One thing that stands there, cut. */
  const cut = (name, [x, y, z, turn, wide, tall], own) => {
    const it = span(name); if (!it || !(tall > 0)) return; const c = Math.cos(turn), s = Math.sin(turn);
    for (const [n, over] of [...CUTS, EYE].entries()) { const high = (level + over - y) / tall; if (high <= it.low || high >= it.high) continue; const id = `${name},${high.toFixed(3)}`; let row = cuts.get(id); if (!row) { row = cutAt(it.g, high); cuts.set(id, row); } for (let k = 0; k < row.length; k += 4) { const [a, b, d, e] = row.slice(k, k + 4); const wall = [x + (a * c - b * s) * wide, z + (a * s + b * c) * wide, x + (d * c - e * s) * wide, z + (d * s + e * c) * wide]; wall.eye = n === CUTS.length; put(wall, own); } }
  };
  return {
    /** Looks for what has come near `x, z`; the cutting is done bit by bit in `step`. */
    asks(x, z) {
      for (const [id, one] of done) if (Math.hypot(one.x - x, one.z - z) > AWAY) { for (const k of one.own) { const left = (cells.get(k) || []).filter((wall) => wall.by !== id); if (left.length) cells.set(k, left); else cells.delete(k); } done.delete(id); }
      standing(x, z, NEAR, (id, name, list) => { const it = shapes.get(name); if (it === null) return; for (let n = 0; n < list.length; n += ROW) { const px = list[n], y = list[n + 1], pz = list[n + 2], tall = list[n + 5]; if (it && (y + it.low * tall > level + EYE || y + it.high * tall < level)) continue; const one = `${id},${name},${n}`; if (done.has(one)) continue; done.set(one, { x: px, z: pz, own: new Set() }); jobs.push([one, name, Array.from(list.subarray(n, n + 6)), Math.hypot(px - x, pz - z) - list[n + 4]]); } }); jobs.sort((a, b) => b[3] - a[3]);
    },
    /** Cuts for as long as `ms`, the nearest first; true once nothing is left. */
    step(ms = 1.5, now = () => performance.now()) { const from = now(); while (jobs.length && now() - from < ms) { const [id, name, row] = jobs.pop(), one = done.get(id); if (!one) continue; const was = new Set(); cut(name, row, was); for (const k of was) for (const wall of cells.get(k)) wall.by ||= id; one.own = was; } return !jobs.length; },
    /** Every shape that stands anywhere is measured, and what stands round these spots is cut: so that nothing of it is left for the way. */
    ready(spots) { standing(0, 0, 1e9, (id, name) => { span(name); }); for (const [x, z] of spots) { this.asks(x, z); this.step(1e9); } },
    /** Out of the walls, the shortest way. */
    clear(x, z, r) {
      const to = { x, z }; for (let turn = 0; turn < 4; turn += 1) { let deep = 1e-6, px = 0, pz = 0; for (const wall of cells.get(key(Math.floor(to.x / CELL), Math.floor(to.z / CELL))) || []) { if (wall.eye) continue; const [ax, az, bx, bz] = wall, dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((to.x - ax) * dx + (to.z - az) * dz) / (dx * dx + dz * dz))), ox = to.x - ax - dx * t, oz = to.z - az - dz * t, d = Math.hypot(ox, oz); if (r - d <= deep || d < 1e-6) continue; deep = r - d; px = (ox / d) * deep; pz = (oz / d) * deep; } if (deep <= 1e-6) break; to.x += px; to.z += pz; } return to;
    },
    /** How much of the way from a to b is free for the eye, 0 to 1. */
    seen(ax, az, bx, bz) { const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz), many = Math.ceil(l / 3); let best = 1; for (let n = 0; n <= many; n += 1) { const t = n / (many || 1); const here = cells.get(key(Math.floor((ax + dx * t) / CELL), Math.floor((az + dz * t) / CELL))); if (here) for (let m = 0; m < here.length; m += 1) { if (!here[m].eye) continue; const [cx, cz, ex, ez] = here[m], fx = ex - cx, fz = ez - cz, q = dx * fz - dz * fx; if (Math.abs(q) < 1e-9) continue; const u = ((cx - ax) * fz - (cz - az) * fx) / q, v = ((cx - ax) * dz - (cz - az) * dx) / q; if (u > 0 && u < best && v >= 0 && v <= 1) best = u; } } return best; },
    get size() { return done.size; },
  };
};
