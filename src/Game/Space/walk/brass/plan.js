/*! Open Historia — the round city of the Kessari: what stands where, and how high the desert lies © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Nothing in the game opens this yet. Pure, metres, x east and z south. The whole city stands level at 0 on a round drum of stone, and the desert lies round it at LOW. From the
// middle outwards: the House of Shares, the square with its warm stones, the first ring of houses, the bazaar all the way round, the second ring, and the terrace with its arches.
import { hash, mix, step } from "../../ground/land.js";

export const HOUSE = 15, SQUARE = 36, FIRST = Object.freeze([37, 56]), BAZAAR = Object.freeze([56, 68]), SECOND = Object.freeze([68, 88]), ARCHES = 98, RIM = 102, LOW = -10, EDGE = 330;
export const GROUND = 4.6, STOREY = 3.4, AVENUE = 5; // (AVENUE: half as wide as the four streets that cross the rings.)
export const TURN = Math.PI * 2;
/** A place `r` from the middle, `a` round from the north to the right. */
export const at = (r, a) => [Math.sin(a) * r, -Math.cos(a) * r];

/** Where somebody's plot in a ring lies: a piece of the ring with its corners cut off, `inset` metres smaller all round. */
export const plotLine = ({ r0, r1, a0, a1 }, inset = 0, cut = 1.3) => {
  const lo = r0 + inset, hi = r1 - inset, from = (r) => a0 + inset / r, to = (r) => a1 - inset / r, arc = (r, a, e, n = 3) => Array.from({ length: n + 1 }, (_, k) => at(r, mix(a, e, k / n)));
  return [...arc(hi, from(hi) + cut / hi, to(hi) - cut / hi), at(hi - cut, to(hi)), at(lo + cut, to(lo)), ...arc(lo, to(lo) - cut / lo, from(lo) + cut / lo), at(lo + cut, from(lo)), at(hi - cut, from(hi))];
};
const ALLEY = 1.7, ring = (which, [r0, r1], many) => Array.from({ length: 4 * many }, (_, n) => {
  const quarter = Math.floor(n / many), k = n % many, mid = (r0 + r1) / 2, begin = (quarter * TURN) / 4 + AVENUE / r0, wide = (TURN / 4 - (2 * AVENUE) / r0) / many, luck = hash(n, which, 81), gate = k === 0 || k === many - 1;
  // (Taller towards the middle, and beside the streets that cross; how many storeys each step of a house has.)
  const steps = which === 1 ? (gate ? [3, 3, 3] : luck > 0.55 ? [3, 2, 2] : luck > 0.2 ? [2, 3] : [3, 2]) : gate ? [2, 2, 1] : luck > 0.6 ? [2, 1] : luck > 0.25 ? [1, 2] : [2];
  return Object.freeze({ id: which * 100 + n, ring: which, r0, r1, a0: begin + k * wide + (k ? ALLEY / 2 / mid : 0), a1: begin + (k + 1) * wide - (k < many - 1 ? ALLEY / 2 / mid : 0), steps, luck, gate });
});
export const HOUSES = Object.freeze([...ring(1, FIRST, 4), ...ring(2, SECOND, 6)]);
/** Stalls stand on both sides of the bazaar, with a way between them: { x, z, turn (which way its front looks), luck, id }. */
export const STALLS = Object.freeze(Array.from({ length: 4 * 11 }, (_, n) => { const quarter = Math.floor(n / 11), k = n % 11, out = k % 2 === 0, r = out ? 65.4 : 58.7, a = (quarter * TURN) / 4 + 0.19 + (k / 10) * (TURN / 4 - 0.38), [x, z] = at(r, a); return Object.freeze({ x, z, a, turn: out ? a + Math.PI : a, luck: hash(n, 3, 82), id: n }); }).filter(({ luck }) => luck > 0.08));
/** The slabs they lie on in the morning sun: { x, z, turn }. */
export const WARM = Object.freeze(Array.from({ length: 16 }, (_, n) => { const a = ((n + 0.5) / 16) * TURN, [x, z] = at(25.5, a); return Object.freeze({ x, z, turn: a, luck: hash(n, 4, 83) }); }).filter((_, n) => n % 4 !== 3 && n % 4 !== 0 || n % 2));
/** The road down into the desert, from the terrace in the south: half as wide, and where it begins and ends. */
export const ROAD = Object.freeze({ half: 5, from: RIM - 1, to: RIM + 74 });

const soft = (x, z, seed) => { const i = Math.floor(x), j = Math.floor(z), f = x - i, g = z - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); return mix(mix(hash(i, j, seed), hash(i + 1, j, seed), a), mix(hash(i, j + 1, seed), hash(i + 1, j + 1, seed), a), b); };
/** How high the sand lies. */
export const sand = (x, z) => {
  const r = Math.hypot(x, z), bend = 60 * (soft(x / 210, z / 210, 1) - 0.5), across = (x * 0.42 + z * 0.91 + bend) / 118, t = across - Math.floor(across), crest = t < 0.72 ? (t / 0.72) ** 1.6 : 1 - ((t - 0.72) / 0.28) ** 1.25, big = crest * (0.35 + 0.95 * soft(x / 160 + 9, z / 160, 2)) * 17;
  const road = Math.abs(x) < 40 && z > 0 ? step(40, 9, Math.abs(x)) * step(330, 200, z) : 0; return LOW + (big + 1.6 * (soft(x / 31, z / 31, 3) - 0.5)) * step(118, 330, r) * (1 - road) + 14 * step(500, 1500, r) * soft(x / 400, z / 400, 4) - 0.25 * step(112, 104, r);
};
/** How high he stands there. */
export const groundOf = (x, z) => { if (Math.hypot(x, z) <= RIM) return 0; if (Math.abs(x) <= ROAD.half && z > 0 && z <= ROAD.to) return Math.max(LOW, mix(0, LOW, (z - RIM) / (ROAD.to - RIM))); return sand(x, z); };
/** Table mountains far off: [x, z, how wide, how high]. */
export const MESAS = Object.freeze(Array.from({ length: 17 }, (_, n) => { const a = (n + 0.7 * hash(n, 1, 84)) * 2.39996, [x, z] = at(950 + 1900 * hash(n, 2, 84), a); return Object.freeze([x, z, 90 + 230 * hash(n, 3, 84), 70 + 190 * hash(n, 4, 84)]); }));
