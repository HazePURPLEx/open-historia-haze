/*! Open Historia — made worlds: shapes of land that lie where one says © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The shapes of land.js and landWild.js are thrown here and there by chance. These lie at a place of their own (`at`: [x, z]), for worlds where one comes to one certain spot: an island with its beach, a level place to build on,
// broken rings of an old city. Pure, as everything in land.js; heights in metres, `sea` is where the water lies.
import { clamp, hash, mix, ridged, soft, step } from "./noise.js";

const TURN = Math.PI * 2, near = (a) => a - TURN * Math.round(a / TURN);
/** How far inland it is, in metres (under 0: out in the water), of an island that is `wide` metres from its middle to its shore: `long` times that along `turn`, its coast `rough` (0 to 1), with bays: [[which way, how wide, how deep in parts of `wide`], …]. */
export const inland = (x, z, { at: [ax, az], wide, long = 1, turn = 0, rough = 0.3, bays = [] }, seed) => {
  const dx = x - ax, dz = z - az, far = Math.hypot(dx, dz); if (far > wide * long * 2.2 + 60) return -far; const c = Math.cos(turn), s = Math.sin(turn), u = (dx * c + dz * s) / long, v = dz * c - dx * s, d = Math.hypot(u, v), a = Math.atan2(v, u), k = wide * 0.7, wave = (soft(x / k, z / k, seed) - 0.5) * 0.9 + (soft(x / (k * 0.36), z / (k * 0.36), seed + 1) - 0.5) * 0.42 + (soft(x / (k * 0.13), z / (k * 0.13), seed + 2) - 0.5) * 0.14;
  let edge = 1 + wave * rough; for (const [way, broad, deep] of bays) edge -= deep * Math.exp(-((near(a - way) / broad) ** 2)); return (edge - d / wide) * wide;
};
/** The outline of a hill: how much wider than round it is at an angle. `lobes`: [[how many, from where, how much], …]; round `front` it stays round. */
export const lobed = (a, lobes, front = Math.PI / 2) => 1 + step(0.45, 1.15, Math.abs(near(a - front))) * lobes.reduce((sum, [many, from, much]) => sum + much * Math.sin(a * many + from), 0);
/** How high broken rings lie there: whole parts at their top, broken ones sloping down to `low` from both ends. */
const RINGS = ({ rings, low = -0.4, edge = 1.9 }, l, a, seed, x, z) => {
  let best = -1e9; for (const [n, [r, half, top, whole = 1, parts = 9]] of rings.entries()) {
    const off = Math.abs(l - r) - half; if (off > 9) continue; const p = ((a / TURN + 1) % 1) * parts, i = Math.floor(p), f = p - i, on = (k) => hash((k + parts) % parts, n, seed) < whole, metres = (TURN * r) / parts, into = on(i) ? 0 : Math.min(on(i - 1) ? f * metres : 99, on(i + 1) ? (1 - f) * metres : 99) + (soft(x / 1.4, z / 1.4, seed + 5) - 0.5) * 0.8;
    best = Math.max(best, mix(top, low, step(0.2, 3.4, into)) - Math.max(0, off + (soft(x / 1.7, z / 1.7, seed + 6) - 0.5) * 0.5) * edge);
  } return best;
};
/** Which parts of a long line lie near a point: those within `reach` and 12 m more (whatever is farther off counts for less than a thousandth, and lies out of reach), kept for each square of 8 m, so that a way round half an island costs no more than a short one. */
const lines = new WeakMap(), SQUARE = 8;
const partsNear = (line, x, z, reach) => {
  let cells = lines.get(line); if (!cells) { cells = new Map(); lines.set(line, cells); } const i = Math.floor(x / SQUARE), j = Math.floor(z / SQUARE), key = i * 65536 + j; let got = cells.get(key);
  if (!got) { got = []; const mx = (i + 0.5) * SQUARE, mz = (j + 0.5) * SQUARE, far = reach + 12 + SQUARE * 0.71; let least = 1e9; for (let n = 1; n < line.length; n += 1) { const [ax, , az] = line[n - 1], dx = line[n][0] - ax, dz = line[n][2] - az, t = clamp(((mx - ax) * dx + (mz - az) * dz) / (dx * dx + dz * dz)), d = Math.hypot(mx - ax - dx * t, mz - az - dz * t); least = Math.min(least, d); if (d < far) got.push(n); } if (least > reach + SQUARE * 0.71) got = []; cells.set(key, got); }
  return got;
};
export const ISLE_LAND = {
  /** One island with a beach round it. `high`: its hills, `hill`: how wide one of them is, `beach`: metres of sand, `shelf`: [how far out the shallows go, how deep they are at their edge]; `table`: how flat its top is (0 to 1), `cliff`: [which way, how broad]: there the hills break off into the sea. */
  isle: (x, z, h, it, seed, { sea }) => {
    const s = inland(x, z, it, seed), [out, deep] = it.shelf || [40, 2.6]; if (s < -out * 2.2) return h; if (s <= 0) { const y = sea - deep * step(0, out, -s) ** 0.8; return Math.max(h, mix(y, h, step(out * 0.9, out * 2.2, -s))); }
    const { high = 20, hill = it.wide * 0.7, beach = 14, table = 0 } = it, crag = ridged(x / hill, z / hill, seed + 7, 4), up = step(beach * 0.7, it.wide * 0.62, s); return Math.max(h, sea + Math.min(s * 0.10, 1.5 + s * 0.012) + high * mix(up * (0.30 + 0.95 * crag), step(beach * 0.7, it.wide * 0.34, s) * (0.86 + 0.14 * crag), table));
  },
  /** An island like a sickle round a lagoon, open towards `open` (radians, 0 east, to the south): `r`: from its middle to its inner shore, `broad`: [how broad at its horns, in its middle], `ends`: how far round from its middle each horn lies (radians), `high`: the ridge behind its inner shore, `level`: so many metres of low ground before that begins; `lagoon`: how deep it is inside. */
  sickle: (x, z, h, { at: [ax, az], r, broad, ends, open = 0, high = 9, level = 26, lagoon = 3.2, beach = 9, rough = 1, shelf = [36, 3.4] }, seed, { sea }) => {
    const dx = x - ax, dz = z - az, l = Math.hypot(dx, dz); if (l > r + broad[1] + shelf[0] * 2.3) return h; const a = Math.abs(near(Math.atan2(dz, dx) - open - Math.PI)), round = clamp(a / ends), wave = (soft(x / 31, z / 31, seed) - 0.5) * 9 + (soft(x / 9, z / 9, seed + 1) - 0.5) * 2.6, wide = mix(broad[1], broad[0], round ** 1.7), past = Math.max(0, a - ends) * l;
    const inner = l - r + wave * 0.22 * rough, outer = r + wide + wave * rough - l, s = Math.min(inner, outer, wide * 0.5) - past * 1.3, inside = l < r + 2 ? step(ends + 0.30, ends - 0.25, a) : 0, deep = mix(shelf[1], lagoon, inside), run = mix(shelf[0], 15, inside);
    if (s <= 0) { const y = sea - deep * step(0, run, -s) ** 0.8; return Math.max(h, l < r ? Math.max(y, h) : mix(y, h, step(shelf[0] * 0.9, shelf[0] * 2.2, -s))); }
    const crag = ridged(x / 34, z / 34, seed + 7, 4), up = step(level, level + 15, inner) * step(3, 17, outer); return Math.max(h, sea + Math.min(s * 0.11, 1.45 + s * 0.012) * step(-1, beach, s + beach) + high * up * (0.55 + 0.65 * crag));
  },
  /** A hill to lay terraces on (kitLissVelisse.js): a plain slope from `low` at `r` metres from its middle up to `high` at `inner`, its outline bent by `lobes`. On the side away from `front` (radians, 0 east, to the south) it stays wild: so far round as `wild` says it is `heap` metres higher and rough. */
  slope: (x, z, h, { at: [ax, az], r, inner, low, high, lobes, front = Math.PI / 2, wild = 2.4, heap = 3 }, seed) => {
    const dx = x - ax, dz = z - az, l = Math.hypot(dx, dz); if (l > r * 1.5) return h; const a = Math.atan2(dz, dx), q = l / lobed(a, lobes), back = step(wild - 0.12, wild + 0.16, Math.abs(near(a - front))); return Math.max(h, mix(low, high, clamp((r - q) / (r - inner))) + back * (heap + 5 * (ridged(x / 26, z / 26, seed, 3) - 0.35)) * step(r, r * 0.9, q));
  },
  /** A level place, round (`r`) or long (`half`: [half as long, half as wide], `turn`): it lies at `y` whatever was there, and goes over into the land round it within `edge` metres. */
  plate: (x, z, h, { at: [ax, az], r = 0, half = null, turn = 0, y, edge = 4 }) => { const dx = x - ax, dz = z - az; if (Math.abs(dx) + Math.abs(dz) > (half ? half[0] + half[1] : r * 1.5) * 1.5 + edge * 3) return h; const c = Math.cos(turn), s = Math.sin(turn), d = half ? Math.hypot(Math.max(0, Math.abs(dx * c + dz * s) - half[0]), Math.max(0, Math.abs(dz * c - dx * s) - half[1])) : Math.max(0, Math.hypot(dx, dz) - r); return mix(y, h, step(0, edge, d)); },
  /** The ground under a way (isleWays.js gives it as `bed`): cut into the hill or heaped up so that it lies just under the way's stones, and going over into the land beside it within `edge` metres. `line`: [[x, y, z], …], `half` as broad, `box`: [x0, z0, x1, z1] round all of it; `joins`: another piece lies before its beginning, and what is there is that piece's. */
  way: (x, z, h, { line, half, edge = 3.5, box, joins = false }) => {
    if (x < box[0] || z < box[1] || x > box[2] || z > box[3]) return h; const near = partsNear(line, x, z, half + edge); if (!near.length) return h; let least = 1e9, sum = 0, all = 0, before = false;
    // (How high: of all its parts, the near ones by far the most, so that two bends side by side go over into each other.)
    for (const n of near) { const [ax, ay, az] = line[n - 1], dx = line[n][0] - ax, dz = line[n][2] - az, k = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), t = clamp(k), d = Math.hypot(x - ax - dx * t, z - az - dz * t), w = 1 / (d * d + 0.02) ** 3; if (d < least) { least = d; before = joins && n === 1 && k < 0; } sum += w * (ay + (line[n][1] - ay) * t); all += w; }
    if (before) return h; const y = sum / all; return mix(y, h, step(half, half + edge, least));
  },
  /** Broken rings of old foundations round one middle: `rings`: [[how far out, half as broad, how high its top lies, how much of it still stands (0 to 1), in how many parts], …]. Where one is broken it slopes down to `low`. */
  rings: (x, z, h, it, seed) => { const dx = x - it.at[0], dz = z - it.at[1], l = Math.hypot(dx, dz), last = it.rings.at(-1); if (l > last[0] + last[1] + 10) return h; return Math.max(h, RINGS(it, l, Math.atan2(dz, dx), seed, x, z)); },
  /** A causeway or a bank from point to point (`along`: [[x, z], …]), half as broad as `half`, its top at `y`; `gaps`: [[metres along it, how long, how high it is there], …]. */
  bank: (x, z, h, { along, half, y, gaps = [] }, seed) => {
    let least = 1e9, run = 0, at = 0; for (let n = 1; n < along.length; n += 1) { const [ax, az] = along[n - 1], dx = along[n][0] - ax, dz = along[n][1] - az, l = Math.hypot(dx, dz), t = clamp(((x - ax) * dx + (z - az) * dz) / (l * l)), d = Math.hypot(x - ax - dx * t, z - az - dz * t); if (d < least) { least = d; at = run + t * l; } run += l; } if (least > half + 8) return h;
    let top = y; for (const [from, long, low] of gaps) top = mix(top, low, step(long / 2 + 1.6, long / 2 - 0.4, Math.abs(at - from) + (soft(x / 1.9, z / 1.9, seed) - 0.5) * 1.8)); return Math.max(h, top - Math.max(0, least - half + (soft(x / 1.7, z / 1.7, seed + 1) - 0.5) * 0.4) * 1.9);
  },
};
export const ISLE_WHERE = { /** On a round level place (`plate`), up to `less` metres from its edge. */ within: (x, z, { at: [ax, az], r, less = 0 }) => step(r - less + 0.4, r - less - 0.4, Math.hypot(x - ax, z - az)) };
/** Whether a ring of `rings` still stands there, for whoever sets walls on it: the `n`-th ring, at the angle `a` (0 is east, to the south). */
export const stillStands = (it, n, a, seed) => { const [, , , whole = 1, parts = 9] = it.rings[n]; return hash(Math.floor(((a / TURN + 1) % 1) * parts), n, seed) < whole; };
/** Floors one stands on that are no land: `treads` of a description. Each { at, y } with `ring`: [from, to] metres from its middle and `part`: [from, to] of the round (0 north, clockwise), or `r`, or `half`: [half as wide, half as long] with `turn`, there `to` for one that slopes: how high its far end lies (`y`: the near one, against its turn). Gives how high the floor is there, or -Infinity; for somebody whose feet are at `feet` the highest he can step on, so that one floor may lie over another. The land lies lower under them. */
const UP = 0.7;
export const createTreads = (rows = []) => {
  if (!rows.length) return () => -Infinity; const CELL = 16, cells = new Map(), reach = (one) => (one.ring ? one.ring[1] : one.r ?? Math.hypot(...one.half));
  for (const one of rows) { const o = reach(one) + 1, [ax, az] = one.at, c = Math.cos(one.turn || 0), s = Math.sin(one.turn || 0), row = { ...one, c, s }; for (let i = Math.floor((ax - o) / CELL); i <= Math.floor((ax + o) / CELL); i += 1) for (let j = Math.floor((az - o) / CELL); j <= Math.floor((az + o) / CELL); j += 1) { const key = i * 65536 + j; if (one.ring) { const x = (i + 0.5) * CELL - ax, z = (j + 0.5) * CELL - az, l = Math.hypot(x, z); if (l > one.ring[1] + CELL || l < one.ring[0] - CELL) continue; } if (!cells.has(key)) cells.set(key, []); cells.get(key).push(row); } }
  const at = (one, x, z) => { const dx = x - one.at[0], dz = z - one.at[1]; if (one.half) { const v = dz * one.c - dx * one.s; return Math.abs(dx * one.c + dz * one.s) > one.half[0] || Math.abs(v) > one.half[1] ? -Infinity : one.to === undefined ? one.y : mix(one.y, one.to, 0.5 - v / one.half[1] / 2); } const l = Math.hypot(dx, dz); if (one.r !== undefined) return l <= one.r ? one.y : -Infinity; if (l < one.ring[0] || l > one.ring[1]) return -Infinity; if (one.part) { const a = (Math.atan2(dx, -dz) + TURN * 2) % TURN, t = (a - one.part[0] + TURN * 4) % TURN; if (t > one.part[1] - one.part[0]) return -Infinity; } return one.y; };
  return (x, z, feet = Infinity) => { const list = cells.get(Math.floor(x / CELL) * 65536 + Math.floor(z / CELL)); let y = -Infinity; if (list) for (const one of list) { if (Math.max(one.y, one.to ?? one.y) <= y || Math.min(one.y, one.to ?? one.y) > feet + UP) continue; const h = at(one, x, z); if (h > y && h <= feet + UP) y = h; } return y; };
};
