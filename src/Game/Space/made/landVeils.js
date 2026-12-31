/*! Open Historia — made worlds: an island with a hollow in it that one doesn't see from the sea © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For land.js, beside landPeaks.js. A high island of soft old rock whose middle has fallen in: a lagoon between sheer walls, a narrow water that winds out of it to the sea, a dry gorge one walks in through, and rivers on the heights that end at the edge and fall. Pure; metres.
import { inland } from "./landIsles.js";
import { clamp, cloudy, mix, ridged, soft, step } from "./noise.js";

const TURN = Math.PI * 2, near = (a) => a - TURN * Math.round(a / TURN);
/** How far off a line of points, which way along it (metres) and how high it says there: { off, run, y }. */
const lineAt = (x, z, along) => { let off = 1e9, run = 0, y = 0, sum = 0; for (let n = 1; n < along.length; n += 1) { const [ax, az, ay = 0] = along[n - 1], [bx, bz, by = 0] = along[n], dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz), t = clamp(((x - ax) * dx + (z - az) * dz) / (l * l)), d = Math.hypot(x - ax - dx * t, z - az - dz * t); if (d < off) { off = d; run = sum + t * l; y = mix(ay, by, t); } sum += l; } return { off, run, y }; };
/** How far a place lies outside the edge of the lagoon (under 0: in it). */
const lagoonAt = (x, z, { at: [ax, az], wide, long = 1, turn = 0 }, seed) => { const dx = x - ax, dz = z - az, c = Math.cos(turn), s = Math.sin(turn), u = (dx * c + dz * s) / long, v = dz * c - dx * s, r = Math.hypot(u, v), a = Math.atan2(v, u); return r - wide * (1 + 0.22 * (soft(Math.cos(a) * 1.6 + 9, Math.sin(a) * 1.6 + 9, seed) - 0.5) + 0.10 * (soft(Math.cos(a) * 5 + 9, Math.sin(a) * 5 + 9, seed + 1) - 0.5)); };
/** Everything of the hollow at a place: `water`: metres outside the lagoon and its way out (under 0: in it), `dry`: off the gorge, its floor `floor`, `a`: which way from the middle of the lagoon. */
const hollowAt = (x, z, it, seed) => {
  const [lx, lz] = it.lagoon.at, a = Math.atan2(z - lz, x - lx), pool = lagoonAt(x, z, it.lagoon, seed + 21), out = lineAt(x, z, it.gate.along), gate = out.off - it.gate.half * (0.75 + 0.6 * soft(out.run / 26, 3.5, seed + 22)), way = it.gorge ? lineAt(x, z, it.gorge.along) : null, dry = way ? way.off - it.gorge.half * (0.7 + 0.7 * soft(way.run / 19, 5.5, seed + 23)) : 1e9; return { a, pool, water: Math.min(pool, gate), gate, dry, floor: way?.y ?? 0 };
};
/** How broad the ground is between water and wall there, and how steep the wall. */
const shoreOf = (it, a, pool) => { let shore = it.shore ?? 3, steep = 9; for (const [way, broad, much] of it.shores || []) shore = Math.max(shore, much * Math.exp(-((near(a - way) / broad) ** 2)) * step(30, 6, pool)); for (const { way, half, ledge = 0 } of it.falls) { const k = step(half * 2.3, half * 1.25, Math.abs(near(a - way) * (it.lagoon.wide + 4))) * step(26, 12, pool); shore = mix(shore, ledge ? ledge + 1.4 : 0.6, k); steep = mix(steep, 3.4, k); } return [shore, steep]; };
const veils = (x, z, h, it, seed, { sea }) => {
  const s = inland(x, z, it, seed), [out, deep] = it.shelf || [60, 3]; if (s < -out * 2.4) return h;
  const { high, top = 26, beach = 14 } = it, knob = ridged(x / 88, z / 88, seed + 7, 4), old = cloudy(x / 34, z / 34, seed + 8, 3);
  // The outside: a beach, a green foot, then walls with ledges that come and go, and round heads on the heights.
  let y; if (s <= 0) { y = sea - deep * clamp(-s / out) ** 0.75; y = Math.max(h, mix(y, h, step(out, out * 2.4, -s))); } else {
    const gentle = step(0.50, 0.66, soft(x / 74 + 3, z / 74, seed + 9)), foot = Math.min(s * 0.10, 1.4 + s * 0.02) + 11 * step(beach, 62, s) * (0.4 + old), t = s - beach - 26 * (cloudy(x / 46, z / 46, seed + 10, 3) - 0.5), wide = mix(13, 74, gentle), wall = 0.52 * step(12, 12 + wide * 0.45, t) + 0.48 * step(20 + wide * 0.45, 20 + wide, t);
    y = sea + foot + (high - 10) * wall + top * wall * step(30, 105, s) * (0.10 + 1.0 * knob) * (0.5 + old); }
  if (s < -it.gate.half * 5) return y; const { a, pool, water, dry, floor } = hollowAt(x, z, it, seed);
  // The hollow: its floor under water, a shore as broad as `shores` says in each direction, then a wall, sheer, with one ledge.
  const [shore, steep] = shoreOf(it, a, pool);
  const w = water, bed = sea - (it.lagoon.deep ?? 4.5) * clamp(-w / 22) ** 0.62, bank = sea + Math.min(1.5, w * 0.36) + clamp((w - 4) / 24) * 2.2 + 0.5 * (old - 0.5), rough = 5.5 * (cloudy(x / 15, z / 15, seed + 24, 3) - 0.5) + 2.6 * (soft(x / 3.7, z / 3.7, seed + 25) - 0.5), up = w - shore + rough * step(0, 5, w - shore + 2), lid = Math.max(y, sea + 2), wall = 0.60 * step(0, steep * 0.75, up) + 0.40 * step(steep * 0.75 + 4.5 * (old + 0.1), steep * 1.6 + 7 * (old + 0.1), up); let inn = w < 0 ? bed : mix(bank, lid, wall);
  let low = Math.min(y, inn); if (y < sea && w < 0) low = Math.min(y, bed);
  if (dry < 34) { const g = dry + rough * 0.5 * step(0, 4, dry), cut = floor + 0.35 * (soft(x / 5, z / 5, seed + 26) - 0.5) + clamp(dry / 30) * 2; low = Math.min(low, mix(cut, Math.max(low, cut), step(0, 9, g))); }
  // A river on the heights, from its spring to the edge where it falls: the bed is cut to the height it says.
  for (const { way, half, lip, river, ledge = 0 } of it.falls) { const r = lineAt(x, z, river), k = r.off - half * (0.8 + 0.5 * soft(r.run / 13, way, seed + 27)); if (k > 30) continue; if (pool < (ledge ? ledge : 0) + 2.2) continue; const at = lip + r.y, bed_ = at - 1.1 * step(0.5, -2.5, k); low = mix(bed_ + 0.4 * step(0, 3, k), low, step(0.4, 28, k) * 0.75 + 0.25 * step(0.4, 9, k)); }
  return low;
};
export const VEIL_LAND = { veils };
export const VEIL_WHERE = {
  /** In the lagoon. */ lagoon: (x, z, it, seed) => step(2, -2, hollowAt(x, z, it, seed).pool),
  /** In the gorge one walks in through: a tree there would take its light. */ gorge: (x, z, it, seed) => step(11, 7, hollowAt(x, z, it, seed).dry),
  /** In the hollow and on its shores: near its water. */ hollow: (x, z, it, seed) => { const { water, dry } = hollowAt(x, z, it, seed); return step(26, 8, Math.min(water, dry)); },
  /** At the foot of a wall that stands close to the water: no sand there. */ foot: (x, z, it, seed) => { const { a, pool, water } = hollowAt(x, z, it, seed); return step(11, 6, shoreOf(it, a, pool)[0]) * step(16, 11, water) * step(-5, -1, water) * step(4, 22, inland(x, z, it, seed)); },
  /** Walls that always are wet, beside where a river falls. */ wet: (x, z, it, seed) => { const { a, pool } = hollowAt(x, z, it, seed); let k = 0; if (pool > 30) return 0; for (const { way, half } of it.falls) k = Math.max(k, step(half * 2.6, half * 0.9, Math.abs(near(a - way)) * it.lagoon.wide)); return k; },
};
/** A point on the shore of the lagoon: which way from its middle, metres outside the water. */
export const shoreAt = (it, way, seed, off = 2.4) => { const [lx, lz] = it.lagoon.at, c = Math.cos(way), s = Math.sin(way); let r = it.lagoon.wide * 0.5; while (lagoonAt(lx + c * r, lz + s * r, it.lagoon, seed + 21) < off && r < 300) r += 0.25; return [lx + c * r, lz + s * r]; };
/** Where the edge is that a river falls from, how it faces and where its water comes to: { at: [x, z] (over the foot), turn (degrees; it faces inwards), lip }. `into`: metres in from the wall. */
export const fallAt = (it, n, seed, into = 0) => { const { way, lip } = it.falls[n], [lx, lz] = it.lagoon.at, c = Math.cos(way), s = Math.sin(way); let r = it.lagoon.wide * 0.5; while (lagoonAt(lx + c * r, lz + s * r, it.lagoon, seed + 21) < 0 && r < 300) r += 0.25; return { at: [lx + c * (r - into), lz + s * (r - into)], r, lip, turn: (Math.atan2(-c, s) * 180) / Math.PI }; };
