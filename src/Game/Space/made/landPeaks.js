/*! Open Historia — made worlds: a mountain of fire that stands alone in the sea © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For land.js, beside landIsles.js: shapes that lie at a place of their own (`at`: [x, z]), so high that one sees them from everywhere on their island. Pure; metres.
import { clamp, cloudy, mix, ridged, soft, step } from "./noise.js";

const TURN = Math.PI * 2, near = (a) => a - TURN * Math.round(a / TURN);
// ---- Mountain of fire: how it goes down from its mouth to the sea ----
const slope = (it, d) => it.high * Math.max(0, 1 - d) ** (it.hollow ?? 1.55);
/** Which way a river of fire lies, so far from the middle: it winds, and one that leaves another begins in it. */
const wayOf = (it, n, r, seed) => { const one = it.runs[n], own = (soft(r / 150, n * 3 + 0.5, seed + 61) - 0.5) * 0.50 + (soft(r / 52, n * 3 + 1.5, seed + 62) - 0.5) * 0.20; if (one.of === undefined) return one.way + own * step(it.mouth, it.mouth + 90, r); return wayOf(it, one.of, r, seed) + one.way * step(one.from, one.from + (one.over ?? 170), r) ** 0.8 + own * 0.8 * step(one.from, one.from + 160, r); };
/** The rivers of fire of a mountain at a place: { off: metres outside the bank (under 0: in it), across: metres from its middle, heat: 0 to 1, half }, or null far from them. */
export const fireAt = (x, z, it, seed) => {
  const dx = x - it.at[0], dz = z - it.at[1], r = Math.hypot(dx, dz), a = Math.atan2(dz, dx); let best = null;
  for (const [n, one] of (it.runs || []).entries()) {
    const from = one.from ?? it.mouth * 0.8, to = one.to ?? it.wide * 1.1; if (r < from - 12 || r > to + 40) continue; const own = wayOf(it, n, r, seed), bend = ((wayOf(it, n, r + 3, seed) - own) / 3) * r, across = (near(a - own) * r) / Math.sqrt(1 + bend * bend); if (Math.abs(across) > 70) continue;
    const half = mix(one.half[0], one.half[1], clamp((r - from) / (to - from))) * (0.72 + 0.56 * soft(r / 34, n + 0.5, seed + 64)), past = Math.max(from - r, r - to, 0), off = Math.max(Math.abs(across) - half, past ? past - half * 0.4 : -1e9);
    let heat = one.heat ?? 1; for (const [at, long] of one.over_ || []) heat *= 1 - step(long * 0.5 + 1.5, long * 0.5 - 1.5, Math.abs(r - at) + (soft(x / 3, z / 3, seed + 66) - 0.5) * 2); if (!best || off < best.off) best = { off, across, heat, half, r, n };
  } return best;
};
const fireLand = (x, z, h, it, seed, { sea }) => {
  const { at: [ax, az], wide, high, mouth, rough = 0.2, shelf = [70, 3.2] } = it, dx = x - ax, dz = z - az, r = Math.hypot(dx, dz); if (r > wide * 1.9) return h; const a = Math.atan2(dz, dx), c = Math.cos(a), s = Math.sin(a);
  let edge = 1 + rough * ((soft(c * 1.7 + 9, s * 1.7 + 9, seed) - 0.5) * 1.1 + (soft(c * 5 + 9, s * 5 + 9, seed + 1) - 0.5) * 0.5 + (soft(x / 38, z / 38, seed + 2) - 0.5) * 0.12); for (const [way, broad, deep] of it.bays || []) edge -= deep * Math.exp(-((near(a - way) / broad) ** 2));
  // (Round its mouth it is even; its coast is bent.)
  const d = r / (wide * mix(1, edge, step(0.25, 0.85, r / wide))), inland = (1 - d) * wide; if (inland < 0) { const y = sea - shelf[1] * clamp(-inland / shelf[0]) ** 0.7; return Math.max(h, mix(y, h, step(shelf[0], shelf[0] * 3.6, -inland))); }
  let cliff = 0; for (const [way, broad, tall] of it.cliffs || []) cliff += tall * step(1, 0.45, Math.abs(near(a - way)) / broad + 0.5 * (soft(x / 46, z / 46, seed + 3) - 0.5));
  // (One side is steeper than the other, and great buttresses stand out from it.)
  const bulk = (soft(c * 1.1 + 9, s * 1.1 + 9, seed + 5) - 0.5) * 0.34 + (soft(c * 3.1 + 9, s * 3.1 + 9, seed + 6) - 0.5) * 0.16, D = clamp(d * (1 + bulk * step(0.16, 0.45, d) * step(1, 0.7, d))), even = sea + slope(it, D) + Math.min(1.1, inland * 0.07) + cliff * step(1.5, 9 + 5 * soft(x / 21, z / 21, seed + 4), inland) * step(190, 60, inland); let y = even;
  // What rain and old flows have done to its sides: furrows that run down it, and tongues of rock that came to rest over one another.
  const on = step(12, 90, inland) * step(mouth * 0.95, mouth * 1.5, r), f = 7 + 2 * Math.floor(it.furrows ?? 1), fur = ridged(c * f + 40, s * f + 40 + r / 330, seed + 11, 3), tongue = cloudy(c * 9 + r / 260 + 30, s * 9 + 30, seed + 21, 3), lobes = step(0.50, 0.535, tongue + 0.02 * (soft(x / 5, z / 5, seed + 23) - 0.5)) + step(0.58, 0.61, tongue);
  y += on * ((fur - 0.42) * (it.deep ?? 34) * step(0.1, 0.4, d) * step(1.02, 0.6, d) + lobes * 3.4 + (cloudy(x / 26, z / 26, seed + 31, 3) - 0.5) * 5.5);
  // Smaller mouths on its side, cones of cinder.
  for (const [way, far, w, tall] of it.small || []) { const e = Math.hypot(dx - Math.cos(way) * far, dz - Math.sin(way) * far) / w * (1 + 0.14 * (soft(x / 17, z / 17, seed + 7) - 0.5)); if (e < 1) y += tall * (step(1, 0.30, e) - 0.55 * step(0.30, 0.06, e)); }
  // Its mouth: a ragged edge, broken open on one side, walls that fall sheer, and a floor of fire.
  const lip = mouth * (1 + 0.16 * (soft(c * 2.2 + 9, s * 2.2 + 9, seed + 41) - 0.5) + 0.06 * (soft(c * 6 + 9, s * 6 + 9, seed + 42) - 0.5)), gap = it.runs?.length ? Math.exp(-((near(a - it.runs[0].way) / 0.42) ** 2)) : 0, rag = 11 * (ridged(c * 3 + 20, s * 3 + 20, seed + 43, 3) - 0.35) - 30 * gap, brim = sea + slope(it, mouth / wide), out = (r - lip) / mouth;
  y += rag * step(1.0, 0.0, out); if (r < lip * 1.02) { const t = clamp((lip - r) / lip), ledge = 0.55 * step(0.04, 0.24, t) + 0.45 * step(0.26, 0.38, t); y = mix(Math.min(y, brim + rag + 2), brim - it.sunk, ledge) + (1 - step(0.34, 0.40, t)) * step(0, 0.1, t) * 5 * (cloudy(x / 9, z / 9, seed + 45, 3) - 0.5); }
  const fire = r > lip * 0.7 ? fireAt(x, z, it, seed) : null;
  if (fire && fire.off < 34) { const flat = Math.max(even + rag * step(1.0, 0.0, out) * 0.9, sea - 6), bed = flat - 1.5 - 0.6 * step(0, -3, fire.off), wall = flat + 3.0 * Math.exp(-(((fire.off - 3.4) / 3.6) ** 2)) + (soft(x / 3.1, z / 3.1, seed + 51) - 0.5) * 1.6, roof = flat + 0.5 + 0.7 * soft(x / 2.4, z / 2.4, seed + 52), in_ = step(1.2, -0.6, fire.off); y = mix(mix(wall, mix(roof, bed, step(0.35, 0.8, fire.heat)), in_), y, step(7, 34, fire.off)); }
  return y;
};
/** How much light of the fire falls there (1: in it), for colours. */
const glowAt = (x, z, it, seed) => { const r = Math.hypot(x - it.at[0], z - it.at[1]); if (r < it.mouth * 0.7) return 1; const fire = fireAt(x, z, it, seed); return fire ? fire.heat * step(18, 0, fire.off) : 0; };
/** Where each river of fire comes to the sea, for the steam there: [x, z]. */
export const firesEnd = (it, seed, height) => (it.runs || []).map((_, n) => { let r = it.wide * 0.6; for (; r < it.wide * 1.3; r += 2) { const a = wayOf(it, n, r, seed), x = it.at[0] + Math.cos(a) * r, z = it.at[1] + Math.sin(a) * r; if (height(x, z) < 0.3) return [x, z]; } return null; }).filter(Boolean);
/** A point of a river of fire so far from the middle. */
export const onFire = (it, n, r, seed) => { const a = wayOf(it, n, r, seed); return [it.at[0] + Math.cos(a) * r, it.at[1] + Math.sin(a) * r]; };
// ---- A trodden way ----
/** How far off a way a place is, how high the way lies there and how far along: { off, y, run }. `along`: [[x, z, y], …]. */
export const trailAt = (x, z, { along }) => { let off = 1e9, y = 0, run = 0, sum = 0, all = 0; /* (In a bend two pieces are as near: their heights are mixed, or there would be a step.) */ for (let n = 1; n < along.length; n += 1) { const [ax, az, ay] = along[n - 1], [bx, bz, by] = along[n], dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz, l = Math.sqrt(l2); if (Math.abs(x - (ax + bx) / 2) + Math.abs(z - (az + bz) / 2) < l * 1.2 + 26 || off > 1e8) { const t = clamp(((x - ax) * dx + (z - az) * dz) / l2), d = Math.hypot(x - ax - dx * t, z - az - dz * t), w = 1 / (d * d + 0.3) ** 2; y += w * (ay + (by - ay) * t); all += w; if (d < off) { off = d; run = sum + l * t; } } sum += l; } return { off, y: all ? y / all : 0, run }; };
export const PEAK_LAND = {
  fire: fireLand,
  /** A way that feet have trodden, cut into a slope or banked up: `along`: [[x, z, y], …] (scripts/space-age/made-worlds/trail.mjs finds them), half as wide as `half`, over into the land within `edge`; its floor as uneven as `rough`. */
  trail: (x, z, h, it, seed) => { const { off, y } = trailAt(x, z, it), half = it.half ?? 1.1, edge = it.edge ?? 3.5; return off > half + edge ? h : mix(y - 0.12 + (it.rough ?? 0.16) * (soft(x / 1.3, z / 1.3, seed) - 0.5), h, step(half, half + edge, off)); },
};
export const PEAK_WHERE = {
  /** On a trodden way, its edge ragged. */ trail: (x, z, it, seed) => step((it.half ?? 1.1) + 0.9, (it.half ?? 1.1) - 0.3, trailAt(x, z, it).off + (soft(x / 1.7, z / 1.7, seed + 1) - 0.5) * 1.4),
  /** On a level place (landIsles.js `plate`). */ plate: (x, z, it, seed) => step(it.r + (it.edge ?? 4), it.r - 1, Math.hypot(x - it.at[0], z - it.at[1]) + (soft(x / 6, z / 6, seed) - 0.5) * 6),
  /** On the fire and close to it. */ glow: glowAt,
  /** In a river of fire or on the floor of the mouth. */ flow: (x, z, it, seed) => { const r = Math.hypot(x - it.at[0], z - it.at[1]); if (r < it.mouth * 0.62) return 1; const fire = fireAt(x, z, it, seed); return fire ? fire.heat * step(0.8, -0.8, fire.off) : 0; },
  /** On the banks beside it. */ bank: (x, z, it, seed) => { const fire = fireAt(x, z, it, seed); return fire ? step(20, 6, fire.off) : 0; },
  /** On the cones of cinder on its side. */ cinder: (x, z, it) => { let k = 0; for (const [way, far, w] of it.small || []) k = Math.max(k, step(1, 0.7, Math.hypot(x - it.at[0] - Math.cos(way) * far, z - it.at[1] - Math.sin(way) * far) / w)); return k; },
  /** So many parts of the way up: 1 at the mouth. */ up: (x, z, it) => clamp(1.12 - Math.hypot(x - it.at[0], z - it.at[1]) / it.wide),
};
