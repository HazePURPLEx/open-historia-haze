/*! Open Historia — made worlds: a reef that has grown in a spiral © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For land.js, beside landVeils.js. Two arms of coral that turn inwards round one middle, their backs a little out of the water, shallows between them, and in the middle a round pool with a ring about it. As planet/space.js draws it from far off. Pure; metres.
import { clamp, cloudy, mix, soft, step } from "./noise.js";

const TURN = Math.PI * 2;
/** How closely it is wound: so many radians further for each time the way out has grown by e. */ export const WOUND = 4.6;
/** On one of its arms at a place: `on`: 0 between them to 1 on the back of one; `l`: how far out, in parts of `wide`; `half`: about how broad half an arm is there, in metres. */
const armAt = (x, z, { at: [ax, az], wide, way = 0 }, seed) => {
  const dx = x - ax, dz = z - az, d = Math.hypot(dx, dz), l = d / wide; if (l > 1.6) return { on: 0, l, half: 1, d }; const bent = (soft(x / 31, z / 31, seed) - 0.5) * 1.0 + (soft(x / 9, z / 9, seed + 1) - 0.5) * 0.34 * clamp(d / 40), t = Math.atan2(dz, dx) - way - WOUND * Math.log(Math.max(0.02, l)), even = 0.5 + 0.5 * Math.cos(t * 2 + bent);
  // (Nothing grows evenly: here an arm is broad, there thin, and here and there the sea has broken through; the second arm is the weaker one.)
  const far = clamp(l * 4 - 0.6), weak = 0.5 - 0.5 * Math.cos(t + bent * 0.5), broad = soft(x / 38 + 7, z / 38, seed + 6) - 0.5, gap = step(0.60, 0.70, soft(x / 21 + 3, z / 21, seed + 7)) * (0.35 + 0.65 * weak), on = clamp(even + far * (0.55 * broad - 0.10 * weak - 0.62 * gap)); return { on, l, half: (d * TURN) / (2 * 2 * WOUND) / 2.2, d }; };
const spiral = (x, z, h, it, seed, { sea }) => {
  const { on, l, d } = armAt(x, z, it, seed); if (l > 1.6) return h; const { ring = 17, pool = 11, top = 0.85, deep = 2.9, fall = 9 } = it, rag = cloudy(x / 6.5, z / 6.5, seed + 2, 3) - 0.5, big = soft(x / 24, z / 24, seed + 3) - 0.5;
  // (The outermost ends of the arms thin out and sink; beyond them the ground falls away.)
  const end = step(1.06, 0.80, l + big * 0.24), crest = step(0.50, 0.80, on + rag * 0.10) * end, foot = step(0.12, 0.58, on + rag * 0.12) * step(1.16, 0.86, l), floor = sea - mix(deep, fall, step(1.0, 1.5, l + big * 0.3)) + big * 1.3 + rag * 0.5;
  let y = mix(floor, sea - 0.75 + rag * 0.9, foot); y = mix(y, sea + top + big * 0.7 + rag * 0.55, crest);
  // The middle: a round pool, and a ring of coral sand about it that the arms run into.
  if (d < ring + 16) { const r = d + (soft(x / 7, z / 7, seed + 4) - 0.5) * 2.4, on_ = step(ring + 11, ring + 4, r); y = mix(y, sea + top + 0.2 + rag * 0.25, on_); y = mix(y, sea - 1.9 + rag * 0.3, step(pool + 1.4, pool - 1.6, r)); }
  return l > 1.25 ? mix(y, h, step(1.25, 1.6, l)) : y; };
export const SPIRAL_LAND = { spiral };
export const SPIRAL_WHERE = {
  /** On an arm or the ring in the middle, above water and just under it. */ arm: (x, z, it, seed) => { const { on, l, d } = armAt(x, z, it, seed); return Math.max(step(0.22, 0.52, on) * step(1.10, 0.92, l), step(34, 28, d) * step(10, 12, d)); },
  /** About the pool in the middle, where the way goes round: nothing large grows there. */ middle: (x, z, it) => step(20.5, 19, Math.hypot(x - it.at[0], z - it.at[1])),
  /** Between the arms. */ between: (x, z, it, seed) => { const { on, l } = armAt(x, z, it, seed); return step(0.35, 0.12, on) * step(1.2, 1.0, l); },
};
/** A line along the back of one arm (`arm`: 0 or 1), from `from` to `to` (parts of `wide`), a point about every `every` metres: [[x, z], …]. */
export const alongArm = ({ at: [ax, az], wide, way = 0 }, arm, from, to, every = 7) => { const out = [], long = Math.abs(from - to) * wide * Math.hypot(1, WOUND), many = Math.ceil(long / every); for (let k = 0; k <= many; k += 1) { const l = mix(from, to, k / many), a = way + arm * Math.PI + WOUND * Math.log(l); out.push([ax + Math.cos(a) * l * wide, az + Math.sin(a) * l * wide]); } return out; };
