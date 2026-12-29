/*! Open Historia — the land round a colony, in sums © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Hills behind, craters, a flat place in the middle for the plots, and low ground in front and to the east where a sea will come. The recipe is the
// one the plan's pictures were drawn with (docs/integration/space-age/look/ground.c). Both drawings of the ground are made from it, the 3D one
// (scene.js) and the flat one (flat.js), so they show the same place. Pure, and never by chance: the same `seed` is the same land each time.
//
// Measures: a plot is SIZE from its middle to a corner. x goes east and y south, as in runtime/space/age/plots.js; heights are in the same measure.
import { plotsWithin, RINGS_MOST } from "../../../runtime/space/age/plots.js";
import { nearAt } from "./near.js";

export const SIZE = 0.8;
// The middle of the plots stands a little west and south of the land's own.
export const MIDDLE = Object.freeze({ x: -0.55, y: 0.15 });
export const PAD = 0.17;   // how high the plots stand
export const EDGE = 48;    // how far the land goes on

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const mix = (a, b, t) => a + (b - a) * t;
export const step = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const hash = (x, y, z) => { let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2246822519)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) & 0xffffff) / 16777216; };
const ease = (u) => u * u * u * (u * (u * 6 - 15) + 10);
const noise = (x, y, z) => {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = ease(x - X), v = ease(y - Y), w = ease(z - Z);
  const near = mix(mix(hash(X, Y, Z), hash(X + 1, Y, Z), u), mix(hash(X, Y + 1, Z), hash(X + 1, Y + 1, Z), u), v), far = mix(mix(hash(X, Y, Z + 1), hash(X + 1, Y, Z + 1), u), mix(hash(X, Y + 1, Z + 1), hash(X + 1, Y + 1, Z + 1), u), v);
  return mix(near, far, w);
};
export const cloudy = (x, y, z, turns) => { let sum = 0, size = 0.5, all = 0; for (let n = 0; n < turns; n += 1) { sum += size * noise(x, y, z); all += size; size *= 0.5; const X = x * 1.6 + y * 1.2 + 7.1, Y = -x * 1.2 + y * 1.6 + 3.3; x = X; y = Y; z = z * 2.01 + 1.7; } return sum / all; };

// [x, north of the middle, how wide]
const CRATERS = [[-7.2, 3.6, 1.25], [-7.0, -3.4, 0.9], [1.2, -5.7, 0.55], [-4.4, 6.6, 0.8], [6.8, 6.4, 1.1], [-10, 0.2, 1], [-4.2, -6.6, 0.6]];

// How high it is at a point. `seed` 0 is the plan's own piece of Mars; every other shifts the hills and nothing else, so that the plots always lie on
// flat ground with the sea to the south-east. `lush`: a land nothing has ever fallen on, with no craters. `near`: what lies beside it (near.js).
// `rings`: how many rings of plots it is levelled for, two at least: a city makes room for itself as it grows, and whatever was beside it begins further off.
const LEVEL = [0, 0, 4.35, 5.4, 6.75];
/** For the plots there are and those he may build on: the rows of either have `at`, or are its number. */
export const ringsOf = (...plots) => { const last = plots.flat().reduce((most, one) => Math.max(most, one?.at ?? one ?? 0), 0); let rings = 2; while (rings < RINGS_MOST && last >= plotsWithin(rings)) rings += 1; return rings; };
export const landAt = (x, y, seed = 0, lush = false, near = "", rings = 2) => {
  const n = -y, a = seed ? (hash(seed, 3, 1) - 0.5) * 400 : 0, b = seed ? (hash(seed, 5, 2) - 0.5) * 400 : 0;
  const w = cloudy(x * 0.3 + 3 + a, n * 0.3 + 8 + b, 1, 4) - 0.5;
  let h = (cloudy(x * 0.26 + w + 11 + a, n * 0.26 + 4 + w + b, 2, 8) - 0.5) * 1.9 + 0.12;
  const back = step(3.6, 9.5, n + 1.3 * Math.sin(x * 0.42 + 1 + a) - 0.1 * Math.abs(x));
  if (back > 0) { const ridge = 1 - Math.abs(2 * cloudy(x * 0.3 + 20 + a, n * 0.3 + 2 + b, 3, 8) - 1); h += 2.7 * back * (0.22 + 1.05 * ridge ** 3); }
  h -= 1.75 * step(4.2, 8.2, x * 0.92 - n * 0.42 + w * 3);
  h -= 1.05 * Math.exp(-(((n + 7 + 0.9 * Math.sin(x * 0.45 + 0.6) + w * 1.5) / 1.25) ** 2)) * step(-9, 1, x);
  for (let k = 0; k < CRATERS.length && !lush; k += 1) {
    const [cx, cn, r] = CRATERS[k]; let d = Math.hypot(x - cx, n - cn) / r; if (d > 2.4) continue;
    d += (cloudy(x * 1.5 + a, n * 1.5 + b, k, 3) - 0.5) * 0.35;
    h += 0.36 * r * (Math.exp(-((d - 1) ** 2) * 10) - 1.35 * Math.exp(-d * d * 2.4));
  }
  if (near) h = nearAt(near, h, x, n, seed);
  const far = Math.hypot(x - MIDDLE.x, (y - MIDDLE.y) * 1.04);
  if (far < LEVEL[rings] + 2.65) { const flat = step(LEVEL[rings] + (rings > 2 ? 1.3 : 1.75), LEVEL[rings], far + (cloudy(x * 0.9 + a, n * 0.9 + b, 4, 3) - 0.5) * 0.9); if (flat > 0) h = mix(h, 0.12 + 0.07 * (cloudy(x, n, 9, 4) - 0.5), flat); }
  return h + (cloudy(x * 7, n * 7, 3, 4) - 0.5) * 0.035;
};

// --- What the four bars do to it ------------------------------------------------------------------------------------------------------------------
// `bars`: { air, warmth, water, life }, each 0 to 1. Everything drawn comes from these alone, so what he sees is what he has.
const DRY = -9;
// (Without air there is no sea: what water there is lies frozen in the ground.)
export const seaOf = ({ water: has = 0, air = 1 } = {}, water = has * step(0.04, 0.2, air)) => (water < 0.1 ? DRY : mix(-2.6, -0.3, step(0.08, 0.95, water) ** 0.52));
export const coldOf = ({ warmth = 0 } = {}) => mix(-40, 16, warmth);
// How much of a dome still stands (1) when the air can be breathed (0), and how high the city may build with it.
export const domeOf = ({ air = 0 } = {}) => 1 - step(0.84, 0.97, air);
export const tallOf = ({ air = 0 } = {}) => mix(0.42, 1, step(0.84, 1, air));

// The land as a net of points, close together in the middle, where he looks, and wide apart far off: `many` to a side.
const wide = (u) => EDGE * (0.36 * u + 0.64 * u ** 5);
const from = (x) => { let u = clamp(x / EDGE, -1, 1); u = Math.sign(u) * Math.abs(u) ** 0.45; for (let n = 0; n < 20; n += 1) u -= (wide(u) - x) / (EDGE * (0.36 + 3.2 * u ** 4)); return u; };
export const netLine = (many) => Float32Array.from({ length: many + 1 }, (_, n) => wide((n / many) * 2 - 1));
export const netPlace = (x, many) => clamp(((from(x) + 1) / 2) * many, 0, many - 1e-4);
// Worked out some rows at a time (yield), so that nothing on the screen waits for it. Gives { many, line, height }.
// (`at(x, y)`: another land than landAt's.)
export function* landNet(many, seed = 0, at = landAt) {
  const line = netLine(many), side = many + 1, height = new Float32Array(side * side);
  for (let row = 0; row < side; row += 1) { for (let col = 0; col < side; col += 1) height[row * side + col] = at(line[col], line[row], seed); if (row % 4 === 3) yield row / side; }
  return { many, line, height };
}
export const heightOn = ({ many, height }, x, y) => { const u = netPlace(x, many), v = netPlace(y, many), i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j, side = many + 1, o = j * side + i; return mix(mix(height[o], height[o + 1], s), mix(height[o + side], height[o + side + 1], s), t); };

// --- Trees ------------------------------------------------------------------------------------------------------------------------------------------
// Where one can stand: never on a plot of the city as large as it can grow to is asked by whoever draws them (`plots` they stand on: scene.js).
export const TREE_GAP = 0.15;
export function* treesOn(net, seed = 0, reach = 12.5) {
  const many = Math.floor((2 * reach) / TREE_GAP), out = [];
  for (let j = 0; j < many; j += 1) {
    for (let i = 0; i < many; i += 1) {
      const x = (i + 0.5 + (hash(i, j, 1) - 0.5) * 0.75) * TREE_GAP - reach, y = -((j + 0.5 + (hash(i, j, 2) - 0.5) * 0.75) * TREE_GAP - reach), ground = heightOn(net, x, y);
      if (ground > 2.5) continue;
      out.push({ x, y, ground, r: TREE_GAP * (0.36 + 0.27 * hash(i, j, 4)), luck: hash(i, j, 3), wood: cloudy(x * 0.6 + 4 + seed, -y * 0.6 + 9, 5, 4), tall: hash(i, j, 5), kind: hash(i, j, 7) });
    }
    if (j % 8 === 7) yield;
  }
  return out;
}
export const treeSpots = (net, seed, reach) => { const work = treesOn(net, seed, reach); for (;;) { const now = work.next(); if (now.done) return now.value; } };
// How big the tree of a spot is at this life and this sea: 0 for none yet, to 1. They stand in woods with open ground between them, where a tree
// stands alone here and there; the more life, the larger the woods. More of them lie near the water and low down, and the trees come one at a time, never all at once.
export const treeNow = (spot, life, sea) => {
  if (spot.ground < sea + 0.05) return 0;
  const lush = spot.wood - 0.06 * (spot.ground - (sea > DRY ? sea : -0.3)), edge = mix(0.78, 0.5, life), inside = step(edge - 0.015, edge + 0.045, lush), thick = mix(0.035 * life, 0.95, inside) * step(2.6, 1.7, spot.ground) * step(0, 0.03, life);
  return spot.luck > thick ? 0 : mix(0.45, 1, step(0, 0.22, thick - spot.luck + 0.03));
};
