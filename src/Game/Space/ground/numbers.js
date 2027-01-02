/*! Open Historia — all the numbers of a colony's ground, worked out before it is drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What scene.js needs of the land before the graphics card can have it: heights, slopes, hollows, ice, the depth of the sea and where trees can stand.
// It is over a second of work, so a worker does it (numbersWorker.js, asked by laidOut.js) and nothing he sees stops. Pure, and a little at a time
// (yield), so that a browser without workers can do it between two pictures.
import { flatRows } from "./flat.js";
import { hash, landNet, mix, netPlace, step, treesOn } from "./land.js";
import { iceAt } from "./near.js";
import { SHORES } from "./novaLand.js";
import { landOf } from "./soils.js";
import { dyesOn, risesOn } from "../made/join/fromAbove.js";

// How far the picture of the depths reaches to each side, and how many points it has.
export const REACH = 26, WIDE = 384;
// Smooth noise that repeats, as a picture: what makes soil, grass and waves uneven. Two kinds, one in each channel. The same for every ground.
export const NOISE = 512; const CELLS = 16;
export function* noiseNumbers() {
  const data = new Uint8Array(NOISE * NOISE * 2);
  for (let kind = 0; kind < 2; kind += 1) {
    const sum = new Float32Array(NOISE * NOISE); let size = 0.5, all = 0;
    for (let turn = 0; turn < 5; turn += 1) {
      const cells = CELLS << turn, wide = NOISE / cells, at = Float32Array.from({ length: cells * cells }, (_, n) => hash(n % cells, Math.floor(n / cells), 40 + kind * 10 + turn));
      for (let y = 0; y < NOISE; y += 1) { const cy = Math.floor(y / wide), v = step(0, 1, y / wide - cy), up = cy * cells, down = ((cy + 1) % cells) * cells; for (let x = 0; x < NOISE; x += 1) { const cx = Math.floor(x / wide), u = step(0, 1, x / wide - cx), r = (cx + 1) % cells; sum[y * NOISE + x] += size * mix(mix(at[up + cx], at[up + r], u), mix(at[down + cx], at[down + r], u), v); } if (y % 64 === 63) yield; }
      all += size; size *= 0.5;
    }
    for (let n = 0; n < sum.length; n += 1) data[n * 2 + kind] = Math.round((sum[n] / all) * 255);
  }
  return data;
}

// The depths: heightOn at every point of a square, whose places on the net are the same along both sides and so worked out once.
function* depths({ many, height }) {
  const side = many + 1, out = new Float32Array(WIDE * WIDE), at = Float64Array.from({ length: WIDE }, (_, n) => netPlace(((n + 0.5) / WIDE - 0.5) * 2 * REACH, many));
  for (let row = 0; row < WIDE; row += 1) {
    const j = Math.floor(at[row]), t = at[row] - j;
    for (let col = 0; col < WIDE; col += 1) { const i = Math.floor(at[col]), s = at[col] - i, o = j * side + i; out[row * WIDE + col] = mix(mix(height[o], height[o + 1], s), mix(height[o + side], height[o + side + 1], s), t); }
    if (row % 32 === 31) yield;
  }
  return out;
}
// Hollows get less of the sky: how far a point lies under the middle of those round it.
function* hollows({ many, height: own }) {
  const side = many + 1, out = new Float32Array(side * side);
  for (const r of [3, 8]) for (let j = 0; j < side; j += 1) {
    const mid = j * side, up = Math.max(0, j - r) * side, down = Math.min(many, j + r) * side;
    for (let i = 0; i < side; i += 1) { const a = Math.max(0, i - r), b = Math.min(many, i + r), low = (own[mid + a] + own[mid + b] + own[up + i] + own[down + i] + own[up + a] + own[down + b] + own[down + a] + own[up + b]) / 8 - own[mid + i]; out[mid + i] = Math.min(1, out[mid + i] + Math.max(0, low) * (r === 3 ? 1.1 : 0.8)); }
    if (j % 32 === 31) yield;
  }
  return out;
}
// Which way each point faces, as three.js's own computeVertexNormals has it.
function* slopes(pos, index) {
  const out = new Float32Array(pos.length);
  for (let n = 0; n < index.length; n += 3) {
    const a = index[n] * 3, b = index[n + 1] * 3, c = index[n + 2] * 3, x1 = pos[c] - pos[b], y1 = pos[c + 1] - pos[b + 1], z1 = pos[c + 2] - pos[b + 2], x2 = pos[a] - pos[b], y2 = pos[a + 1] - pos[b + 1], z2 = pos[a + 2] - pos[b + 2], x = y1 * z2 - z1 * y2, y = z1 * x2 - x1 * z2, z = x1 * y2 - y1 * x2;
    out[a] += x; out[a + 1] += y; out[a + 2] += z; out[b] += x; out[b + 1] += y; out[b + 2] += z; out[c] += x; out[c + 1] += y; out[c + 2] += z; if (n % 98304 === 0) yield;
  }
  for (let n = 0; n < out.length; n += 3) { const long = Math.hypot(out[n], out[n + 1], out[n + 2]) || 1; out[n] /= long; out[n + 1] /= long; out[n + 2] /= long; }
  return out;
}

// A tree's spot as a row of numbers, so that thousands of them come over from the worker at once.
const OF_SPOT = ["x", "y", "ground", "r", "luck", "wood", "tall", "kind"];
export const spotRows = (rows) => Array.from({ length: rows.length / OF_SPOT.length }, (_, n) => { const o = n * OF_SPOT.length; return { x: rows[o], y: rows[o + 1], ground: rows[o + 2], r: rows[o + 3], luck: rows[o + 4], wood: rows[o + 5], tall: rows[o + 6], kind: rows[o + 7] }; });

// What the worker is asked for: a ground, or (`flat`) the picture of one from straight above (flat.js).
export const workOf = (what) => (what.flat ? flatRows(what.flat) : groundNumbers(what));
/** Everything of one ground: `many` points to a side; `noise`: with the picture of the noise too; `made`: fromAbove.js seenThere's, with `place`. What it gives is all plain arrays of numbers. */
export function* groundNumbers({ many, place, seed = 0, near = "", shore = "", rings = 2, noise = false, made = null }) {
  const net = yield* landNet(many, seed, landOf(place, shore, near, rings)), side = many + 1, { line, height } = net;
  const pos = new Float32Array(side * side * 3), index = new Uint32Array(many * many * 6), frost = new Float32Array(side * side);
  for (let j = 0, n = 0; j < side; j += 1) for (let i = 0; i < side; i += 1, n += 1) { pos[n * 3] = line[i]; pos[n * 3 + 1] = height[n]; pos[n * 3 + 2] = line[j]; }
  for (let j = 0, n = 0; j < many; j += 1) for (let i = 0; i < many; i += 1) { const a = j * side + i, b = a + 1, c = a + side, d = c + 1; index[n++] = a; index[n++] = c; index[n++] = b; index[n++] = b; index[n++] = c; index[n++] = d; }
  // (On a world made from a description its small shapes lie on it, and its colours: `made`, made/join/fromAbove.js. How it was before them is kept, for where something is built.)
  let more = null; if (made) { const rises = yield* risesOn(made, net), before = { hollow: yield* hollows(net), normal: yield* slopes(pos, index) }; for (let n = 0; n < height.length; n += 1) { height[n] += rises.rise[n]; pos[n * 3 + 1] = height[n]; } more = { before, rises }; }
  yield; if (near === "ice") for (let j = 0; j < side; j += 1) { for (let i = 0; i < side; i += 1) frost[j * side + i] = iceAt(near, line[i], -line[j], seed); if (j % 8 === 7) yield; }
  const hollow = yield* hollows(net), normal = yield* slopes(pos, index), deep = yield* depths(net), dyed = more && (yield* dyesOn(more.rises, net, normal));
  // (In the order of their luck, so that a slower card draws fewer of them, evenly.)
  const mark = SHORES[shore]?.mark, all = (yield* treesOn(net, seed)).filter((one) => !mark || Math.hypot(one.x - mark[0], one.y - mark[1]) > 1.05).sort((a, b) => a.luck - b.luck), spots = new Float64Array(all.length * OF_SPOT.length);
  all.forEach((one, n) => OF_SPOT.forEach((key, k) => { spots[n * OF_SPOT.length + k] = one[key]; }));
  return { many, line, height, pos, index, normal, hollow, frost, deep, spots, ...(noise ? { noise: yield* noiseNumbers() } : {}), ...(more ? { made: { rise: more.rises.rise, before: more.before, hue: made.hue, ...dyed } } : {}) };
}
