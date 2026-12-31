/*! Open Historia — a world's ground in square pieces, each cut into four where he is near © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The globe is six squares, a face of a cube each, and every square four smaller ones, and so on down to steps of about a metre. A piece is named by its face, how often it has been cut
// and where it lies ("2/9/143/77"), so it is the same piece each time. Its points are measured from its own middle, along the globe's axes, so that they are exact at any size. Pure.
import { bundled, CLOSE, FEET, makeColumns, pillared, SIZES } from "./columnShapes.js";
import { packed } from "./columnsPacked.js";
export const SIDE = 32, REACH = 1.75;
const FACES = [[[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]]], Q = Math.PI / 4;
/** The place on the globe of a point of a face, `a` and `b` from -1 to 1, into `out`. */
const placeOf = (face, a, b, out) => { const [m, r, u] = FACES[face], s = Math.tan(a * Q), t = Math.tan(b * Q), k = 1 / Math.sqrt(1 + s * s + t * t); for (let n = 0; n < 3; n += 1) out[n] = (m[n] + r[n] * s + u[n] * t) * k; return out; };
/** Which face a place on the globe is on, and how far along and across it in metres, as a piece's `spot` counts them (from 0 to PERIOD): into `out`. And back: the place of such a spot, `out` with whole metres from the middle of the face. */
export const faceAt = (x, y, z, radius, out, whole = false) => { const a = Math.abs(x), b = Math.abs(y), c = Math.abs(z), face = c >= a && c >= b ? (z > 0 ? 0 : 2) : a >= b ? (x > 0 ? 1 : 3) : y > 0 ? 4 : 5, [m, r, u] = FACES[face], on = m[0] * x + m[1] * y + m[2] * z; out[0] = face; for (let n = 1; n < 3; n += 1) { const w = n === 1 ? r : u, far = Math.atan2(w[0] * x + w[1] * y + w[2] * z, on) * radius; out[n] = whole ? far : ((far % PERIOD) + PERIOD) % PERIOD; } return out; };
export const spotOn = (face, along, across, radius, out) => placeOf(face, along / radius / Q, across / radius / Q, out);
export const nameOf = (face, cut, i, j) => `${face}/${cut}/${i}/${j}`;
export const readName = (name) => name.split("/").map(Number);
export const middleOf = (face, cut, i, j, out = [0, 0, 0]) => { const s = 2 / 2 ** cut; return placeOf(face, -1 + (i + 0.5) * s, -1 + (j + 0.5) * s, out); };
/** How long a side of a piece is, in metres. */
export const longOf = (cut, radius) => (radius * Math.PI) / 2 / 2 ** cut;
/** How often a square is cut at most: until its points lie about a metre apart. */
export const cutsOf = (radius) => Math.max(4, Math.round(Math.log2((radius * Math.PI) / 2 / (SIDE * 1.3))));

/** The same for a world with that theme: a rim between two pools is narrower than a step. */
export const finestOf = (radius, theme = null) => cutsOf(radius) + (theme?.springs || theme?.steps ? 1 : 0);
/** The ground just as the finest pieces have it: the same points, and between them the same two triangles to a square. `ask(x, y, z, step)`: heights.at. Gives { high(x, y, z), water(x, y, z), forget }, for places on a globe of length 1. */
export const netUnder = (ask, radius, cut, most = 60000) => {
  const many = 2 ** cut * SIDE, step = longOf(cut, radius) / SIDE, points = new Map(), out = [0, 0, 0], p = [0, 0, 0];
  const point = (face, i, j) => { const key = (face * (many + 1) + i) * (many + 1) + j; let one = points.get(key); if (!one) { if (points.size > most) points.clear(); placeOf(face, -1 + (i * 2) / many, -1 + (j * 2) / many, p); const it = ask(p[0], p[1], p[2], step); one = [it.high, it.water]; points.set(key, one); } return one; };
  const between = (k) => (x, y, z) => {
    faceAt(x, y, z, 1, out, true); const u = ((out[1] / Q + 1) / 2) * many, v = ((out[2] / Q + 1) / 2) * many, i = Math.min(many - 1, Math.max(0, Math.floor(u))), j = Math.min(many - 1, Math.max(0, Math.floor(v))), s = u - i, t = v - j, face = out[0];
    if ((i + j) % 2) { const b = point(face, i + 1, j)[k], c = point(face, i, j + 1)[k]; if (s + t < 1) { const a = point(face, i, j)[k]; return a + (b - a) * s + (c - a) * t; } const d = point(face, i + 1, j + 1)[k]; return d + (c - d) * (1 - s) + (b - d) * (1 - t); }
    const a = point(face, i, j)[k], d = point(face, i + 1, j + 1)[k]; if (s > t) { const b = point(face, i + 1, j)[k]; return a + (b - a) * s + (d - b) * t; } const c = point(face, i, j + 1)[k]; return a + (c - a) * t + (d - c) * s;
  };
  return { high: between(0), water: between(1), forget: () => points.clear() };
};

// The same net for every piece: its squares, and round it an apron that hangs down, so that no gap shows beside a coarser piece.
const clamp_ = (v, most) => (v < 0 ? 0 : v > most ? most : v), row = SIDE + 1, ROUND = []; for (let n = 0; n < SIDE; n += 1) ROUND.push(n); for (let n = 0; n < SIDE; n += 1) ROUND.push(n * row + SIDE); for (let n = SIDE; n > 0; n -= 1) ROUND.push(SIDE * row + n); for (let n = SIDE; n > 0; n -= 1) ROUND.push(n * row);
export const POINTS = row * row + ROUND.length;
export const netOf = () => { const out = []; for (let j = 0; j < SIDE; j += 1) for (let i = 0; i < SIDE; i += 1) { const a = j * row + i, b = a + 1, c = a + row, d = c + 1; if ((i + j) % 2) out.push(a, b, c, b, d, c); else out.push(a, b, d, a, d, c); } for (let n = 0; n < ROUND.length; n += 1) { const a = ROUND[n], b = ROUND[(n + 1) % ROUND.length], c = row * row + n, d = row * row + ((n + 1) % ROUND.length); out.push(a, c, b, b, c, d); } return Uint16Array.from(out); };
export const PERIOD = 10000; // (In metres: after so many the ground's grain begins anew, so its numbers stay small and exact.)

/** How high the water's sheet lies at one point of the net. Where the point stands out of the water it goes on level under the ground, or it would climb the foot of every cliff that rises straight out of the sea. Where no water is near it lies deep below. */
export const levelAt = (water, high, n, wide) => {
  if (water[n] > -1e8) return water[n];
  let most = -Infinity; for (let b = -wide; b <= wide; b += wide) for (let a = -1; a <= 1; a += 1) { const level = water[n + a + b]; if (level > -1e8 && level < high[n] && level > most) most = level; }
  return most > -Infinity ? most : high[n] - 60;
};
/** How near a point of a piece is to the shore, going by the points round it, into `out` from `to`: from 1, only water round it, over 0, the shore itself, to -1, only land; how far the ground stands over the water there, in metres (60 at most); and how deep the water is there. Between points that lie far apart the shore is a straight line: with these three it is drawn uneven (scene.js SHORE). `n`: which point; `wide`: how many a row of them has; `step`: how far apart they lie. */
export const shoreAt = (water, high, n, wide, step, out, to) => {
  let least = Infinity, most = 0; for (let b = -wide; b <= wide; b += wide) for (let a = -1; a <= 1; a += 1) { const over = water[n + a + b] - high[n + a + b]; if (over < least) least = over; if (over > most) most = over; }
  if (least >= 0 || most <= 0) { out[to] = most > 0 ? 1 : -1; out[to + 1] = 0; out[to + 2] = most; return; }
  // (The points round it count as well, those beside it half as much and those over a corner a quarter: so the line has no steps. But a point that stands well out of the water stays land, or rocks and islets would go under.)
  const bank = Math.min(most, most - least) * 0.3; let sum = 0; for (let b = -1; b <= 1; b += 1) for (let a = -1; a <= 1; a += 1) { const over = water[n + a + b * wide] - high[n + a + b * wide]; sum += (over / (Math.abs(over) + bank)) * (a ? 0.5 : 1) * (b ? 0.5 : 1); }
  out[to] = high[n] - water[n] > step * 0.1 ? Math.min(-0.8, sum / 4) : sum / 4; out[to + 1] = Math.min(60, -least); out[to + 2] = most;
};

/** One piece: { middle: [x, y, z] in metres from the globe's own, position, normal, hue, spot (where on its face, for the grain), dry (how high over the water beside it), patch (height.js), near and from (where on the globe, on a world of plates: lines.js), low (how much higher each point is than the coarser piece has it, and how far off that takes over), was (which way the coarser piece leans there, or null: so that neither the shape of the land nor the light on it jumps where one piece takes the place of another), dyes and skin (on a world made from a description: what colour its ground has from close by and what it is laid with, made/join/), columns: columnsPacked.js, or null, and then net: what is left of its own ground, water: { position, over, shore: shoreAt, and how far apart the points lie } or null, least, most }. */
export const makePiece = (heights, name) => {
  const [face, cut, i0, j0] = readName(name), { radius } = heights, s = 2 / 2 ** cut, long = longOf(cut, radius), step = long / SIDE, wide = SIDE + 3, many = wide * wide, places = new Float64Array(many * 3), high = new Float64Array(many), bent = new Float64Array(many), water = new Float64Array(many), p = [0, 0, 0], middle = [0, 0, 0];
  const position = new Float32Array(POINTS * 3), normal = new Float32Array(POINTS * 3), hue = new Float32Array(POINTS * 3), spot = new Float32Array(POINTS * 2), low = new Float32Array(POINTS * 2), over_ = new Float32Array(POINTS).fill(99), dyes = heights.paint ? new Uint8Array(POINTS * 4) : null, skin = dyes && new Uint8Array(POINTS * 4), patch = new Float32Array(POINTS * 2), near = heights.plates ? new Float32Array(POINTS * 3) : null, from = near && new Float32Array(POINTS * 3); let least = Infinity, most = -Infinity, wet = false; const tall = heights.columns && cutsOf(radius) - cut < SIZES ? new Float32Array(many * 3) : null;
  // (On a world with straight edges a point beside one is moved onto it: `onto`, how far along and across.)
  const onto = heights.onto ? new Float32Array(many * 2) : null, move = [0, 0];
  for (let j = -1; j <= SIDE + 1; j += 1) for (let i = -1; i <= SIDE + 1; i += 1) {
    const n = (j + 1) * wide + i + 1, a_ = -1 + (i0 + i / SIDE) * s, b_ = -1 + (j0 + j / SIDE) * s; placeOf(face, a_, b_, p); if (onto) { heights.onto(p[0], p[1], p[2], step, move, (i % SIDE ? 0 : 1) + (j % SIDE ? 0 : 2)); onto[n * 2] = move[0]; onto[n * 2 + 1] = move[1]; if (move[0] || move[1]) placeOf(face, a_ + move[0] / radius / Q, b_ + move[1] / radius / Q, p); }
    const inside = i >= 0 && j >= 0 && i <= SIDE && j <= SIDE, it = heights.at(p[0], p[1], p[2], step, inside); high[n] = it.high; bent[n] = it.high + (it.dent || 0); water[n] = it.water; if (tall) tall.set([it.high - it.level, it.wall, it.free], n * 3); places[n * 3] = p[0]; places[n * 3 + 1] = p[1]; places[n * 3 + 2] = p[2];
    if (inside) { hue.set(it.hue, (j * row + i) * 3); patch.set(it.patch, (j * row + i) * 2); if (it.high < least) least = it.high; if (it.high > most) most = it.high; if (it.water > it.high) wet = true; }
  }
  // (Where the points lie on the edges, the coarser piece is as the ground is with its own fineness, all the way between them too. Everywhere else the ground has the more shapes the closer its points lie: what the coarser piece has at every second of them is asked for, or what is new in this one would stand there from one picture to the next.)
  let rough = high; if (onto && cut > 0 && step < 30) { rough = Float64Array.from(high); for (let j = 0; j <= SIDE; j += 1) for (let i = 0; i <= SIDE; i += 1) { const n = (j + 1) * wide + i + 1; rough[n] = heights.at(places[n * 3], places[n * 3 + 1], places[n * 3 + 2], step * 2, false).high; } }
  // (Its lean as well, from the points round each: `was`. A measured world has the same ground at any fineness.)
  const was = cut > 0 && !onto && !heights.columns && !heights.ready ? new Int16Array(POINTS * 4) : null; if (was) {
    const half = SIDE / 2 + 3, out = new Float64Array(half * half * 3), leant = new Float64Array(row * row * 3), q = [0, 0, 0]; rough = Float64Array.from(high);
    for (let j = -1; j <= SIDE / 2 + 1; j += 1) for (let i = -1; i <= SIDE / 2 + 1; i += 1) { placeOf(face, -1 + (i0 + (i * 2) / SIDE) * s, -1 + (j0 + (j * 2) / SIDE) * s, q); const it = heights.at(q[0], q[1], q[2], step * 2), far = radius + it.high + (it.dent || 0), k = ((j + 1) * half + i + 1) * 3; for (let a = 0; a < 3; a += 1) out[k + a] = q[a] * far; if (i >= 0 && j >= 0 && i * 2 <= SIDE && j * 2 <= SIDE) rough[(j * 2 + 1) * wide + i * 2 + 1] = it.high; }
    for (let j = 0; j <= SIDE; j += 2) for (let i = 0; i <= SIDE; i += 2) { const k = ((j / 2 + 1) * half + i / 2 + 1) * 3, a = [0, 1, 2].map((n) => out[k + 3 + n] - out[k - 3 + n]), b = [0, 1, 2].map((n) => out[k + half * 3 + n] - out[k - half * 3 + n]), x = a[1] * b[2] - a[2] * b[1], y = a[2] * b[0] - a[0] * b[2], z = a[0] * b[1] - a[1] * b[0], l = Math.hypot(x, y, z) || 1; leant.set([x / l, y / l, z / l], (j * row + i) * 3); }
    for (let j = 0; j <= SIDE; j += 1) for (let i = 0; i <= SIDE; i += 1) { const o = j * row + i, [a, b] = i % 2 && j % 2 ? (((i - 1) / 2 + (j - 1) / 2 + (i0 % 2) * (SIDE / 2) + (j0 % 2) * (SIDE / 2)) % 2 ? [o - row + 1, o + row - 1] : [o - row - 1, o + row + 1]) : i % 2 ? [o - 1, o + 1] : j % 2 ? [o - row, o + row] : [o, o]; for (let n = 0; n < 3; n += 1) was[o * 4 + n] = Math.round((leant[a * 3 + n] + leant[b * 3 + n]) * 0.5 * 32767); }
  }
  middleOf(face, cut, i0, j0, middle); const mid = radius + high[((SIDE >> 1) + 1) * wide + (SIDE >> 1) + 1]; for (let n = 0; n < 3; n += 1) middle[n] *= mid;
  const at = (n, a) => places[n * 3 + a] * (radius + high[n]) - middle[a], leans = (n, a) => places[n * 3 + a] * (radius + bent[n]), sx = (((-1 + i0 * s) * Q * radius) % PERIOD + PERIOD) % PERIOD, sy = (((-1 + j0 * s) * Q * radius) % PERIOD + PERIOD) % PERIOD, range = long * 2 * ((heights.columns && CLOSE[cutsOf(radius) - cut]) || REACH);
  for (let j = 0; j <= SIDE; j += 1) for (let i = 0; i <= SIDE; i += 1) {
    const n = (j + 1) * wide + i + 1, o = j * row + i, ax = leans(n + 1, 0) - leans(n - 1, 0), ay = leans(n + 1, 1) - leans(n - 1, 1), az = leans(n + 1, 2) - leans(n - 1, 2), bx = leans(n + wide, 0) - leans(n - wide, 0), by = leans(n + wide, 1) - leans(n - wide, 1), bz = leans(n + wide, 2) - leans(n - wide, 2); let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    position[o * 3] = at(n, 0); position[o * 3 + 1] = at(n, 1); position[o * 3 + 2] = at(n, 2); normal[o * 3] = nx; normal[o * 3 + 1] = ny; normal[o * 3 + 2] = nz; over_[o] = Math.min(99, high[n] - water[n]); spot[o * 2] = sx + i * step + (onto ? onto[n * 2] : 0); spot[o * 2 + 1] = sy + j * step + (onto ? onto[n * 2 + 1] : 0);
    // (A coarser piece has every second point. Between two of them it goes straight, over a square along the same corner as its net.)
    const io = i % 2, jo = j % 2; let over = 0; if (onto) over = rough[n]; else if (io && jo) { const way = ((i - 1) / 2 + (j - 1) / 2 + (i0 % 2) * (SIDE / 2) + (j0 % 2) * (SIDE / 2)) % 2; over = way ? (rough[n - wide + 1] + rough[n + wide - 1]) / 2 : (rough[n - wide - 1] + rough[n + wide + 1]) / 2; } else if (io) over = (rough[n - 1] + rough[n + 1]) / 2; else if (jo) over = (rough[n - wide] + rough[n + wide]) / 2; else over = rough[n];
    low[o * 2] = cut > 0 ? high[n] - over : 0; low[o * 2 + 1] = range; if (dyes) heights.paint(places[n * 3], places[n * 3 + 1], places[n * 3 + 2], step, high[n], nx * places[n * 3] + ny * places[n * 3 + 1] + nz * places[n * 3 + 2], dyes, skin, o * 4);
  }
  // (Deep under water, and not beside a shore, the ground has the water's own colour: where two pieces of a lake meet it shows between them for a dot here and there, and a pale ground drew a line of dots across the lake.)
  if (wet && heights.under) for (let j = 0; j <= SIDE; j += 1) for (let i = 0; i <= SIDE; i += 1) { const n = (j + 1) * wide + i + 1, deep = Math.min(...[0, 1, -1, wide, -wide].map((k) => water[n + k] - high[n + k])), t = Math.max(0, Math.min(1, (deep - 4) / 5)); for (let a = 0; a < 3 && t > 0; a += 1) hue[(j * row + i) * 3 + a] += (heights.under[a] - hue[(j * row + i) * 3 + a]) * t; }
  // (Not far off under a clear sea: looked at along its edge the apron would show there as a line on the water.)
  const hangs = Math.max(step * 1.5, (most - least) * 0.12); for (let n = 0; n < ROUND.length; n += 1) { const a = ROUND[n], b = row * row + n, i = a % row, j = (a - i) / row, q = (j + 1) * wide + i + 1, down = heights.clear && step > 20 && water[q] - high[q] > 1 ? 0 : hangs; for (let k = 0; k < 3; k += 1) { position[b * 3 + k] = position[a * 3 + k] - places[q * 3 + k] * down; normal[b * 3 + k] = normal[a * 3 + k]; hue[b * 3 + k] = hue[a * 3 + k]; } over_[b] = over_[a]; for (let k = 0; k < 2; k += 1) { patch[b * 2 + k] = patch[a * 2 + k]; spot[b * 2 + k] = spot[a * 2 + k]; low[b * 2 + k] = low[a * 2 + k]; } if (was) for (let k = 0; k < 3; k += 1) was[b * 4 + k] = was[a * 4 + k]; if (dyes) for (let k = 0; k < 4; k += 1) { dyes[b * 4 + k] = dyes[a * 4 + k]; skin[b * 4 + k] = skin[a * 4 + k]; } }
  if (near) { const its = middleOf(face, cut, i0, j0).map((v) => Math.round(v * radius)); for (let n = 0; n < POINTS; n += 1) { const a = n < row * row ? n : ROUND[n - row * row], i = a % row, q = ((a - i) / row + 1) * wide + i + 1; for (let k = 0; k < 3; k += 1) { from[n * 3 + k] = its[k]; near[n * 3 + k] = places[q * 3 + k] * radius - its[k]; } } }
  let sheet = null; if (wet) { sheet = { position: new Float32Array(row * row * 3), over: new Float32Array(row * row), shore: new Float32Array(row * row * 4) }; for (let j = 0; j <= SIDE; j += 1) for (let i = 0; i <= SIDE; i += 1) { const n = (j + 1) * wide + i + 1, o = j * row + i, level = levelAt(water, high, n, wide); for (let a = 0; a < 3; a += 1) sheet.position[o * 3 + a] = places[n * 3 + a] * (radius + level) - middle[a]; sheet.over[o] = water[n] - high[n]; shoreAt(water, high, n, wide, step, sheet.shore, o * 4); sheet.shore[o * 4 + 3] = step; } }
  // (Where columns stand, they are the ground: nothing is left of the net there.)
  let columns = null, net = null; if (tall) {
    const size_ = cutsOf(radius) - cut, full = !size_, by = bundled(size_), of = (i, j) => { const n = ((j + 1) * wide + i + 1) * 3; return tall.subarray(n, n + 3); }, has_ = new Uint8Array(SIDE * SIDE), next_ = new Uint8Array(SIDE * SIDE / 4), last = size_ === SIZES - 1; for (let j = 0; j < SIDE; j += 1) for (let i = 0; i < SIDE; i += 1) { has_[j * SIDE + i] = pillared(of, i, j, 1, step, full, size_ <= FEET) ? 1 : 0; if (!last && i % 2 === 0 && j % 2 === 0) next_[(j / 2) * (SIDE / 2) + i / 2] = pillared(of, i, j, 2, step * 2, false, size_ < FEET) ? 1 : 0; }
    const x = (-1 + i0 * s) * Q * radius, y = (-1 + j0 * s) * Q * radius, coarse = (u, v) => { const i = clamp_(Math.floor(u / 2), SIDE / 2 - 1), j = clamp_(Math.floor(v / 2), SIDE / 2 - 1); if (next_[j * (SIDE / 2) + i]) return null; const f = u / 2 - i, g = v / 2 - j, h = (a, b) => high[((j + b) * 2 + 1) * wide + (i + a) * 2 + 1]; return (h(0, 0) * (1 - f) + h(1, 0) * f) * (1 - g) + (h(0, 1) * (1 - f) + h(1, 1) * f) * g; };
    // (Its own squares, and one more all round.)
    const lies = (u, v) => { const i = Math.floor(u), j = Math.floor(v); if (i < -1 || j < -1 || i > SIDE || j > SIDE) return Infinity; const f = u - i, g = v - j, n = (j + 1) * wide + i + 1; return (high[n] * (1 - f) + high[n + 1] * f) * (1 - g) + (high[n + wide] * (1 - f) + high[n + wide + 1] * f) * g; };
    const strays = (u, v) => { const i = Math.floor((u - x) / step), j = Math.floor((v - y) / step); if (i < 0 || j < 0 || i >= SIDE || j >= SIDE) return false; const [up, , free] = of(i, j); return up > 0.3 && free > 0.5; };
    if (has_.includes(1) || size_ === 1) {
      columns = packed(makeColumns({ top: (i, j) => heights.columns.of(face, i, j, by), by, x, y, step, side: SIDE, has: (i, j) => has_[j * SIDE + i] > 0, range, spot: { x: sx, y: sy }, fine: full, strays: size_ === 1 ? strays : undefined, level: (u, v) => coarse((u - x) / step, (v - y) / step), ground: (u, v) => lies((u - x) / step, (v - y) / step), put: (u, v, up, out) => { placeOf(face, u / radius / Q, v / radius / Q, out); for (let n = 0; n < 3; n += 1) out[n] = out[n] * (radius + up) - middle[n]; } }), range);
      const own = netOf(), left = []; for (let n = 0; n < own.length; n += 6) { const k = n / 6, m = (k - SIDE * SIDE), i = k < SIDE * SIDE ? k % SIDE : m < SIDE ? m : m < SIDE * 2 ? SIDE - 1 : m < SIDE * 3 ? SIDE * 3 - 1 - m : 0, j = k < SIDE * SIDE ? Math.floor(k / SIDE) : m < SIDE ? 0 : m < SIDE * 2 ? m - SIDE : m < SIDE * 3 ? SIDE - 1 : SIDE * 4 - 1 - m; if (!has_[j * SIDE + i]) for (let q = 0; q < 6; q += 1) left.push(own[n + q]); } net = Uint16Array.from(left);
    } }
  return { name, columns, net, middle, position, normal, hue, spot, low, was, dyes, skin, dry: over_, patch, near, from, water: sheet, least, most };
};
/** Where the points of a piece lie on the globe, those round its edge as well: [x, y, z] one after the other; and how far apart they are, in metres. (For whoever has to fetch something before it can be made.) */
export const pointsIn = (name, radius) => { const [face, cut, i0, j0] = readName(name), s = 2 / 2 ** cut, p = [0, 0, 0], places = []; for (let j = -1; j <= SIDE + 1; j += 1) for (let i = -1; i <= SIDE + 1; i += 1) { placeOf(face, -1 + (i0 + i / SIDE) * s, -1 + (j0 + j / SIDE) * s, p); places.push(...p); } return { places, step: longOf(cut, radius) / SIDE }; };
/** The net of a piece's water. */
export const sheetOf = () => { const out = []; for (let j = 0; j < SIDE; j += 1) for (let i = 0; i < SIDE; i += 1) { const a = j * row + i, b = a + 1, c = a + row, d = c + 1; out.push(a, b, d, a, d, c); } return Uint16Array.from(out); };

/** Which pieces are to be seen from a place: `eye` [x, y, z] in metres from the globe's middle; `over`: how high he is over the ground below him; `has(name)`: whether a piece is there.
    Gives { show: [names], want: [[name, how much it is wanted]], under: [those it needs to have to get there, seen or not] }. Where a piece isn't there yet, the coarser one stays. */
export const choose = ({ eye, over, radius, cuts, has, least = -9000, most = 12000, reach = REACH, close = [] }) => {
  const show = [], want = [], under = [], far = Math.hypot(...eye), dir = eye.map((v) => v / far), low = radius + least, sees = Math.min(90000 + over * 14, Math.sqrt(Math.max(0, far * far - low * low)) + Math.sqrt((radius + most) ** 2 - low * low)), m = [0, 0, 0];
  const away = (face, cut, i, j) => { middleOf(face, cut, i, j, m); const off = Math.acos(Math.max(-1, Math.min(1, m[0] * dir[0] + m[1] * dir[1] + m[2] * dir[2]))) * radius; return Math.hypot(Math.max(0, off - longOf(cut, radius) * 0.72), over); };
  const visit = (face, cut, i, j) => {
    const long = longOf(cut, radius), d = away(face, cut, i, j), name = nameOf(face, cut, i, j); if (cut > 1 && d > sees) return;
    if (cut < cuts && d < long * (close[cuts - cut - 1] || reach)) { const four = [[i * 2, j * 2], [i * 2 + 1, j * 2], [i * 2, j * 2 + 1], [i * 2 + 1, j * 2 + 1]]; let all = true; for (const [a, b] of four) { const its = nameOf(face, cut + 1, a, b); if (!has(its)) { all = false; want.push([its, long / (d + long) + 1 / (cut + 1)]); } } if (all) { for (const [a, b] of four) under.push(nameOf(face, cut + 1, a, b)); for (const [a, b] of four) visit(face, cut + 1, a, b); return; } }
    if (has(name)) show.push(name); else want.push([name, 9]);
  };
  for (let face = 0; face < 6; face += 1) visit(face, 0, 0, 0); return { show, want, under };
};
/** How many pieces are still missing before all is there that is to be seen from a place, down to the finest; what it is told is as for `choose`. (What `choose` wants is only the next step: the finer ones are asked for once the coarser ones are there, so that list is short long before the ground is.) */
export const lacking = (seen) => choose({ ...seen, has: () => true }).show.filter((name) => !seen.has(name)).length;
/** Whether waiting for a ground still helps: some of it may never come, without the internet say, and nobody is kept waiting for that. `over(missing, version, now)`, once a picture: true once nothing new has come for `ms`, that is neither fewer missing than ever nor another `version` of its heights; `anew()`: for the next place. */
export const createWaiting = (ms = 20000) => { let least = Infinity, had, since = 0; return { over(missing, version, now) { if (missing < least || version !== had) { least = Math.min(least, missing); had = version; since = now; } return now - since > ms; }, anew() { least = Infinity; had = undefined; } }; };
/** Which pieces can go, the longest unused first, once there are more than `most`. `used`: name and the round it was last used in; `now`: this round. One that finer ones lie in, or that only lies behind the horizon,
    is used as well: without it all the ground round him would be coarse again until it was made anew. */
export const leftBehind = (used, now, most) => { if (used.length <= most) return []; return used.filter(([name, last]) => now - last > 240 && Number(name.split("/")[1]) > 2).sort((a, b) => a[1] - b[1]).slice(0, used.length - most).map(([name]) => name); };
