/*! Open Historia: how a ship made of many small things looks from far off © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A ship we built has tens of thousands of small plates, ledges and windows. Where it is only a hundred dots long on the screen each of them is smaller than a dot,
// so which of them is seen changes with every picture: it would sparkle. So each corner of it also knows how its neighbourhood looks as a whole (what colour, which way
// it faces, how much of it is in its side's colour and how much shines), and from far off it is painted by that. Pure sums, no picture.
const PARTS = 32, WIDE = PARTS + 3, EACH = 10, SIDES = 6, made = new WeakMap();

const reckon = ({ points, places, normals, tone, own, stuff, corners }) => {
  let big = 0; for (let n = 0; n < points * 3; n += 1) big = Math.max(big, Math.abs(places[n]));
  // Of each part of it, by the way it faces: how much, its colour (3), its way (3), its side's share, its light, and how much of it isn't its side's.
  const cell = (2 * big) / PARTS || 1, sums = new Float32Array(WIDE ** 3 * SIDES * EACH), whole = new Map(), full = new Uint8Array(WIDE ** 3), at = new Int32Array(points), calm = new Uint16Array(points * 4), part = (v) => Math.floor((v + big) / cell) + 1;
  for (let n = 0; n < points; n += 1) {
    const x = normals[n * 3], y = normals[n * 3 + 1], z = normals[n * 3 + 2], a = Math.abs(x), b = Math.abs(y), c = Math.abs(z);
    at[n] = ((part(places[n * 3]) * WIDE + part(places[n * 3 + 1])) * WIDE + part(places[n * 3 + 2])) * SIDES + (a > b && a > c ? (x > 0 ? 0 : 1) : b > c ? (y > 0 ? 2 : 3) : z > 0 ? 4 : 5);
  }
  for (let n = 0; n < corners.length; n += 3) {
    const p = corners[n] * 3, q = corners[n + 1] * 3, r = corners[n + 2] * 3, ax = places[q] - places[p], ay = places[q + 1] - places[p + 1], az = places[q + 2] - places[p + 2], bx = places[r] - places[p], by = places[r + 1] - places[p + 1], bz = places[r + 2] - places[p + 2];
    const much = Math.sqrt((ay * bz - az * by) ** 2 + (az * bx - ax * bz) ** 2 + (ax * by - ay * bx) ** 2) / 6; if (!(much > 0)) continue;
    for (let k = 0; k < 3; k += 1) {
      // (What is shut in counts little: nobody sees it.)
      const one = corners[n + k], open = stuff[one * 4 + 2], seen = much * (0.03 + open * open), to = at[one] * EACH, lit = (0.5 + 0.5 * open) * seen; sums[to] += seen; full[Math.floor(at[one] / SIDES)] = 1;
      if (own[one] > 4.5) sums[to + 7] += seen; else { sums[to + 9] += seen; sums[to + 1] += tone[one * 3] * lit; sums[to + 2] += tone[one * 3 + 1] * lit; sums[to + 3] += tone[one * 3 + 2] * lit; }
      sums[to + 4] += normals[one * 3] * seen; sums[to + 5] += normals[one * 3 + 1] * seen; sums[to + 6] += normals[one * 3 + 2] * seen; sums[to + 8] += stuff[one * 4 + 1] * seen;
    }
  }
  // Each part with those beside it, so that no edge is seen between two, as the four numbers of a corner.
  const all = new Float64Array(SIDES * EACH), round = (key) => {
    const place = Math.floor(key / SIDES), way = key % SIDES; all.fill(0);
    for (let i = -1; i <= 1; i += 1) for (let j = -1; j <= 1; j += 1) for (let k = -1; k <= 1; k += 1) { const near = 1 / (1 + 5 * (i * i + j * j + k * k)), beside = place + (i * WIDE + j) * WIDE + k, from = beside * SIDES * EACH; if (full[beside]) for (let d = 0; d < SIDES * EACH; d += 1) all[d] += sums[from + d] * near; }
    // (The small ledges on a wall are painted as the wall they stand on; two large sides stay two.)
    let most = way; for (let side = 0; side < SIDES; side += 1) if (all[side * EACH] > all[most * EACH]) most = side;
    const mine = Math.min(1, Math.max(0, (all[way * EACH] / (all[most * EACH] || 1) - 0.45) / 0.3)), sum = (d) => all[way * EACH + d] * mine + all[most * EACH + d] * (1 - mine), long = Math.hypot(sum(4), sum(5), sum(6)) || 1, flat = sum(9) || 1, much = sum(0) || 1;
    return [0, 1, 2].map((d) => 256 * Math.round(255 * Math.min(1, Math.sqrt(sum(1 + d) / flat))) + Math.round(127.5 + (127.5 * sum(4 + d)) / long)).concat(256 * Math.round((255 * sum(7)) / much) + Math.round(255 * Math.min(1, sum(8) / much)));
  };
  for (let n = 0; n < points; n += 1) { let it = whole.get(at[n]); if (!it) whole.set(at[n], (it = round(at[n]))); for (let d = 0; d < 4; d += 1) calm[n * 4 + d] = it[d]; }
  return calm;
};
/** Of a ship's part: `places`, `normals`, `tone` (3 each), `own` (5: it wears its side's colour), `stuff` (4: metal, light, how open, lamp) of `points` corners, `corners`: three to a face. Gives four numbers of two bytes for each corner. High bytes: the root of its colour, and how much is its side's; low bytes: which way it looks (0 to 255), and how much of it shines. (Two in one, as a graphics card takes only sixteen lists.) */
export const calmOf = (part) => { let calm = made.get(part); if (!calm) made.set(part, (calm = reckon(part))); return calm; };
