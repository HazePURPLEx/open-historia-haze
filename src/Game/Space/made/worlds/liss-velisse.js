/*! Open Historia — made worlds: Velisse, the terraced town of the Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One steep hill, laid out in ten terraces with walls of dry stone: orchards, vines, flooded rice, grain and flowers all round it, white houses in the middle of its south side. Water comes up on its top, runs down through the
// village on a stair of its own, and along an aqueduct to a tower in the west. Metres, x east, z south, the sea at 0. The terraces are built, not dug: each is so many lengths of kitLissVelisse.js, the land lies hidden under them.
import { grown, PIECES } from "../lissGrown.js";
import { placeOf } from "../planet/liss.js";
import { bedParts, createWaysOver } from "../isleWays.js";
import { DEEP, LONG, RISE } from "../kitLissVelisse.js";
import { lobed } from "../landIsles.js";
import { hoursOf } from "../lissHours.js";
import { ROOM_UP } from "../kitLissCottages.js";
import { hash } from "../noise.js";
import home from "./liss.js";
import { VELISSE } from "../wildlife/islands.js";

const SEED = 1213, TURN = Math.PI * 2, DEG = 180 / Math.PI, SOUTH = Math.PI / 2, finds = [], treads = [], lights = [], put = (shape, at, turn = 0, more = {}) => finds.push({ shape, at, turn: turn * DEG, ...more }), glow = (x, y, z, hex = "#ffc27a", strong = 2.6) => lights.push([x, y, z, hex, strong]);
const R0 = 88, RUN = 7.6, MANY = 10, LOW = 2.4, level = (k) => LOW + RISE * k, wallAt = (k) => R0 - RUN * k, LOBES = [[3, 1.1, 0.085], [2, 0.4, 0.06], [5, 2.0, 0.035]];
export const SUMMIT = level(MANY), TOWER = [-97, 0], LANDING = [0, 136.6], QUAY = 1.5, MARKET = 4;
// How high the middle of the village lies, from the shore to the top: the stairs and the water keep to it. Level only at the market.
const FLAT = [57.8, 53.6], TOP = 12.3, axis = (z) => (z > FLAT[0] ? level(MARKET) - (z - FLAT[0]) * (RISE / RUN) : z > FLAT[1] ? level(MARKET) : level(MARKET) + ((FLAT[1] - z) / (FLAT[1] - TOP)) * (SUMMIT - level(MARKET)));
const land = [
  { shape: "rolling", high: 5, wide: 260 },
  { shape: "isle", at: [0, 4], wide: 112, rough: 0.26, high: 1.2, hill: 60, beach: 12, shelf: [46, 3.2], bays: [[2.6, 0.3, 0.06], [0.35, 0.3, 0.07]] },
  { shape: "isle", at: [168, -70], wide: 34, rough: 0.5, high: 15, hill: 26, beach: 7, shelf: [40, 3.0] }, { shape: "isle", at: [-190, 74], wide: 28, rough: 0.5, high: 12, hill: 22, beach: 7, shelf: [40, 3.0] },
  { shape: "slope", at: [0, 0], r: R0, inner: TOP - 0.3, low: level(0) - RISE - 0.3, high: level(MANY - 1) - 0.3, lobes: LOBES, wild: 2.5, heap: 3.2 },
  { shape: "plate", at: [...TOWER], r: 14.5, y: 3.4, edge: 6 }, { shape: "plate", at: [0, 100.5], r: 12, y: 1.42, edge: 7 }, { shape: "plate", at: [0, 111], half: [3, 9], y: 0.9, edge: 4 },
  { shape: "way", line: [89.6, FLAT[0], FLAT[1], 33, TOP - 0.6].map((z) => [0, axis(z) - 0.10, z]), half: 4.75, edge: 1.5, box: [-7, 9, 7, 93] },
  { shape: "plate", at: [0, 0], r: 10.6, y: SUMMIT - 0.12, edge: 3.2 },
];
const ground = { seed: SEED, base: -15, sea: { at: 0 }, land };

// The terraces: from the middle of the village out to both sides, `d` metres along each wall. [x, z, which way the wall looks]
const line = (k, side) => { const spots = []; let a = SOUTH, d = 0, last = null; const at = (b) => { const r = wallAt(k) * lobed(b, LOBES); return [Math.cos(b) * r, Math.sin(b) * r]; }; while (Math.abs(a - SOUTH) < 3.1) { const p = at(a); if (last) d += Math.hypot(p[0] - last[0], p[1] - last[1]); const q = at(a - side * 0.004), n = [q[1] - p[1], p[0] - q[0]].map((v) => v * side), l = Math.hypot(...n), out = n.map((v) => v / l), s = out[0] * p[0] + out[1] * p[1] < 0 ? -1 : 1; spots.push([d, p[0], p[1], Math.atan2(out[0] * s, -out[1] * s), Math.abs(a - SOUTH)]); last = p; a -= side * 0.006; } return (want) => { let n = 1; while (n < spots.length - 1 && spots[n][0] < want) n += 1; const [d0, x0, z0, t] = spots[n - 1], [d1, x1, z1, , off] = spots[n], f = (want - d0) / (d1 - d0); return { x: x0 + (x1 - x0) * f, z: z0 + (z1 - z0) * f, turn: t, off, end: n >= spots.length - 1 }; }; };
const inward = ({ x, z, turn }, deep, across = 0) => [x - Math.sin(turn) * deep + Math.cos(turn) * across, z + Math.cos(turn) * deep + Math.sin(turn) * across];
// How many houses stand on each, and what the fields between bear: the same for a few lengths, then something else.
const HOUSES = [1, 2, 2, 3, 2, 3, 2, 2, 1, 0], CROPS = [["paddy", 2, 0.27], ["orchard", 2, 0.24], ["vines", 2, 0.16], ["greens", 2, 0.13], ["grain", 1, 0.11], ["flowers", 3, 0.09]], cropOf = (luck) => { let sum = 0; for (const one of CROPS) { sum += one[2]; if (luck < sum) return one; } return CROPS[1]; };
export const SPOTS = {}; let last = -1;
for (let k = 0; k < MANY; k += 1) for (const side of [-1, 1]) {
  const at = line(k, side), y = level(k), first = side < 0 && k > MARKET ? 10.4 : 9.0, from = k === MARKET ? 19.5 : first, homes = HOUSES[k], village = homes ? from + (homes - 1) * 9 + 5.2 : k === MANY - 1 ? 7 : 5, limit = 2.42 - 0.32 * hash(k, side + 3, SEED) - (k > 7 ? 0.25 : 0); let run = 0, crop = null, was = null;
  for (let n = 0; n < 60; n += 1) {
    const d = 4.75 + LONG * (n + 0.5), spot = at(d); if (spot.off > limit || spot.end) break; if (Math.hypot(spot.x - TOWER[0], spot.z - TOWER[1]) < 15) continue; const yard = d - LONG / 2 < village; if (!yard && run <= 0) { let next = cropOf(hash(k * 7 + n, side + 9, SEED)); if (next === crop) next = CROPS[(CROPS.indexOf(next) + 1) % CROPS.length]; crop = next; run = 3 + Math.floor(3 * hash(k, n, SEED + 4)); } run -= 1;
    const high = y + (n % 2) * 0.012; put(yard ? `yard${n % 2}` : `${crop[0]}${Math.floor(hash(k * 3 + (crop[0] === "flowers" ? 0 : n), side, SEED + 6) * crop[1])}`, [spot.x, spot.z], spot.turn, { y: high }); treads.push({ at: inward(spot, DEEP / 2 - 0.1), half: [LONG / 2 + 0.3, DEEP / 2 + 0.1], turn: spot.turn, y: high + 0.03 });
    // (Where the wall bends the other way the fields stand apart at the back: a path between them.)
    if (was) { const toward = Math.sign((was.x - spot.x) * Math.cos(spot.turn) + (was.z - spot.z) * Math.sin(spot.turn)), a = inward(spot, DEEP, (toward * LONG) / 2), b = inward(was, DEEP, (-toward * LONG) / 2), apart = ((b[0] - a[0]) * Math.cos(spot.turn) + (b[1] - a[1]) * Math.sin(spot.turn)) * toward; if (apart > 0.15 && apart < 1.2) { const p = inward(spot, 0, (toward * LONG) / 2), q = inward(was, 0, (-toward * LONG) / 2); put("between", [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], (spot.turn + was.turn) / 2, { y: high }); } } was = spot;
    if (!yard && crop[0] === "paddy" && k > 0 && k < 4 && !SPOTS.fields) SPOTS.fields = inward(spot, 6.6);
  }
  for (let n = 0; n < homes; n += 1) { let sort = Math.floor(hash(k * 5 + n, side + 2, SEED + 11) * 4); if (sort === last) sort = (sort + 1) % 4; last = sort; const spot = at(from + n * 9 + 0.7 * (hash(k, n, side + 7) - 0.5)), p = inward(spot, 6.1), turn = spot.turn + 0.10 * (hash(n, k, side + 8) - 0.5); put(`home${sort}`, p, turn, { y: y + 0.02 }); const q = inward(spot, 2.0); glow(q[0], 3.0, q[1], "#ffb868", 4.2); if (sort === 1) glow(p[0], 3, p[1], "#ffb868", 2.0); if (hash(n, k, side + 12) < 0.5) put("bench", inward(spot, 3.0, 2.2), turn, { y: y + 0.03 }); }
  if (k === MARKET) for (const [n, d] of [10, 15].entries()) { const spot = at(d), p = inward(spot, 5.0); put(`stall${(n + (side > 0 ? 1 : 0)) % 2}`, p, spot.turn, { y: y + 0.03 }); const q = inward(spot, 3.2); glow(q[0], 3.0, q[1], "#ffc88a", 4.6); }
  if (k === 0) { const spot = at(17.5), p = inward(spot, 3.4); put("fruitdrying", p, spot.turn, { y: y + 0.03 }); } if (k === 2 && side > 0) { const spot = at(village - 1.5); put("fruitdrying", inward(spot, 2.6), spot.turn, { y: y + 0.03 }); }
}

// The market: the terrace runs on across the middle, a basin in it.
for (const x of [-3.1, 3.1]) put("yard2", [x * 0.72, wallAt(MARKET) + 0.02], Math.PI, { y: level(MARKET) - 0.012 }); put("basin", [0, (FLAT[0] + FLAT[1]) / 2], 0, { y: level(MARKET) + 0.02 });
// The water: a stair of its own from the top down to the market, and from there to the foot.
for (const [z0, z1, many] of [[FLAT[1] + 0.1, TOP, 5], [90.0, FLAT[0], 4]]) { const long = (z0 - z1) / many, size = long / RUN; for (let n = 0; n < many; n += 1) { const z = z0 - n * long, rise = axis(z - long) - axis(z); put("waterstair", [0, z], 0, { y: axis(z) + 0.02, size, tall: rise / RISE / size, turn: 180 }); } }
put("basin", [0, 92.0], 0, { y: 1.78, size: 1.08 }); put("spring", [0, 0], Math.PI, { y: SUMMIT + 0.04 }); put("place", [0, 0], 0, { y: SUMMIT, size: 1.12 }); treads.push({ at: [0, 0], r: 10.1, y: SUMMIT }, { at: [0, 0], r: 5.05, y: SUMMIT + 0.2 }); for (const [x, z] of [[0, 0], [3, 3], [-3, 3]]) glow(x, 4, z, "#ffcf92", 3.4);
// The stairs: up on its right to the market, from there on its left; bridges over it to the other side.
const under = createWaysOver(ground), lay = (along, more = {}) => { const way = under.lay({ along, seed: SEED + finds.length, ...more }); finds.push(...way.finds); treads.push(...way.treads); if (!more.bare) land.push(...bedParts(way.bed)); return way; }, SIDE = 3.25;
const lower = lay([[SIDE, 90.8], [SIDE, FLAT[0] - 0.4]], { long: 0.66, rise: 0.25, over: 0.24, bare: true, from: 1.9, to: level(MARKET) + 0.03 }), upper = lay([[-SIDE, FLAT[1] + 0.2], [-SIDE, TOP - 2.6]], { long: 0.62, rise: 0.25, over: 0.24, bare: true, from: level(MARKET) + 0.2, to: SUMMIT - 0.02 });
for (let k = 0; k < MANY; k += 1) { if (k === MARKET) continue; const east = k < MARKET, z = wallAt(k) - (east ? 1.6 : [0, 0, 0, 0, 0, 4.6, 4.0, 3.2, 2.4, 1.8][k]), x = east ? -0.85 : 0.85, y = axis(z) + 0.10; put("bridge", [x, z], 0, { y }); for (let n = 0; n < 7; n += 1) { const o = -2.4 + n * 0.8; treads.push({ at: [x + o, z], half: [0.42, 0.80], y: y + 0.62 * (1 - (o / 2.8) ** 2) }); } }
// The court on the shore, and the jetty.
put("place", [0, 99.4], 0, { y: 1.62, size: 0.78 }); treads.push({ at: [0, 99.4], r: 7.02, y: 1.62 }, { at: [0, 106], half: [1.6, 0.8], y: 1.52 }); for (let k = 0; k < 3; k += 1) put(`jetty${k % 2}`, [0, 109.5 + k * 8], 0, { y: QUAY }); treads.push({ at: [0, 118.5], half: [1.6, 13], y: QUAY }); put("jettyend", LANDING, 0, { y: QUAY }); treads.push({ at: LANDING, r: 6.7, y: QUAY }); put("pad", LANDING, 0, { y: QUAY + 0.01, size: 2.4 });
for (const s of [-1, 1]) { put("twinlamp", [s * 4.6, LANDING[1] - 4.4], 0, { y: QUAY }); glow(s * 4.6, 3, LANDING[1] - 4.4, "#ffcf92", 2.4); for (const [x, z] of [[6.0, 103.6], [5.4, 95.6]]) { put("twinlamp", [s * x, z], 0, { y: 1.8 }); glow(s * x, 3, z, "#ffcf92", 2.8); } }
for (const [way, s] of [[lower, 1], [upper, -1]]) for (let n = 5; n < way.line.length - 2; n += 10) { const [x, y, z] = way.line[n], p = [x + s * 1.75, z]; put("twinlamp", p, 0, { y: y - 0.15 }); glow(p[0], 3, p[1], "#ffcf92", 2.7); }
for (const a of [0.8, 2.3, 3.9, 5.5]) { const p = [Math.sin(a) * 9.0, -Math.cos(a) * 9.0]; put("twinlamp", p, a, { y: SUMMIT }); glow(p[0], 3, p[1], "#ffcf92", 2.8); if (a > 2 && a < 4) put("bench", [Math.sin(a + 0.55) * 8.6, -Math.cos(a + 0.55) * 8.6], a + 0.55 + Math.PI, { y: SUMMIT }); }
// The stream that light carries from the top out to the great pearl of water: through hoops that float, under each of them the foot of its ray.
const floorAt = (x, z) => { let y = under.land.height(x, z); for (const one of treads) { const [a, b] = one.at, c = Math.cos(one.turn || 0), t = Math.sin(one.turn || 0), dx = x - a, dz = z - b; if (one.r ? Math.hypot(dx, dz) < one.r : Math.abs(dx * c + dz * t) < one.half[0] && Math.abs(-dx * t + dz * c) < one.half[1]) y = Math.max(y, one.y); } return y; };
const SPANS = 8, WELL = -7.4, WEST = TOWER[0] + 4.2, FIRST = WELL - 2.8, span = (FIRST - WEST) / SPANS, FALL = 0.38 * (span / 9); put("drawn", [WELL, 0], 0, { y: SUMMIT }); glow(WELL, 2, 0, "#7ff0e2", 2.2);
for (let n = 0; n < SPANS; n += 1) { const high = SUMMIT + 3 - n * FALL, x = FIRST - span * (n + 1); put("stream", [FIRST - span * (n + 0.5), 0], 0, { y: high, size: span / 9 }); if (n === SPANS - 1) continue; const y = floorAt(x, 0); put("rayfoot", [x, 0], n, { y: y + 0.16 }); put("ray", [x, 0], 0, { y: y + 0.2, tall: high - FALL - 1.1 - y - 0.2 }); glow(x, 1.5, 0, "#7ff0e2", 1.4); }
put("watertower", TOWER, Math.PI, { y: 3.4, size: (SUMMIT + 3 - SPANS * FALL - 3.4) / 24 }); for (const [a, k] of [[0.5, 3.2], [2.6, 3.2], [4.7, 3.2]]) glow(TOWER[0] + Math.sin(a) * 7, 4, TOWER[1] - Math.cos(a) * 7, "#9ff2e2", k);
// A round house on the meadow by the shore that stands open (kitLissCottages.js), its door to the square and the sea.
export const OPEN = { at: [19.6, 99.6], turn: -2.10, y: 1.5 }; land.push({ shape: "plate", at: OPEN.at, r: 6.0, y: OPEN.y - 0.04, edge: 3.2 }); put("home-velisse", OPEN.at, OPEN.turn, { y: OPEN.y }); treads.push({ at: OPEN.at, r: 5.25, y: OPEN.y + ROOM_UP }); lay([[6.9, 100.4], [10.6, 101.8], [14.7, 102.5]], { over: 0.08, rise: 0.16 }); glow(OPEN.at[0] - 5.4, 3.0, OPEN.at[1] + 3.2, "#ffb868", 3.6);
// A teleporter on each square.
export const BEAMS = [["shore", "The shore square", 4.1, 98.2, 1.62], ["market", "The fruit market", -5.4, 55.1, level(MARKET) + 0.03], ["top", "The house of the spring", 7.5, 0.6, SUMMIT]]; for (const [, , x, z, y] of BEAMS) { put("telering", [x, z], x, { y, size: 0.86 }); glow(x, 2.2, z, "#6ff0e6", 1.8); }
{ const at = line(0, -1); lay([[-8, 100.5], [-26, 97.5], ...[34, 48, 62, 76, 90, 104, 118].map((d) => { const s = at(d); return inward(s, -4.2); }), [TOWER[0] + 4, TOWER[1] + 14.5]], { over: 0.08, rise: 0.16 }); }
SPOTS.tower = [TOWER[0] + 3.4, TOWER[1] + 12.4];
// Before the town lies a meadow without trees, so that all of the hill is seen from the landing: rows of grass and flowers instead of what grows by chance.
treads.push({ at: [0, 102.5], half: [25, 11], y: 0.7 }); const trails = []; for (let k = 0; k < 17; k += 1) { const z = 92.5 + k * 1.15, near_ = Math.abs(z - 99.4) < 7.6 ? 8.4 : z < 93 ? 6 : 2.6; for (const s of [-1, 1]) if (s < 0 || z < 100 || z > 103.6) /* (there the path to the open house runs) */ for (const [shape, every, size, on] of [["grass", 0.62, [0.7, 1.2], true], ["flower", 2.1, [0.9, 1.5], k % 2 === 0], ["bush", 9, [0.35, 0.7], k % 4 === 1], ["fern", 6, [0.5, 1.0], k % 4 === 3]]) if (on) trails.push({ shape, along: [[s * near_, z], [s > 0 && Math.abs(z - OPEN.at[1]) < 6 ? OPEN.at[0] - Math.sqrt(36 - (z - OPEN.at[1]) ** 2) - 0.4 : s * 25, z + 0.6]], every, loose: 0.6, bend: 0.6, size }); }
// Boats at the jetty, one of them loaded; what waits on the shore for it.
for (const [shape, x, z, turn] of [["sailer0", 9.4, 128.2, -0.35], ["yacht", -8.8, 137.5, 3.0], ["sailer1", 24, 128, 0.8], ["sailer0", -38, 132, 1.9], ["sailer1", 74, 128, 2.3]]) put(shape, [x, z], turn, { y: 0 });
for (const [x, z] of [[-4.75, 28.2], [-4.75, 27.2], [5.6, 61.2]]) put("barrel", [x, z], z);
for (const [shape, x, z, t] of [["crates", 5.4, 108.2, 0.2], ["crates", -4.6, 107.6, 1.1], ["basket1", 4.0, 106.9, 0], ["basket0", -3.4, 106.6, 1], ["basket2", 6.8, 106.6, 2], ["barrel", -6.2, 106.4, 0], ["basket1", -6.0, 108.4, 2]]) put(shape, [x, z], t);
for (let k = 0; k < 8; k += 1) { const s = k % 2 ? 1 : -1, z = 146 + (k >> 1) * 22; put("buoy", [s * (13 + 2 * (k >> 1)), z], k, { y: 0.05 }); glow(s * (13 + 2 * (k >> 1)), 1.4, z, "#ffd9a0", 1.2); }
// Beside the water, where no stair goes: a row of slim trees, and nothing wild. (Floors nobody can get to: nothing grows by chance where there is one.)
for (let z = 13; z < 90; z += 1.5) treads.push({ at: [0, z], half: [4.7, 0.76], y: axis(z) - 0.9 }); for (const [z0, z1, x] of [[60, 89, -3.4], [15, 52, 3.4]]) for (let k = 0; ; k += 1) { const z = z0 + k * 4.1; if (z > z1) break; if ([0, 1, 2, 3, 5, 6, 7, 8, 9].some((n) => Math.abs(z - (wallAt(n) - (n < MARKET ? 1.6 : [4.6, 4.0, 3.2, 2.4, 1.8][n - 5]))) < 1.3)) continue; put(`stairtree${k % 2}`, [x + 0.3 * (hash(k, z0, SEED) - 0.5), z], k * 2, { size: 0.56 + 0.16 * hash(k, 3, SEED) }); }
// Green between the stairs and the houses.
for (let k = 0; k < 70; k += 1) { const h = (q) => hash(k, q, SEED), z = 14 + 74 * h(1), s = h(2) < 0.5 ? -1 : 1, x = s * (4.8 + 1.0 * h(3)); if (z > FLAT[1] - 2 && z < FLAT[0] + 1) continue; if (Math.abs(((R0 - z) / RUN) % 1 - 0.3) < 0.24) continue; put(k % 3 ? `agave${k % 2}` : "bush", [x, z], h(4) * TURN, { size: 0.4 + 0.4 * h(5), sink: 0.05 }); }

export default {
  ...home, laid: PIECES, insides: { folder: "space-age/made/inside/liss/", bright: 1.6, units: [], homes: [["velisse", ...OPEN.at, OPEN.turn, OPEN.y + ROOM_UP]] }, name: "Velisse", ...ground, kit: "velisse", dyes: { ...home.dyes, leaf: ["#30504e", "#93ab98"], grass: ["#3d6a5e", "#9fb89a"] }, towns: null, finds: grown(finds), trails, treads,
  wildlife: VELISSE,
  ...hoursOf({ way: 262, moon: [42, 206] }), lights: { all: lights, over: [-125, -40, 125, 160] },
  start: { x: 0, z: LANDING[1] - 1, turn: 0 },
  sea: { at: 0, colour: "#1a8496", drink: [0.23, 0.050, 0.030], foam: "#ffffff", ledge: 1 },
  sky: { ...home.sky, docks: { at: placeOf("velisse").at }, light: { colour: "#ffd9a8", strong: 5.0, from: [27, 226] }, suns: [{ from: [28, 228], colour: "#8fc4ff", wide: 0.034 }, { from: [24, 219], colour: "#a6ffc4", wide: 0.026 }] },
  ground: [
    { colours: ["#d8cbb0", "#efe6d2"], wide: 40 },
    { skin: "gravel", colours: ["#b9b09c", "#d9d0bd"], above: [-0.6, 0.4], patch: [18, 0.44, 0.58], much: 0.8 },
    { skin: "gravel", colours: ["#5b8a72", "#8fae86"], below: [-0.8, -2.0], patch: [22, 0.46, 0.60], much: 0.7 },
    { skin: "gravel", colours: ["#2f6f62", "#4a7f5c"], below: [-1.8, -3.0], patch: [26, 0.50, 0.60], much: 0.75 },
    { skin: "grass", colours: ["#5f8a62", "#a9b87c"], above: [0.75, 1.35], wide: 22 },
    { skin: "grass", colours: ["#2f6650", "#6fa070"], above: [1.0, 1.8], patch: [46, 0.30, 0.50], much: 0.9 },
    { colours: ["#c8b795", "#f2e8cf"], steep: [0.24, 0.42], bands: 2.4 },
  ],
  grows: [
    { net: "tall", shape: "tree", kinds: 2, every: 11, above: [1.2, 2.6], level: 0.7, patch: [44, 0.42, 0.58], size: [0.8, 1.3], clear: 4 },
    { net: "tall", shape: "stairtree", kinds: 2, every: 8, above: [1.2, 60], level: 0.9, patch: [30, 0.50, 0.60], size: [0.7, 1.2], clear: 4 },
    { net: "tall", shape: "dishtree", kinds: 2, every: 8, above: [2.2, 60], level: 0.9, patch: [52, 0.34, 0.54], size: [0.6, 1.25], clear: 4.5 },
    { net: "tall", shape: "veiltree", kinds: 2, every: 12, above: [1.4, 60], level: 0.8, patch: [38, 0.50, 0.64], size: [0.75, 1.25], clear: 4.6 },
    { net: "tall", shape: "rock", kinds: 2, every: 26, above: [-3, 20], size: [0.5, 1.8], sink: 0.35, tints: ["#d8cfb8", "#c4bca4"], chance: 0.34, clear: 3 },
    { net: "mid", shape: "bush", every: 5, above: [1.2, 60], level: 1.1, patch: [26, 0.34, 0.54], size: [0.5, 1.3], clear: 1.4 },
    { net: "mid", shape: "fern", every: 3.8, above: [1.5, 60], level: 1.0, patch: [22, 0.40, 0.56], size: [0.6, 1.2], clear: 0.9 },
    { net: "mid", shape: "coral", every: 4.4, above: [-7, -1.4], patch: [22, 0.52, 0.64], size: [0.4, 1.1] },
    { net: "mid", shape: "weed", every: 3.6, above: [-7, -1.6], patch: [26, 0.52, 0.62], size: [0.4, 0.9] },
    { net: "low", shape: "grass", every: 0.8, above: [0.9, 60], level: 1.0, size: [0.6, 1.1], clear: 0.25 },
    { net: "low", shape: "flower", every: 1.9, above: [1.5, 60], level: 0.8, patch: [16, 0.44, 0.58], size: [0.8, 1.4], clear: 0.4 },
  ],
};
