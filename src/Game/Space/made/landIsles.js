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
const RINGS = ({ rings }, l, a, seed, x, z) => {
  let best = -1e9; for (const [n, [r, half, top, whole = 1, parts = 9]] of rings.entries()) {
    const off = Math.abs(l - r) - half; if (off > 9) continue; const p = ((a / TURN + 1) % 1) * parts, i = Math.floor(p), f = p - i, on = (k) => hash((k + parts) % parts, n, seed) < whole, here = on(i), low = 1.6 + 1.8 * hash(i, n, seed + 1), end = ((TURN * r) / parts) * (here ? (on(i + 1) ? 1 : 1 - f) : 0), start = ((TURN * r) / parts) * (here ? (on(i - 1) ? 1 : f) : 0), gone = here ? step(3.4, 0.6, Math.min(end, start) + (soft(x / 2.2, z / 2.2, seed + 5) - 0.5) * 2.4) : 1;
    best = Math.max(best, top - gone * low - Math.max(0, off + (soft(x / 1.7, z / 1.7, seed + 6) - 0.5) * 0.5) * 1.9);
  } return best;
};
export const ISLE_LAND = {
  /** One island with a beach round it. `high`: its hills, `hill`: how wide one of them is, `beach`: metres of sand, `shelf`: [how far out the shallows go, how deep they are at their edge]; `table`: how flat its top is (0 to 1), `cliff`: [which way, how broad]: there the hills break off into the sea. */
  isle: (x, z, h, it, seed, { sea }) => {
    const s = inland(x, z, it, seed), [out, deep] = it.shelf || [40, 2.6]; if (s < -out * 2.2) return h; if (s <= 0) { const y = sea - deep * step(0, out, -s) ** 0.8; return Math.max(h, mix(y, h, step(out * 0.9, out * 2.2, -s))); }
    const { high = 20, hill = it.wide * 0.7, beach = 14, table = 0 } = it, crag = ridged(x / hill, z / hill, seed + 7, 4), up = step(beach * 0.7, it.wide * 0.62, s); return Math.max(h, sea + Math.min(s * 0.10, 1.5 + s * 0.012) + high * mix(up * (0.30 + 0.95 * crag), step(beach * 0.7, it.wide * 0.34, s) * (0.86 + 0.14 * crag), table));
  },
  /** A level place, round (`r`) or long (`half`: [half as long, half as wide], `turn`): it lies at `y` whatever was there, and goes over into the land round it within `edge` metres. */
  plate: (x, z, h, { at: [ax, az], r = 0, half = null, turn = 0, y, edge = 4 }) => { const dx = x - ax, dz = z - az; if (Math.abs(dx) + Math.abs(dz) > (half ? half[0] + half[1] : r * 1.5) * 1.5 + edge * 3) return h; const c = Math.cos(turn), s = Math.sin(turn), d = half ? Math.hypot(Math.max(0, Math.abs(dx * c + dz * s) - half[0]), Math.max(0, Math.abs(dz * c - dx * s) - half[1])) : Math.max(0, Math.hypot(dx, dz) - r); return mix(y, h, step(0, edge, d)); },
  /** Broken rings of old foundations round one middle: `rings`: [[how far out, half as broad, how high its top lies, how much of it still stands (0 to 1), in how many parts], …]. Where one is broken its stones lie under water. */
  rings: (x, z, h, it, seed) => { const dx = x - it.at[0], dz = z - it.at[1], l = Math.hypot(dx, dz), last = it.rings.at(-1); if (l > last[0] + last[1] + 10) return h; return Math.max(h, RINGS(it, l, Math.atan2(dz, dx), seed, x, z)); },
  /** A causeway or a bank from point to point (`along`: [[x, z], …]), half as broad as `half`, its top at `y`; `gaps`: [[metres along it, how long, how high it is there], …]. */
  bank: (x, z, h, { along, half, y, gaps = [] }, seed) => {
    let least = 1e9, run = 0, at = 0; for (let n = 1; n < along.length; n += 1) { const [ax, az] = along[n - 1], dx = along[n][0] - ax, dz = along[n][1] - az, l = Math.hypot(dx, dz), t = clamp(((x - ax) * dx + (z - az) * dz) / (l * l)), d = Math.hypot(x - ax - dx * t, z - az - dz * t); if (d < least) { least = d; at = run + t * l; } run += l; } if (least > half + 8) return h;
    let top = y; for (const [from, long, low] of gaps) top = mix(top, low, step(long / 2 + 1.6, long / 2 - 0.4, Math.abs(at - from) + (soft(x / 1.9, z / 1.9, seed) - 0.5) * 1.8)); return Math.max(h, top - Math.max(0, least - half + (soft(x / 1.7, z / 1.7, seed + 1) - 0.5) * 0.4) * 1.9);
  },
};
/** Whether a ring of `rings` still stands there, for whoever sets walls on it: the `n`-th ring, at the angle `a` (0 is east, to the south). */
export const stillStands = (it, n, a, seed) => { const [, , , whole = 1, parts = 9] = it.rings[n]; return hash(Math.floor(((a / TURN + 1) % 1) * parts), n, seed) < whole; };
