/*! Open Historia — made worlds: a huge city, what stands where and what moves in it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure, and of no style of its own: which shapes there are comes from the people's own kit. `say.city` names districts, what stays free, the great single buildings, ways, and lanes for whatever flies, glides or swims.
//   foot     how high the feet of the towers lie (under the sea, where there is one)
//   reach    how far the city goes out from 0,0; `every`: a tower for each square of so many metres; `fill`: as many again between them, so much lower
//   districts [{ name, at: [x, z], wide, high, shapes: [[shape, how many times higher than wide to one side], …], tints }]: towers are of the district nearest them and as high as the hills of all of them together
//   under    { every, high: [least, most], shapes: [[shape, how many times higher than wide], …] }: what stands on the floor of the sea, nowhere higher than the water
//   free     [{ at: [x, z], r } or { along: [[x, z], …], wide }]: squares, waters, streets
//   marks    [{ shape, at: [x, z], y, turn, wide, tall }]
//   ways     [{ shape, along: [[x, y, z], …], long, wide, paved, walk }]: laid from pieces so long. `paved`: one can walk on it, at 0. `walk`: the people of the city go along it; such a way needs no shape, so a broad avenue may have several beside its trees and benches
//   floors   [{ name, at: [x, z], r, shape, stem }]: round squares at 0, `floor` if no other shape is named ("none": something else is the floor). `rail`: the shape of 4 metres that is set along every edge of ways and floors where nothing joins
//   places   [{ what, at: [x, z], turn }]: where the people of the city do something (crowd/ofCity.js); `trams`: the lanes that halt for them
//   lanes    [{ shape, along, every, speed, size, loose, halts }]: a thing every so many metres; `halts`: all stand still together after each such stretch, as trams do
import { clamp, hash, mix, rgb } from "./noise.js";
import { ROW } from "./spread.js";

const TURN = Math.PI * 2, WHITE = [1, 1, 1];
export const CITY = 512; // (How wide a square is that is worked out at once.)
/** A bent line through points, measured out evenly: at(metres) gives [x, y, z, turn]. */
export const lineOf = (points) => {
  const n = points.length - 1, on = (t) => { const s = Math.min(n - 1, Math.floor(t * n)), k = t * n - s, p = (i) => points[clamp(i, 0, n)], [a, b, c, d] = [p(s - 1), p(s), p(s + 1), p(s + 2)]; return b.map((_, i) => 0.5 * (2 * b[i] + (c[i] - a[i]) * k + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * k * k + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * k * k * k)); };
  const fine = n * 40, raw = Array.from({ length: fine + 1 }, (_, i) => on(i / fine)), run = [0]; for (let i = 1; i <= fine; i += 1) run.push(run[i - 1] + Math.hypot(...raw[i].map((v, k) => v - raw[i - 1][k])));
  const long = run[fine], many = Math.max(2, Math.ceil(long / 8)), out = new Float32Array((many + 1) * 4); for (let i = 0, k = 0; i <= many; i += 1) { const want = (i / many) * long; while (k < fine - 1 && run[k + 1] < want) k += 1; const f = clamp((want - run[k]) / (run[k + 1] - run[k] || 1)); for (let q = 0; q < 3; q += 1) out[i * 4 + q] = mix(raw[k][q], raw[k + 1][q], f); }
  for (let i = 0; i <= many; i += 1) { const a = Math.max(0, i - 1) * 4, b = Math.min(many, i + 1) * 4; out[i * 4 + 3] = Math.atan2(out[b] - out[a], -(out[b + 2] - out[a + 2])); if (i) { const was = out[i * 4 - 1]; out[i * 4 + 3] += Math.round((was - out[i * 4 + 3]) / TURN) * TURN; } }
  return { long, at(s, to = [0, 0, 0, 0]) { const t = clamp(s / long) * many, i = Math.min(many - 1, Math.floor(t)), f = t - i; for (let q = 0; q < 4; q += 1) to[q] = mix(out[i * 4 + q], out[i * 4 + 4 + q], f); return to; } };
};
const beside = (along) => (x, z) => { let least = 1e9; for (let n = 1; n < along.length; n += 1) { const [ax, az] = along[n - 1], dx = along[n][0] - ax, dz = along[n][1] - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)); least = Math.min(least, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return least; };

export const createCity = (say, seed = 1) => {
  const tints = say.districts.map((one) => (one.tints || []).map(rgb)), off = (say.free || []).map((one) => { if (one.at) return (x, z) => Math.hypot(x - one.at[0], z - one.at[1]) - one.r; const far = beside(one.along); return (x, z) => far(x, z) - one.wide / 2; }), ways = (say.ways || []).map((one) => ({ ...one, line: lineOf(one.along) }));
  const free = (x, z) => { let least = 1e9; for (const one of off) least = Math.min(least, one(x, z)); return least; };
  // What is paved: how far outside it (under 0: on it).
  const floors = say.floors || [], paved = ways.filter((one) => one.paved).map((one) => { const line = [], p = [0, 0, 0, 0], many = Math.max(1, Math.ceil(one.line.long / 40)); for (let k = 0; k <= many; k += 1) { one.line.at((k / many) * one.line.long, p); line.push([p[0], p[2]]); } const off_ = beside(line); return { ...one, off: (x, z) => off_(x, z) - one.wide / 2, box: [Math.min(...line.map((q) => q[0])) - one.wide, Math.max(...line.map((q) => q[0])) + one.wide, Math.min(...line.map((q) => q[1])) - one.wide, Math.max(...line.map((q) => q[1])) + one.wide] }; });
  const besides = (x, z) => { let least = 1e9; for (const one of floors) least = Math.min(least, Math.hypot(x - one.at[0], z - one.at[1]) - one.r); for (const one of paved) { const [a, b, c, d] = one.box; if (x > a && x < b && z > c && z < d) least = Math.min(least, one.off(x, z)); } return least; };
  /** How high a bent way (a bridge) lies there; 0 beside all of them. */
  const bows = paved.filter((one) => one.own).map((one) => { const p = [0, 0, 0, 0], many = Math.ceil(one.line.long / 0.5), line = Array.from({ length: many + 1 }, (_, k) => { one.line.at((k / many) * one.line.long, p); return [p[0], p[1], p[2]]; }); return { ...one, line }; }), deck = (x, z) => { let high = 0; for (const { line, off, wide, box: [a, b, c, d] } of bows) { if (x < a || x > b || z < c - wide || z > d + wide || off(x, z) > 0.3) continue; let least = 1e9, y = 0; for (let k = 1; k < line.length; k += 1) { const p = line[k - 1], q = line[k], dx = q[0] - p[0], dz = q[2] - p[2], t = clamp(((x - p[0]) * dx + (z - p[2]) * dz) / (dx * dx + dz * dz || 1)), far = (x - p[0] - dx * t) ** 2 + (z - p[2] - dz * t) ** 2; if (far < least) { least = far; y = mix(p[1], q[1], t); } } high = Math.max(high, y); } return high; };
  // Rails: along every edge where the next step would lead nowhere.
  const rails = []; if (say.rail) { const set = (x, z, turn, long) => { const a = Math.sin(turn), b = -Math.cos(turn), c = Math.cos(turn), d = Math.sin(turn), e = long / 2 - 0.2; if ([-e, 0, e].every((k) => besides(x + a * 0.9 + c * k, z + b * 0.9 + d * k) > 0.35)) rails.push([x, z, turn, long / 4]); }; for (const { at: [x, z], r } of floors) { const many = Math.round((TURN * (r - 0.35)) / 4); for (let k = 0; k < many; k += 1) { const a = (k / many) * TURN; set(x + Math.sin(a) * (r - 0.35), z - Math.cos(a) * (r - 0.35), a, (TURN * (r - 0.35)) / many); } } const p = [0, 0, 0, 0]; for (const { line, wide, open = 0, own } of paved) { if (own) continue; const many = Math.round(line.long / 4), long = line.long / many; for (let k = 0; k < many; k += 1) for (const side of [-1, 1]) { if (side === open || open === 2) continue; line.at((k + 0.5) * long, p); set(p[0] + Math.cos(p[3]) * side * (wide / 2 - 0.35), p[2] + Math.sin(p[3]) * side * (wide / 2 - 0.35), p[3] + (side * Math.PI) / 2, long); } } }
  /** Which district it is there, and how high one builds: [number of the district, metres]. */
  const at = (x, z) => { let which = 0, least = 1e9, high = say.low ?? 80; for (const [n, one] of say.districts.entries()) { const d = Math.hypot(x - one.at[0], z - one.at[1]) / one.wide; high += one.high * Math.exp(-d * d); if (d < least) { least = d; which = n; } } return [which, high]; };
  const towers = (put, i, j, every, k, own) => {
    const x0 = i * CITY, z0 = j * CITY; for (let a = Math.ceil(x0 / every); a * every < x0 + CITY; a += 1) for (let b = Math.ceil(z0 / every); b * every < z0 + CITY; b += 1) {
      const x = (a + 0.7 * (hash(a, b, own) - 0.5)) * every, z = (b + 0.7 * (hash(a, b, own + 1) - 0.5)) * every; if (Math.hypot(x, z) > say.reach) continue; const [which, hill] = at(x, z), high = hill * k * (0.55 + 0.75 * hash(a, b, own + 2) ** 1.4); if (high < (say.least ?? 50)) continue;
      const { shapes } = say.districts[which], [shape, slim] = shapes[Math.floor(hash(a, b, own + 3) * shapes.length)], wide = Math.min(every * 0.46, (high / slim) * (0.85 + 0.4 * hash(a, b, own + 4))); if (free(x, z) < wide) continue;
      const dye = tints[which], tint = dye.length ? dye[Math.floor(hash(a, b, own + 5) * dye.length)] : WHITE, light = 0.9 + 0.12 * hash(a, b, own + 6); put(shape, x, say.foot, z, hash(a, b, own + 7) * TURN, wide, high, [tint[0] * light, tint[1] * light, tint[2] * light], hash(a, b, own + 8));
    }
  };
  /** What stands in one square: spread.js's lists. */
  const rowsIn = (i, j) => {
    const out = {}, put = (shape, x, y, z, turn, wide, tall, tint, luck) => { (out[shape] ||= []).push(x, y, z, turn, wide, tall, tint[0], tint[1], tint[2], luck); }, here = (x, z) => Math.floor(x / CITY) === i && Math.floor(z / CITY) === j;
    if (Math.hypot(Math.max(0, Math.abs((i + 0.5) * CITY) - CITY / 2), Math.max(0, Math.abs((j + 0.5) * CITY) - CITY / 2)) < say.reach) { towers(put, i, j, say.every, 1, seed + 40); if (say.fill) towers(put, i, j, say.every * 0.56, say.fill, seed + 80); }
    if (say.under) { const { every, high, shapes, reach = say.reach } = say.under, own = seed + 120, x0 = i * CITY, z0 = j * CITY; for (let a = Math.ceil(x0 / every); a * every < x0 + CITY; a += 1) for (let b = Math.ceil(z0 / every); b * every < z0 + CITY; b += 1) { const x = (a + 0.8 * (hash(a, b, own) - 0.5)) * every, z = (b + 0.8 * (hash(a, b, own + 1) - 0.5)) * every; if (Math.hypot(x, z) > reach || !here(x, z)) continue; const [shape, slim] = shapes[Math.floor(hash(a, b, own + 2) * shapes.length)], tall = mix(high[0], high[1], hash(a, b, own + 3) ** 1.5); put(shape, x, say.foot, z, hash(a, b, own + 4) * TURN, tall / slim, tall, WHITE, hash(a, b, own + 5)); } }
    for (const [n, one] of (say.marks || []).entries()) if (here(...one.at)) put(one.shape, one.at[0], one.y ?? say.foot, one.at[1], one.turn ?? 0, one.wide ?? 1, one.tall ?? 1, one.tint ? rgb(one.tint) : WHITE, hash(n, 3, seed));
    for (const [n, one] of floors.entries()) if (one.shape !== "none" && here(...one.at)) { put(one.shape || "floor", one.at[0], 0, one.at[1], one.turn ?? 0, one.r, 1, WHITE, hash(n, 4, seed)); if (one.stem) put(one.stem, one.at[0], say.foot, one.at[1], n, one.r * 0.3, -say.foot - 3, WHITE, hash(n, 5, seed)); }
    for (const [x, z, turn, long] of rails) if (here(x, z)) put(say.rail, x, 0, z, turn, long, 1, WHITE, 0.5);
    for (const [n, way] of ways.entries()) if (way.shape) { const step = way.long - 0.4, p = [0, 0, 0, 0]; for (let k = 0; (k + 0.5) * step < way.line.long; k += 1) { way.line.at((k + 0.5) * step, p); if (here(p[0], p[2])) put(way.shape, p[0], p[1] - (way.paved ? 0.045 : 0), p[2], p[3], 1, 1, WHITE, hash(k, n, seed)); } }
    return Object.fromEntries(Object.entries(out).map(([name, row]) => [name, new Float32Array(row)]));
  };
  return { say, at, free, rowsIn, ways, besides, deck, rails };
};

/** Where all is that moves in the lanes at a time: `rows(seconds)` gives { shape: [list, how many] }; the lists are used again. Nothing is carried from one picture to the next, and at both ends of a lane things grow out of nothing far off. */
export const createLanes = (lanes, seed = 1) => {
  const all = lanes.map((one, n) => ({ ...one, n, line: lineOf(one.along) })).map((one) => ({ ...one, many: Math.max(1, Math.floor(one.line.long / one.every)) })), sums = {}, p = [0, 0, 0, 0]; for (const one of all) sums[one.shape] = (sums[one.shape] || 0) + one.many; const out = Object.fromEntries(Object.entries(sums).map(([name, many]) => [name, [new Float32Array(many * ROW), many]]));
  return { many: Object.values(sums).reduce((a, b) => a + b, 0), rows(seconds) {
    const from = {}; for (const { shape, n, line, many, every, speed, size = 1, loose = 0, halts = 0, ends = 160, from: start = 0 } of all) {
      const round = many * every, list = out[shape][0], legs = seconds * speed / every, whole = Math.floor(legs), rest = clamp((legs - whole) * (1 + halts)), gone = start + (halts ? (whole + rest * rest * (3 - 2 * rest)) * every : seconds * speed);
      for (let k = 0; k < many; k += 1) { const s = (k * every + gone) % round, who = halts ? k : (k - Math.floor((k * every + gone) / round) * many), a = hash(who, n, seed) - 0.5, b = hash(who, n, seed + 1) - 0.5, o = (from[shape] = (from[shape] ?? -ROW) + ROW), way = loose ? s + a * every * 0.7 : s, grown = clamp(Math.min(s, round - s) / ends), big = size * (loose ? 0.8 + 0.5 * (b + 0.5) : 1) * grown; line.at(way, p); const side = loose * a * 2, c = Math.cos(p[3]), d = Math.sin(p[3]); list[o] = p[0] + c * side; list[o + 1] = p[1] + loose * b * 1.2; list[o + 2] = p[2] + d * side; list[o + 3] = p[3]; list[o + 4] = big; list[o + 5] = big; list[o + 6] = list[o + 7] = list[o + 8] = 1; list[o + 9] = a + 0.5; }
    } return out; } };
};
