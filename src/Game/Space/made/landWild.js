/*! Open Historia — made worlds: more shapes of land, for worlds where nobody lives © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For land.js, which lays them over each other with its own. Pure: how high the land lies so far goes in, changed it comes out. Metres.
import { clamp, cloudy, hash, mix, ridged, soft, step } from "./noise.js";
import { outAt, pools } from "./onGlobe.js";

// One in each square of `every` metres that has any: calls back with how far off its middle is, which way, how wide it is and its luck.
const each = (x, z, { every, wide, chance = 1 }, seed, tell, most = 1.6) => { const i = Math.floor(x / every), j = Math.floor(z / every); for (let a = i - 1; a <= i + 1; a += 1) for (let b = j - 1; b <= j + 1; b += 1) { if (hash(a, b, seed) > chance) continue; const luck = hash(a, b, seed + 1), r = mix(wide[0], wide[1], luck), dx = x - (a + 0.25 + 0.5 * hash(a, b, seed + 5)) * every, dz = z - (b + 0.25 + 0.5 * hash(a, b, seed + 6)) * every, d = Math.hypot(dx, dz) / r; if (d < most) tell(d, dx, dz, r, luck); } };
/** How far a place lies along and across a direction, bent a little. `way` in radians. */
const along = (x, z, way, bend, seed) => { const c = Math.cos(way), s = Math.sin(way), k = (soft(x / (bend * 3), z / (bend * 3), seed + 31) - 0.5) * bend; return [x * s - z * c + k * 0.4, x * c + z * s + k]; };
/** Between the pieces a ground is broken into: how far off the nearest border is, in metres, and the number of the piece. */
const pieceAt = (x, z, wide, seed, loose = 0.72) => {
  const k = wide * 0.16, X = (x + (soft(x / (wide * 0.8), z / (wide * 0.8), seed + 1) - 0.5) * k * 2) / wide, Z = (z + (soft(x / (wide * 0.8), z / (wide * 0.8), seed + 2) - 0.5) * k * 2) / wide, i = Math.floor(X), j = Math.floor(Z); let best = 9, second = 9, who = 0;
  for (let a = i - 1; a <= i + 1; a += 1) for (let b = j - 1; b <= j + 1; b += 1) { const d = Math.hypot(a + 0.5 + loose * (hash(a, b, seed + 3) - 0.5) - X, b + 0.5 + loose * (hash(a, b, seed + 4) - 0.5) - Z); if (d < best) { second = best; best = d; who = hash(a, b, seed + 7); } else if (d < second) second = d; }
  return [(second - best) * wide * 0.6, who];
};
const cone = (d, a, r, luck, it, seed) => { const mouth = it.mouth ?? 0.16, high = r * (it.steep ?? 0.42), gully = 1 - 0.16 * ridged(Math.cos(a) * 5 + 20, Math.sin(a) * 5 + 20 + d, seed + luck * 90, 3) * step(mouth, mouth + 0.25, d) * step(1.15, 0.7, d); if (d < mouth) return high * mix((1 - mouth) ** 1.7 * 0.62, (1 - mouth) ** 1.7, step(0.35, 0.96, d / mouth)); return high * Math.max(0, 1 - d) ** 1.7 * gully; };
const veinAt = (x, z, it, seed) => { let most = 0, dip = 0; for (let n = 0; n < (it.nets ?? 2); n += 1) { const w = it.wide * (n ? 0.62 : 1), v = Math.abs(cloudy(x / w + n * 9, z / w, seed + n * 13, 2) - 0.5) * w * 2.2, half = it.half * (0.6 + 0.8 * soft(x / (w * 0.7), z / (w * 0.7), seed + 5)); const t = v / half; if (t < 2.4) { const up = step(2.4, 1.0, t) * step(0.0, 0.75, t); if (up > most) most = up; dip = Math.max(dip, step(0.62, 0.12, t)); } } return [most, dip]; };

// How far from the middle of the nearest rift a place is, against how wide that is there (1 at its edge), how wide, and which plate it is on.
const riftAt = (x, z, { wide, half, some = 0.55, aside = null }, seed) => { const a = (soft(x / (wide * 0.42), z / (wide * 0.42), seed + 21) - 0.5) * wide * 0.36 + (soft(x / (wide * 0.11), z / (wide * 0.11), seed + 23) - 0.5) * wide * 0.10, b = (soft(x / (wide * 0.42), z / (wide * 0.42), seed + 22) - 0.5) * wide * 0.36 + (soft(x / (wide * 0.11), z / (wide * 0.11), seed + 24) - 0.5) * wide * 0.10, [off, who] = pieceAt(x + a, z + b, wide, seed, 0.46), open = half * step(1 - some - 0.10, 1 - some + 0.30, soft(x / (wide * 1.3), z / (wide * 1.3), seed + 25)) * (0.55 + 0.75 * soft(x / (wide * 0.3), z / (wide * 0.3), seed + 26)) * (aside ? step(1.15, 2.2, riftAt(x, z, aside, aside.seed)[0]) : 1); return [open < 0.5 ? 9 : off / open, open, who, off]; };

export const WILD_LAND = {
  /** A crust that broke into thick plates and drifted apart: rifts up to twice `half` metres wide and `deep` metres deep between them, their edges a little raised, each plate `odd` metres higher or lower than the next. `some`: how many of the borders are open; `aside`: the row of other, wider ones (with its `seed`) that these keep away from. */
  rifts: (x, z, h, it, seed) => { const [t, open, who, off] = riftAt(x, z, it, seed), much = Math.min(1, open / it.half), up = h + (who - 0.5) * 2 * it.odd * step(0, it.wide * 0.16, off); return t > 3 ? up : up + 0.16 * it.deep * much * step(3, 1.1, t) - it.deep * (0.45 + 0.55 * much) * step(1.06, 0.42, t); },
  /** Lakes of lava where the map of the world has them (onGlobe.js). */
  pools,
  /** Mountains of fire with a mouth on top. `steep`: how high against how wide; `mouth`: how wide that is, of the whole. */
  cones: (x, z, h, it, seed) => { let up = 0; each(x, z, it, seed, (d, dx, dz, r, luck) => { const a = Math.atan2(dz, dx), e = d * (1 + 0.10 * (soft(Math.cos(a) * 2 + 9, Math.sin(a) * 2 + 9, seed + luck * 70) - 0.5)); if (e < 1) up = Math.max(up, cone(e, a, r, luck, it, seed)); }, 1.2); return h + up; },
  /** Tongues of lava that came to rest over one another, each with a broken wall `high` metres tall. */
  flows: (x, z, h, { high, wide, many = 3 }, seed) => { let up = 0; for (let n = 0; n < many; n += 1) { const w = wide * (1 - n * 0.22), v = cloudy(x / w + n * 5.3, z / w, seed + n * 11, 3) + 0.013 * (soft(x / 7, z / 7, seed + 40 + n) - 0.5) + 0.005 * (soft(x / 2.6, z / 2.6, seed + 50) - 0.5), edge = 0.505 + n * 0.028; up += step(edge, edge + 0.017, v) * (0.82 + 0.35 * step(edge + 0.07, edge + 0.01, v)); } return h + (up / many) * high * 1.6; },
  /** Rock that stands in tilted sheets: a long gentle back, then a sheer front. `way` in radians. */
  blades: (x, z, h, { high, wide, long = 4, way = 0.7, some = 0.6, lean = 0.80 }, seed) => { const [u, v] = along(x, z, way, wide * 1.4, seed), row = Math.floor(v / wide), t = v / wide - row, cut = soft(u / (wide * long) + row * 3.7, row + 0.5, seed + 3), tall = step(1 - some, 1 - some + 0.22, cut) * (0.45 + 0.75 * hash(row, 5, seed)) * (0.72 + 0.42 * ridged(u / (wide * 0.9) + row * 5, row + 0.5, seed + 9, 3)); return h + high * tall * (t < lean ? (t / lean) ** 1.5 : 1 - step(lean, 1, t)); },
  /** Long backs of soft rock that the wind has left between its furrows. `some`: how much of it is left (0.5: half). */
  yardangs: (x, z, h, { high, wide, long = 5, way = 0.7, some = 0.5 }, seed) => { const [u, v] = along(x, z, way, wide * 1.2, seed), n = cloudy(u / (wide * long), v / wide, seed, 3), top = step(1 - some, 1.085 - some, n); return h + high * top * (0.55 + 0.6 * soft(u / (wide * long * 1.4), v / (wide * 2), seed + 4)) * (1 - 0.18 * ridged(u / (wide * 0.7), v / (wide * 0.22), seed + 6, 2)); },
  /** Cracks beside each other, as in a glacier that bends. `some`: in how much of the land. */
  crevasses: (x, z, h, { deep, wide, long = 7, way = 0.4, some = 0.4, half = 0.10 }, seed) => { const where = step(1 - some, 1 - some + 0.12, soft(x / (wide * 9), z / (wide * 9), seed + 8)); if (where <= 0) return h; const [u, v] = along(x, z, way, wide * 1.1, seed), row = Math.floor(v / wide), t = Math.abs(v / wide - row - 0.5), n = soft(u / (wide * long * 0.35) + row * 7.3, row + 0.5, seed + 3), gap = half * step(0.36, 0.66, n) * where; return gap < 0.004 ? h : h - deep * step(0.004, half * 0.62, gap) * step(gap, gap * 0.12, t) * (0.6 + 0.4 * hash(row, 2, seed)); },
  /** Pairs of long low ridges with a furrow between them, as where a shell of ice has cracked and healed over and over. */
  veins: (x, z, h, it, seed) => { const [up, dip] = veinAt(x, z, it, seed); return h + it.high * (up - 0.75 * dip * (it.dip ?? 1)); },
  /** Broken into flat pieces: `rim` metres pushed up where they meet (under 0: open cracks), each lying up to `odd` metres higher or lower than the next. */
  pieces: (x, z, h, { wide, rim = 0.3, edge = 0.9, odd = 0, slope = 0.6 }, seed) => { const [off, who] = pieceAt(x, z, wide, seed); return h + rim * step(edge, edge * 0.12, off) + (who - 0.5) * 2 * odd * step(0, slope, off); },
  /** Hills with round tops and broad valleys between them. */
  downs: (x, z, h, { high, wide }, seed) => { const v = cloudy(x / wide, z / wide, seed, 5); return h + high * step(0.36, 0.74, v) ** 1.25; },
  /** The land falls away towards one side, until it lies `deep` metres lower: a coast. */
  coast: (x, z, h, { deep, wide, way = 0, off = 0 }, seed) => { const v = x * Math.sin(way) - z * Math.cos(way) + (cloudy(x / (wide * 1.6), z / (wide * 1.6), seed, 4) - 0.5) * wide * 2.6 - off; return h - deep * step(0, wide, v); },
  /** A great winding gorge whose walls go down in `ledges` steps, each a cliff with a sloping shelf below it, and pieces of the plain left standing in it. `broad`: how much of the land it takes. */
  gorge: (x, z, h, { deep, wide, broad = 0.12, ledges = 4, left = 0.4 }, seed) => {
    const v = Math.abs(cloudy(x / wide, z / wide, seed, 2) - 0.5) + 0.035 * (cloudy(x / 210, z / 210, seed + 3, 3) - 0.5), t = clamp((broad - v) / (broad * 0.72)) * (1 - left * 2.4 * clamp((cloudy(x / (wide * 0.27), z / (wide * 0.27), seed + 6, 2) - 0.54) / 0.10)); if (t <= 0) return h;
    const at = Math.min(t, 0.9999) * ledges, n = Math.floor(at), f = at - n, k = f < 0.42 ? (0.80 * f) / 0.42 : 0.80 + (0.20 * (f - 0.42)) / 0.58; return h - (deep * (n + k)) / ledges;
  },
  /** Bands of long ridges and furrows beside each other, each band laid across the older ones in a way of its own, as in a shell of ice that was pulled apart again and again. `some`: how much of the land has any. */
  furrows: (x, z, h, { high, wide, many = 3, some = 0.6 }, seed) => { let up = 0.25; for (let n = 0; n < many; n += 1) { const far = wide * 11, on = step(1 - some, 1.05 - some, cloudy(x / far + n * 7.7, z / far, seed + n * 17, 2)); if (on <= 0) continue; const [u, v] = along(x, z, (seed % 7) + n * 1.13, wide * 2.2, seed + n), row = Math.floor(v / wide), t = v / wide - row, k = 0.45 + 0.75 * hash(row, n, seed + 4), next = 0.45 + 0.75 * hash(row + 1, n, seed + 4), ridge = t < 0.5 ? k * step(0.5, 0.06, t) : next * step(0.5, 0.94, t); up = mix(up, ridge * (0.7 + 0.5 * soft(u / (wide * 5), v / (wide * 5), seed + 6)), on); } return h + high * up; },
  /** Walls in rings round one place that was struck so hard that all the land round it rippled: `at` [x, z], the first `from` metres from it, the last `to`, one every `every`. */
  ripples: (x, z, h, { at, from, to, every, high }, seed) => { const d = Math.hypot(x - at[0], z - at[1]) + (cloudy(x / 520, z / 520, seed, 3) - 0.5) * every * 1.1, k = (d - from) / every, n = Math.floor(k), t = k - n; if (d < from - every || d > to) return h; const wall = t < 0.70 ? step(0.20, 0.70, t) ** 1.4 : step(0.90, 0.70, t); return h + high * wall * step(to, to * 0.6, d) * (0.55 + 0.7 * soft(x / 300, z / 300, seed + n)); },
  /** Round and flat as pancakes, where thick lava welled up and stood: steep all round, level on top with a small dip in the middle, some grown over their neighbours. `high`: of the largest. */
  pancakes: (x, z, h, it, seed) => { let up = 0; each(x, z, it, seed, (d, dx, dz, r, luck) => { const e = d * (1 + 0.05 * (soft(dx / (r * 0.3) + 9, dz / (r * 0.3) + 9, seed + luck * 70) - 0.5)); if (e < 1) up = Math.max(up, it.high * (r / it.wide[1]) * (0.88 * step(1, 0.80, e) + 0.12 * step(0.80, 0.5, e) - 0.14 * step(0.14, 0.05, e))); }, 1); return h + up; },
  /** Small hills that boiled up, with a sunken top. */
  blisters: (x, z, h, it, seed) => { let up = 0; each(x, z, it, seed, (d, dx, dz, r) => { if (d < 1) up = Math.max(up, r * (it.steep ?? 0.5) * (step(1, 0.45, d) - 0.45 * step(0.42, 0.1, d))); }, 1); return h + up; },
};
/** Where a colour may lie that belongs to a shape: `where: [so many-th in `land`, what of it]` of a row of `ground`. From 0 to 1. */
export const WILD_WHERE = {
  /** On the floor of a mountain's mouth. */
  mouth: (x, z, it, seed) => { let k = 0; each(x, z, it, seed, (d) => { k = Math.max(k, step((it.mouth ?? 0.16) * 0.8, (it.mouth ?? 0.16) * 0.3, d)); }, 1); return k; },
  /** All over a mountain, most at its top. */
  cone: (x, z, it, seed) => { let k = 0; each(x, z, it, seed, (d) => { k = Math.max(k, clamp(1.15 - d)); }, 1.2); return k; },
  /** Down its sides, in tongues. */
  runs: (x, z, it, seed) => { let k = 0; each(x, z, it, seed, (d, dx, dz, r, luck) => { const a = Math.atan2(dz, dx) + 0.55 * (cloudy(x / (r * 0.34), z / (r * 0.34), seed + 9, 3) - 0.5), v = 1 - Math.abs(soft(Math.cos(a) * 4.2 + 20 + d * 0.9, Math.sin(a) * 4.2 + 20, seed + luck * 90 + 5) - 0.5) * 2 + 0.05 * (soft(x / 11, z / 11, seed + 6) - 0.5), some = soft(Math.cos(a) * 1.6 + 9, Math.sin(a) * 1.6 + 9 + d * 1.2, seed + luck * 50 + 8), thin = mix(0.045, 0.10, clamp(d)); k = Math.max(k, step(1 - thin, 1 - thin * 0.45, v) * step(0.42, 0.56, some) * step(1.15, 0.6, d) * step(0.08, 0.16, d)); }, 1.3); return k; },
  vein: (x, z, it, seed) => { const [up, dip] = veinAt(x, z, it, seed); return clamp(up * 0.8 + dip); },
  /** Down in the rifts of `rifts`: on their floors, and up their walls. */
  floor: (x, z, it, seed) => { const [t] = riftAt(x, z, it, seed); return step(it.from ?? 0.66, it.to ?? 0.30, t); },
  walls: (x, z, it, seed) => { const [t] = riftAt(x, z, it, seed); return step(1.15, 0.62, t); },
  /** Where two pieces meet. */
  seam: (x, z, it, seed) => step((it.edge ?? 0.9) * 1.3, (it.edge ?? 0.9) * 0.2, pieceAt(x, z, it.wide, seed)[0]),
  /** Below a coast: how far down he is. */
  below: (x, z, { wide, way = 0, off = 0 }, seed) => step(wide * 0.2, wide * 0.8, x * Math.sin(way) - z * Math.cos(way) + (cloudy(x / (wide * 1.6), z / (wide * 1.6), seed, 4) - 0.5) * wide * 2.6 - off),
  /** Down in a crack of `crevasses`. */
  gap: (x, z, it, seed) => step(0.30, 0.75, -WILD_LAND.crevasses(x, z, 0, it, seed) / it.deep),
  /** Each piece for itself. */
  piece: (x, z, it, seed) => pieceAt(x, z, it.wide, seed)[1],
};
