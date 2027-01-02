/*! Open Historia — made worlds: how high the land lies and what colour it has © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure: a world's description in (worlds.js), heights and colours out. The same sums run in the page and in the worker. Metres, x east and z south.
import { createCity } from "./city.js";
import { clamp, cloudy, hash, mix, ridged, rgb, soft, step } from "./noise.js";
import { createTreads, ISLE_LAND, ISLE_WHERE } from "./landIsles.js";
import { PEAK_LAND, PEAK_WHERE, trailAt } from "./landPeaks.js";
import { HOLLOW_LAND, HOLLOW_WHERE } from "./landHollow.js";
import { SPIRAL_LAND, SPIRAL_WHERE } from "./landSpiral.js";
import { VEIL_LAND, VEIL_WHERE } from "./landVeils.js";
import { WILD_LAND, WILD_WHERE } from "./landWild.js";
import { createTowns, islandOf, REACH } from "./towns.js";

// Things that stand here and there: one in each square of `every` metres that has any. Calls back with how far from its middle (0 to 1, more is outside), its luck, and how large it is.
const each = (x, z, { every, wide, chance = 1, rough = 0 }, seed, tell, most = 1.6) => {
  const X = x / every, Z = z / every, i = Math.floor(X), j = Math.floor(Z), wave = rough ? (soft(x / (wide[1] * 0.55), z / (wide[1] * 0.55), seed + 3) - 0.5) * rough + (soft(x / (wide[1] * 0.2), z / (wide[1] * 0.2), seed + 4) - 0.5) * rough * 0.4 : 0;
  for (let a = i - 1; a <= i + 1; a += 1) for (let b = j - 1; b <= j + 1; b += 1) {
    if (hash(a, b, seed) > chance) continue; const luck = hash(a, b, seed + 1), r = mix(wide[0], wide[1], luck * luck), px = (a + 0.2 + 0.6 * hash(a, b, seed + 5)) * every, pz = (b + 0.2 + 0.6 * hash(a, b, seed + 6)) * every, d = Math.hypot(x - px, z - pz) / r + wave;
    if (d < most) tell(d, hash(a, b, seed + 2), r, luck, x - px, z - pz);
  }
};
/** How deep inside a crack a place is: 0 outside, 1 on its floor. */
const crackAt = (x, z, { from: [ax, az], to: [bx, bz], wide }, seed) => { const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz), u = ((x - ax) * dx + (z - az) * dz) / l; if (u < 0 || u > l) return 0; const v = ((z - az) * dx - (x - ax) * dz) / l; if (Math.abs(v) > wide * 6) return 0; const bend = (soft(u / (wide * 6), 1.5, seed) - 0.5) * wide * 7 + (soft(u / (wide * 1.3), 4.5, seed) - 0.5) * wide * 1.6, half = wide * 0.5 * Math.sin((Math.PI * u) / l) ** 0.5 * (0.7 + 0.7 * soft(u / (wide * 2), 8.5, seed)); return half < 0.3 ? 0 : step(half, half * 0.45, Math.abs(v - bend)); };
/** A hole with steep walls and a level floor: how far out a place is from its middle, where 1 is the edge. (Its edge is broken off unevenly, but never wider than `wide`.) */
const pitAt = (x, z, { at: [a, b], wide }, seed) => { const d = Math.hypot(x - a, z - b); if (d > wide * 3) return 3; const c = (x - a) / (d || 1), s = (z - b) / (d || 1); return d / (wide * (1 - 0.10 * soft(c * 2.6 + 9, s * 2.6 + 9, seed) - 0.05 * soft(c * 9 + 30, s * 9 + 30, seed + 1))); };
const WHERE = { /* (In such a hole, its walls and its floor.) */ pit: (x, z, it, seed) => step(1.03, 0.97, pitAt(x, z, it, seed)), ...ISLE_WHERE, ...WILD_WHERE, ...PEAK_WHERE, ...VEIL_WHERE, ...SPIRAL_WHERE, ...HOLLOW_WHERE };
/** What land can be shaped with. Each takes how high the land lies so far and gives it back changed. */
export const SHAPES = {
  /** Soft ups and downs. */
  rolling: (x, z, h, { high, wide, turns = 4 }, seed) => h + (cloudy(x / wide, z / wide, seed, turns) - 0.5) * 2 * high,
  /** Sharp mountain ridges, in some places (`some`: 0 none to 1 all over). */
  ridges: (x, z, h, { high, wide, some = 0.5, turns = 5 }, seed) => { const where = step(1 - some - 0.18, 1 - some + 0.18, soft(x / (wide * 3.1), z / (wide * 3.1), seed + 9)); return where <= 0 ? h : h + where * high * ridged(x / wide, z / wide, seed, turns); },
  /** Islands with beaches and green hills. */
  islands: (x, z, h, it, seed, { sea }) => { let top = h; each(x, z, { rough: 0.5, ...it }, seed, (d, luck, r) => { if (d > 1.5) return; const high = mix(it.high[0], it.high[1], luck * luck), shore = d < 0.86 ? mix(1.6, 0.25, step(0.62, 0.86, d)) : mix(0.25, h - sea, step(0.86, 1.5, d)), hills = d < 0.8 ? high * step(0.82, 0.12, d) * (0.35 + 0.95 * ridged(x / (r * 0.7), z / (r * 0.7), seed + 7, 4)) : 0; top = Math.max(top, sea + shore + hills); }); return top; },
  /** Tall rocks with steep sides and round heads. */
  stacks: (x, z, h, it, seed) => { let top = h; const where = step(0.42, 0.62, soft(x / (it.every * 5), z / (it.every * 5), seed + 8)); if (where <= 0) return h; each(x, z, { rough: 0.45, ...it }, seed, (d, luck) => { if (d > 1.25) return; const high = mix(it.high[0], it.high[1], luck) * where, side = 0.24 * step(1.2, 0.9, d) + 0.76 * step(0.98, 0.74, d), head = 1 - 0.26 * clamp(d) ** 2; top = Math.max(top, h + high * side * head * (0.9 + 0.2 * soft(x / 9, z / 9, seed + 11))); }); return top; },
  /** Deep water kept open along a winding way from north to south: `half` as wide, `edge` until all is as it was, `deep`: how high its bed lies at the most; it winds `bend` metres to either side, once in 6.28 times `long`. */
  seaway: (x, z, h, { half, edge, deep, bend, long }) => { const off = Math.abs(x - bend * Math.sin(z / long)); return off > half + edge ? h : mix(Math.min(h, deep), h, step(half, half + edge, off)); },
  /** Table mountains with ledges. */
  mesas: (x, z, h, it, seed) => { const v = cloudy(x / it.wide, z / it.wide, seed, 4), ledges = it.ledges || 3; let up = 0; for (let n = 0; n < ledges; n += 1) up += step(it.from + n * 0.035, it.from + 0.014 + n * 0.035, v + 0.012 * soft(x / 14, z / 14, seed + 2)) / ledges; return h + up * it.high; },
  /** One long crack, jagged: `from` and `to` [x, z], how `wide` and `deep`. */
  crack: (x, z, h, it, seed) => h - it.deep * crackAt(x, z, it, seed),
  /** Rings with a floor sunk in; some fresh, some worn away. `floor`: how much of the depth it is flat below; `peak`: a hill in the middle of those so wide. */
  craters: (x, z, h, it, seed) => { let out = h; each(x, z, { rough: 0.12, ...it }, seed, (far, luck, r) => { const d = Math.max(0, far), deep = r * (it.deep || 0.22) * (it.worn ? mix(1 - it.worn, 1, luck) : 1), edge = deep * 0.30; let wall = d < 1 ? -deep * (1 - d ** 2.6) + edge * step(0.72, 1, d) : edge * (step(1.6, 1, d) * 0.45 + 0.55 * step(1.18, 1, d)); if (d < 1 && it.floor) { const low = -deep * it.floor, k = step(low - deep * 0.10, low + deep * 0.14, wall); wall = mix(low + deep * 0.05 * (soft(x / (r * 0.12), z / (r * 0.12), seed + 21) - 0.5), wall, k); } if (it.peak && r > it.peak && d < 0.3) wall += deep * 0.5 * step(0.27, 0.0, d) * (0.4 + ridged(x / (r * 0.16), z / (r * 0.16), seed + 22, 3)); out += wall; }); return out; },
  /** Long crests of sand, steep on one side. */
  dunes: (x, z, h, { high, wide, way = 0.6 }, seed) => { const u = (x * Math.cos(way) + z * Math.sin(way)) / wide + (cloudy(x / (wide * 3), z / (wide * 3), seed, 3) - 0.5) * 3.2, t = u - Math.floor(u), crest = t < 0.72 ? step(0, 0.72, t) : 1 - step(0.72, 1, t); return h + high * crest * (0.35 + 0.9 * soft(x / (wide * 2.2), z / (wide * 2.2), seed + 5)); },
  /** Deep winding valleys. */
  canyons: (x, z, h, { deep, wide, broad = 0.07 }, seed) => { const v = Math.abs(cloudy(x / wide, z / wide, seed, 3) - 0.5); return h - deep * step(broad, broad * 0.45, v) * (0.8 + 0.2 * step(broad * 0.6, 0, v)); },
  /** One hole at `at` [x, z], so `wide` from its middle and so `deep`, its edge at the height `y`, level for `rim` metres round it. */
  pit: (x, z, h, it, seed) => { const d = Math.hypot(x - it.at[0], z - it.at[1]); if (d > it.wide + it.rim) return h; const t = pitAt(x, z, it, seed), flat = mix(it.y, h, step(it.wide + it.rim * 0.3, it.wide + it.rim, d)); return t >= 1 ? flat : flat - it.deep * step(1, 0.84, t) + 0.5 * (soft(x / 3, z / 3, seed + 2) - 0.5) * step(1, 0.84, t); },
  ...WILD_LAND, ...ISLE_LAND, ...PEAK_LAND, ...VEIL_LAND, ...SPIRAL_LAND, ...HOLLOW_LAND,
};

export const createLand = (say) => {
  const sea = say.sea?.at ?? -1e4, seed = say.seed, towns = createTowns(say.towns, seed), shapes = say.land.map((one, n) => [SHAPES[one.shape], one, seed + 101 * (n + 1)]), tell = { sea };
  const wild = (x, z) => { let h = say.base; for (const [shape, one, own] of shapes) h = shape(x, z, h, one, own, tell); return h; };
  // (Where something is put down that needs level ground, `finds` with `flat`: so many metres round it.)
  const level = (say.finds || []).filter((one) => one.flat).map((one) => ({ x: one.at[0], z: one.at[1], r: one.flat, h: wild(...one.at) }));
  const waves = (x, z) => ({ slow: soft(x / 74, z / 74, 1), mid: soft(x / 23, z / 23, 2), fine: soft(x / 7, z / 7, 3) });
  /** How high the land lies there. */
  const height = (x, z) => {
    let h = wild(x, z); for (const one of level) { const d = Math.hypot(x - one.x, z - one.z); if (d < one.r * 1.9) h = mix(h, one.h, step(one.r * 1.9, one.r, d)); } if (!say.towns) return h;
    for (const town of towns.near(x, z, REACH + 90)) { const lx = x - town.x, lz = z - town.z, d = Math.hypot(lx, lz), keep = step(REACH + 80, REACH - 30, d); if (keep <= 0) continue; const wave = waves(lx, lz), floor = say.base - 0.4 - 1.5 * (soft(lx / 48, lz / 48, 4) - 0.5) - 0.7 * (wave.mid - 0.5) - 2.6 * step(0.56, 0.74, soft(lx / 90, lz / 90, 5)) * step(150, 220, d); h = mix(h, islandOf(town, lx, lz, floor, sea, wave), keep); }
    if (h > sea - 2) for (const way of towns.linksNear(x, z, 22)) { const d = way.off(x, z); h = Math.min(h, mix(sea - 2.2, h, step(6, 22, d))); }
    return h;
  };
  // Colours: each row of `ground` covers what lies under it where it may (`above` and `below` the sea's height, `steep`, `flat`: [where there is none of it, where all of it]; `patch`: [how wide, from, to] of noise), softly.
  const kinds = say.skins || ["sand", "grass", "rock", "gravel"], rows = say.ground.map((one, n) => ({ ...one, laid: Math.max(0, kinds.indexOf(one.skin ?? (one.steep ? "rock" : "sand"))), a: rgb(one.colours[0]), b: rgb(one.colours[1] || one.colours[0]), own_: one.own ?? 0, own: seed + 900 + n * 7, base: Number.isFinite(sea) && sea > -1e3 ? sea : 0 }));
  const paint = (x, z, y, up, out, at = 0, laid = null) => {
    let r = 0, g = 0, b = 0; if (laid) laid.fill(0); const jag = (soft(x / 5.5, z / 5.5, seed + 77) - 0.5);
    for (const one of rows) {
      let much = one.much ?? 1; const tall = y - one.base + jag * (one.jag ?? 1.2); if (one.above) much *= step(one.above[0], one.above[1], tall); if (one.below) much *= step(one.below[0], one.below[1], tall); if (one.steep) much *= step(one.steep[0], one.steep[1], 1 - up + jag * 0.08); if (one.flat) much *= step(one.flat[0], one.flat[1], 1 - up + jag * 0.08);
      if (one.patch && much > 0) { const [wide, from, to] = one.patch; much *= step(from, to, cloudy(x / wide, z / wide, one.own, 3)); } if (much <= 0) continue;
      // (`within`: only inside the crack that is so many-th in `land`. `rays`: [which craters in `land`, how far out in their own widths, how many of them are fresh]: what they threw out, in bright spokes.)
      if (one.within !== undefined) much *= step(0.05, 0.45, crackAt(x, z, say.land[one.within], seed + 101 * (one.within + 1)));
      // (`streak`: [x, z, which way in radians, how long, how wide]: what blew out of one place and fell along the wind.)
      if (one.streak) { const [a, b, way, long, wide] = one.streak, u = (x - a) * Math.sin(way) - (z - b) * Math.cos(way), v = (x - a) * Math.cos(way) + (z - b) * Math.sin(way), t = u / long, w = wide * (0.35 + 1.5 * clamp(t)); much *= t < -0.1 || t > 1 ? 0 : step(w, w * 0.3, Math.abs(v + (soft(x / 60, z / 60, seed + 3) - 0.5) * w)) * step(-0.1, 0.05, t) * step(1, 0.35, t); if (much <= 0) continue; }
      if (one.where) much *= WHERE[one.where[1]](x, z, one.where[2] ? { ...say.land[one.where[0]], ...one.where[2] } : say.land[one.where[0]], seed + 101 * (one.where[0] + 1));
      if (one.rays && much > 0) { const [of, reach, some] = one.rays; let lit = 0; each(x, z, { ...say.land[of], rough: 0 }, seed + 101 * (of + 1), (d, luck, r, _, dx, dz) => { if (luck < 1 - some) return; const l = Math.hypot(dx, dz) || 1, a = dx / l, b = dz / l, spoke = step(0.44, 0.80, soft(a * 4.5 + 20, b * 4.5 + 20, seed + r) + 0.3 * (soft(a * 13 + 40, b * 13 + 40, seed + 1) - 0.5)), near = step(1.9, 0.9, d); lit = Math.max(lit, near * 0.9, spoke * step(reach, 1, d) * (0.55 + 0.6 * soft(x / (r * 0.3), z / (r * 0.3), seed + 3))); }, reach); much *= Math.min(1, lit); } if (much <= 0) continue;
      const t = one.strata ? soft((y + jag * 2.2 + 4 * soft(x / 90, z / 90, one.own + 1)) / one.strata, 3.7, one.own) * 1.3 - 0.15 : one.bands ? 0.5 + 0.5 * Math.sin((y + jag * 2.2 + 3 * soft(x / 60, z / 60, one.own + 1)) / one.bands) : cloudy(x / (one.wide || 26), z / (one.wide || 26), one.own + 2, 3), k = clamp((t - 0.5) * 1.7 + 0.5);
      r = mix(r, mix(one.a[0], one.b[0], k), much); g = mix(g, mix(one.a[1], one.b[1], k), much); b = mix(b, mix(one.a[2], one.b[2], k), much); if (laid) { for (let n = 0; n < 4; n += 1) laid[n] *= 1 - much; laid[one.laid] += much; laid[4] = mix(laid[4], one.own_, much); }
    }
    out[at] = r; out[at + 1] = g; out[at + 2] = b;
  };
  /** How far outside what is paved or stands on stilts (under 0: on it). */
  const city = say.city ? createCity(say.city, seed) : null, besides = (x, z) => { if (city) return city.besides(x, z); let off = 1e9; if (!say.towns) return off; for (const town of towns.near(x, z, REACH + 20)) { const lx = x - town.x, lz = z - town.z; for (const one of town.paved) off = Math.min(off, one(lx, lz)); for (const one of town.high) off = Math.min(off, one(lx, lz)); } for (const way of towns.linksNear(x, z, 12)) off = Math.min(off, way.off(x, z) - say.towns.bridge); return off; };
  /** How far he is off a trodden way (`trail` of `land`), under 0 on it: nothing grows there. */
  const ways = say.land.filter((one) => one.shape === "trail"), trodden = (x, z) => ways.reduce((least, one) => Math.min(least, trailAt(x, z, one).off - (one.half ?? 1.1)), 1e9);
  /** Whether something with level ground of its own is put down there. */
  const taken = (x, z) => level.some((one) => Math.hypot(x - one.x, z - one.z) < one.r);
  /** How much of a shape's own part lies there (landWild.js WILD_WHERE): the `n`-th of `land`. */
  const where = (n, what, x, z) => WHERE[what](x, z, say.land[n], seed + 101 * (n + 1));
  /** Floors one stands on that are no land (landIsles.js `treads`): how high, or -Infinity. */
  const tread = createTreads(say.treads);
  return { say, sea, seed, towns, height, paint, besides, trodden, taken, where, city, tread };
};
