/*! Open Historia — made worlds: Seyara, the fishing town of the Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A sickle of land round a lagoon, open to the east: houses under great shells all along its inner shore, the fishers' hall in the middle, golden sails hung out to dry on the ridge behind. One lands in the middle of the lagoon and has
// the whole town round him. Metres, x east, z south, the sea at 0. Most is said round the middle of the lagoon: at_(r, a), a = 0 to the west, growing to the north.
import { grown, PIECES } from "../lissGrown.js";
import { placeOf } from "../planet/liss.js";
import { guardsOf } from "../planet/guard.js";
import { ROOM_UP } from "../kitLissCottages.js";
import { hash, mix } from "../noise.js";
import { bedParts, createWaysOver } from "../isleWays.js";
import { hoursOf } from "../lissHours.js";
import home from "./liss.js";
import { SEYARA } from "../wildlife/islands.js";

const SEED = 947, DEG = 180 / Math.PI, finds = [], treads = [], lights = [], put = (shape, at, turn = 0, more = {}) => finds.push({ shape, at, turn: turn * DEG, ...more }), glow = (x, y, z, hex = "#ffc27a", strong = 2.6) => lights.push([x, y, z, hex, strong]);
export const at_ = (r, a) => [-Math.cos(a) * r, -Math.sin(a) * r], WALK = 66, QUAY = 1.1, HALL_AT = [-78, 0], COURT = [-60, 0];
/** Which way something looks that stands there and faces the lagoon, so much turned. */
const facing = (a, more = 0) => Math.PI / 2 + a + more, STAIRS = { long: 0.8, rise: 0.27 };
const land = [
  { shape: "rolling", high: 4, wide: 260 },
  { shape: "sickle", at: [0, 0], r: 60, broad: [13, 66], ends: 2.12, high: 10, level: 27, lagoon: 3.3 },
  { shape: "plate", at: [-70, 0], half: [20, 17], y: 0.95, edge: 8 }, { shape: "plate", at: [-20, 0], half: [22, 6], y: -3.3, edge: 7 }, { shape: "plate", at: [-61, 0], r: 15.4, y: 0.95, edge: 0.8 },
];
const ground = { seed: SEED, base: -13, sea: { at: 0 }, land };

// The houses: a long bow of them behind the walk, some higher up where the ridge begins. [shape, how far out, where round, turned]
const ROW = [["home-seyara", 82, 0.36, 0.06], ["shell4", 80, 0.53, -0.05], ["shell2", 82, 0.70, 0], ["shell3", 80, 0.93, 0.05], ["shell5", 81, 1.10, 0], ["shell0", 78, 1.40, -0.06], ["shell4", 77, 1.58, 0.1], ["shell3", 75.5, 1.76, 0],
  ["shell2", 82, -0.44, 0], ["shell5", 80, -0.62, 0.05], ["shell1", 82, -0.79, 0], ["shell0", 80, -0.96, -0.06], ["shell2", 80, -1.32, 0], ["shell4", 78.5, -1.50, 0.05], ["shell3", 76, -1.70, 0]], UPPER = [["shell0", 101, 0.50, 0.05], ["shell5", 102, 0.70, 0], ["shell1", 101, -0.56, 0], ["shell4", 101, -0.76, 0.06]];
const HOUSES = [...ROW, ...UPPER].map(([shape, r, a, more]) => [shape, ...at_(r, a), facing(a, more), r, a]);
for (const [shape, x, z, turn, r] of HOUSES) { const up = r > 95, [mx, mz] = shape === "shell2" ? [x + Math.cos(turn) * 3, z + Math.sin(turn) * 3] : [x, z]; land.push({ shape: "plate", at: [mx, mz], r: shape === "shell2" ? 8.5 : 6.6, y: up ? 6.2 : 1.55, edge: up ? 8 : 5 }); }
/** The one that stands open: its floor lies on a level place of its own, for one walks about in it (kitLissCottages.js). */
export const OPEN = { at: HOUSES[0].slice(1, 3), turn: HOUSES[0][3], y: 1.55 }; land.push({ shape: "plate", at: OPEN.at, r: 5.4, y: OPEN.y - 0.04, edge: 2.6 }); treads.push({ at: OPEN.at, half: [4.4, 4.45], turn: OPEN.turn, y: OPEN.y + ROOM_UP }, /* (Under the ground: nothing tall grows so near that it would reach into the room.) */ { at: OPEN.at, r: 9.8, y: 0.62 });
for (const [n, [shape, x, z, turn]] of HOUSES.entries()) { put(shape, [x, z], turn, { y: Math.hypot(x, z) > 95 ? 6.2 : 1.55, size: n ? 0.90 + 0.20 * hash(n, 4, SEED) : 1, tint: ["#ffffff", "#fff2e4", "#f2f6f2", "#fbeee6"][Math.floor(4 * hash(n, 6, SEED))] }); const s = Math.sin(turn), c = Math.cos(turn); glow(x + s * 5.4, 2.4, z - c * 5.4, "#ffb868", 3.0); if (shape === "shell2") glow(x + c * 6 + s * 4.6, 2.2, z + s * 6 - c * 4.6, "#ffb868", 2.4); }

// The hall, before it the court with its quay in a bow, and the jetty out to where one lands.
put("fishhall", HALL_AT, Math.PI / 2, { y: QUAY }); treads.push({ at: HALL_AT, r: 12.35, y: QUAY + 0.10 }); for (const [x, z, k] of [[-78, 0, 4], [-75, 8, 3], [-75, -8, 3], [-66, 0, 3.4]]) glow(x, 4, z, "#ffc27a", k);
put("place", COURT, 0, { y: QUAY + 0.02 }); put("courtring", COURT, 0, { y: QUAY - 0.02 }); treads.push({ at: COURT, r: 13.9, y: QUAY - 0.02 }, { at: COURT, r: 9, y: QUAY + 0.02 }); const EDGE = 15.6; for (let k = 0; k < 10; k += 1) { const a = Math.PI / 2 + (k - 4.5) * 0.3155, x = -61 + Math.sin(a) * EDGE, z = -Math.cos(a) * EDGE; put(`quay${k % 2}`, [x, z], a, { y: QUAY }); treads.push({ at: [x + Math.sin(a) * -0.9, z + Math.cos(a) * 0.9], half: [2.75, 1.06], turn: a, y: QUAY }); }
export const LANDING = [18, 0]; for (let k = 0; k < 7; k += 1) { const x = -41.4 + k * 8; put(`jetty${k % 2}`, [x, 0], Math.PI / 2, { y: QUAY }); } treads.push({ at: [-17.0, 0], half: [29.6, 1.6], y: QUAY }); put("jettyend", LANDING, Math.PI / 2, { y: QUAY }); treads.push({ at: LANDING, r: 6.7, y: QUAY }); put("pad", LANDING, 0, { y: QUAY + 0.01, size: 2.4 });
for (const s of [-1, 1]) { put("twinlamp", [LANDING[0] + 3.6, s * 4.9], Math.PI / 2, { y: QUAY }); glow(LANDING[0] + 3.6, 3, s * 4.9, "#ffcf92", 2.4); } for (let k = 0; k < 4; k += 1) glow(-34 + k * 13, 2.4, 0, "#ffcf92", 1.4);

// A teleporter on each square.
export const BEAMS = [["court", "The fishers' court", COURT[0] + 0.6, 6.2, QUAY + 0.02]];
// The boarded walk along the whole bow, the ways to the doors, and the stairs up to the ridge.
const under = createWaysOver(ground), lay = (along, more = {}) => { const way = under.lay({ along, seed: SEED + finds.length, ...more }); finds.push(...way.finds); treads.push(...way.treads); if (!more.later) land.push(...bedParts(way.bed)); return way; }, bow = (r, from, to, many = 22) => Array.from({ length: many + 1 }, (_, k) => at_(r, from + ((to - from) * k) / many));
const WOODS = { piece: "boards", kinds: 3, over: 0.16, rise: 0.10, edge: 3, later: true }, north = lay(bow(WALK, 0.215, 2.10, 30), { ...WOODS, from: QUAY + 0.02 }), south = lay(bow(WALK, -0.215, -2.10, 30), { ...WOODS, from: QUAY + 0.02 });
for (const [shape, , , , r, a] of HOUSES) { if (r > 95) continue; const from = shape === "shell1" ? 4.8 : 4.4; lay([at_(r - from, a), at_(WALK + 2.2, a)], { half: 1.4, over: 0.06, rise: 0.12, edge: 2 }); }
land.push(...bedParts(north.bed), ...bedParts(south.bed));
export const RIDGE = 13, TOP = at_(110, 0.29); land.push({ shape: "plate", at: TOP, r: 7.5, y: RIDGE, edge: 9 }); put("place", TOP, Math.PI / 2, { y: RIDGE + 0.08, size: 0.72 }); treads.push({ at: TOP, r: 6.48, y: RIDGE + 0.08 }); for (const a of [1.2, 2.4, -1.2, -2.4]) { const p = [TOP[0] + Math.sin(a) * 5.6, TOP[1] - Math.cos(a) * 5.6]; put("twinlamp", p, a, { y: RIDGE + 0.08 }); glow(p[0], 3, p[1], "#ffcf92", 2.6); }
{ const p = at_(113.1, 0.265); BEAMS.push(["ridge", "The lookout on the ridge", p[0], p[1], RIDGE + 0.08]); } for (const [, , x, z, y] of BEAMS) { put("telering", [x, z], x, { y, size: 0.9 }); glow(x, 2.2, z, "#6ff0e6", 1.8); }
const ups = [[[0.262, 67.6], [0.262, 82], [0.268, 92], [0.285, 98.5], [0.288, 103.6]], [[-0.262, 67.6], [-0.262, 82], [-0.262, 92], [-0.20, 98], [-0.10, 101], [0.04, 102.5], [0.16, 103.6], [0.232, 107.4]]].map((points, k) => lay(points.map(([a, r]) => at_(r, a)), { ...STAIRS, from: QUAY + 0.25, to: RIDGE + 0.06, edge: 3, later: true }));
for (const [k, s, b, c] of [[0, 1, 0.50, 0.72], [1, -1, -0.56, -0.78]]) { const from = ups[k].line.reduce((best, p) => (Math.abs(Math.hypot(p[0], p[2]) - 94.2) < Math.abs(Math.hypot(best[0], best[2]) - 94.2) ? p : best)), a0 = Math.atan2(-from[2], -from[0]), r0 = Math.hypot(from[0], from[2]); lay([at_(r0, a0 + s * 0.018), at_(mix(r0, 94, 0.5), a0 + s * 0.09), at_(94.6, b), at_(94.8, c)], { ...STAIRS, from: from[1], to: 6.25 }); }
for (const [, , , , r, a] of HOUSES) if (r > 95) lay([at_(r - 4.4, a), at_(95.6, a)], { half: 1.2, over: 0.05, edge: 2 });
for (const way of ups) land.push(...bedParts(way.bed));
for (const way of ups) for (let n = 5; n < way.line.length - 3; n += 12) { const [x, y, z, turn] = way.line[n], p = [x + Math.cos(turn) * 1.8, z + Math.sin(turn) * 1.8]; put("twinlamp", p, turn, { y: y - 0.1 }); glow(p[0], 3, p[1], "#ffcf92", 2.4); }

// The sails on the ridge; the light on each horn.
for (const [n, [r, a]] of [[112, 0.10], [113, 0.44], [112, 0.57], [110, 0.76], [105, 0.96], [112, -0.24], [113, -0.41], [112, -0.60], [109, -0.80], [104, -1.02]].entries()) put(`drying${n % 3 === 1 ? 1 : 0}`, at_(r, a), facing(a, Math.PI / 2 + (n % 2 ? 0.22 : -0.18)), { size: 0.86 + 0.24 * hash(n, 2, SEED), sink: 0.1 });
for (const s of [-1, 1]) { const p = at_(66.5, 2.17 * s); land.push({ shape: "plate", at: p, r: 4.2, y: 1.1, edge: 6 }); put("hornlight", p, Math.PI / 2, { y: 0.9 }); glow(p[0], 6, p[1], "#ffe0a8", 4.5); }
// Boathouses over the water, their backs to the walk. The ship on its slip.
const DOCKS = [[0.62, 0], [0.80, 1], [1.24, 0], [-1.42, 1], [-0.98, 0]]; for (const [a, k] of DOCKS) { const p = at_(52.6, a), turn = facing(a); put(`boathouse${k}`, p, turn, { y: 1.05 }); treads.push({ at: p, half: [3.9, 4.5], turn, y: 1.05 }); const side = [Math.cos(turn), Math.sin(turn)], back = (b, r) => { const q = at_(r, a); return [q[0] + side[0] * b, q[1] + side[1] * b]; }; for (let n = 0; n < 6; n += 1) { const q = back(-2.9, 64.2 - n * 1.5); put(`boards${n % 2}`, q, turn, { y: 1.05 }); treads.push({ at: q, half: [1.4, 0.78], turn, y: 1.05 }); } glow(p[0] + Math.sin(turn) * 3, 2.8, p[1] - Math.cos(turn) * 3, "#ffc27a", 2.8); }
export const SLIP = at_(55.4, -0.42); { const turn = facing(-0.42); land.push({ shape: "plate", at: SLIP, half: [6.5, 7.4], turn, y: 0.55, edge: 5 }); put("slip", SLIP, turn, { y: 0.55 }); }
// (The bank beside the walk, made level with it: nobody gets down there without a way up again.)
land.push({ shape: "plate", at: [-58.4, 25.8], r: 2.6, y: 0.84, edge: 3 });
// Work on the beach: racks with fish, nets, traps; tables on the court.
for (const [shape, r, a, more] of [["fishrack", 71.5, 0.45, 0.1], ["fishrack", 71.8, 0.615, 0], ["netpoles0", 72, 0.835, 0], ["netpoles1", 60.8, 1.02, 0.1], ["fishrack", 60.5, 1.40, 0.1], ["netpoles0", 59.8, 1.66, 0], ["netpoles1", 71.6, -0.53, 0], ["fishrack", 71.8, -0.705, 0], ["fishrack", 72.2, -0.875, 0.1], ["netpoles0", 60.6, -0.70, 0.1], ["netpoles1", 71, -1.14, 0], ["fishrack", 60.4, -1.20, 0], ["netpoles1", 60, -1.74, 0.1], ["fishrack", 70.6, 1.25, 0], ["traps", 62.6, 0.50, 0.3], ["traps", 61.4, 1.10, 0.6], ["traps", 62.4, -0.84, 0.2], ["traps", 61.2, -1.56, 0.1], ["traps", 61.6, 1.52, 1]]) put(shape, at_(r, a), facing(a, more));
for (const [x, z, t] of [[-63.4, 11.6, 0.5], [-63.4, -11.6, -0.5], [-56, 11.4, 1.2], [-56, -11.4, -1.2]]) put("longtable", [x, z], t, { y: QUAY }); for (const [shape, x, z, t] of [["crates", -51.4, 9.8, 0.4], ["barrel", -52.3, 10.8, 0], ["basket1", -51, 8, 0], ["crates", -50.4, -9.8, 2], ["barrel", -49.4, -8, 0], ["basket0", -52.6, -10.8, 0], ["basket2", -50.9, -11.2, 0], ["traps", -53.6, -12.6, 2.2], ["crates", -66.2, 10.4, 2.6], ["crates", -64.8, -10.8, 0.7]]) put(shape, [x, z], t, { y: QUAY });
for (const a of [0.55, 2.59, 3.7, 5.72]) { const p = [COURT[0] + Math.sin(a) * 8.6, COURT[1] - Math.cos(a) * 8.6]; put("twinlamp", p, a, { y: QUAY + 0.02 }); glow(p[0], 3, p[1], "#ffcf92", 2.8); }
for (const way of [north, south]) for (let n = 8; n < way.line.length; n += 11) { const [x, y, z, turn] = way.line[n], s = way === north ? 1 : -1, a = Math.atan2(-z, -x); if (a < -0.30 && a > -0.54) continue; const p = [x + Math.cos(turn) * s * 1.75, z + Math.sin(turn) * s * 1.75]; put("twinlamp", p, turn, { y: y - 0.35 }); glow(p[0], 3, p[1], "#ffcf92", 2.8); }
// The boats: most lie before their houses, sails up to dry or lit from the deck; a trap of woven fences winds in the shallows.
for (const [shape, x, z, turn] of [["fanner0", -30, -13, 1.2], ["fanner3", -17, 12, 1.75], ["fanner1", -36, 24, 0.7], ["fanner0", -10, 34, 1.9], ["fanner2", 8, 46, 0.3], ["fanner3", -33, -31, 2.2], ["fanner1", -4, -20, 1.35], ["fanner0", 6, -45, 2.7], ["fanner2", 31, -12, 1.5], ["fanner1", 86, 22, 1.4], ["fanner0", 130, -46, 1.9], ["yacht", 25.6, 5.6, 1.5], ["sailer1", 22, 40, 0.8]]) { put(shape, [x, z], turn, { y: 0 }); if (shape === "fanner3") glow(x, 2, z, "#ffc27a", 2.2); }
{ let a = 0.3, r = 10.5; for (let k = 0; k < 17; k += 1) { const x = 24 + Math.cos(a) * r, z = -42 + Math.sin(a) * r, d = 4 / r; put(`weir${k % 2}`, [x, z], a + Math.PI / 2 - 0.10, { y: 0 }); a += d; r -= 0.42; } for (let k = 0; k < 7; k += 1) put(`weir${k % 2}`, [35.6 + k * 3.4, -38 - k * 1.9], -0.51, { y: 0 }); }
for (const [x, z] of [[64, 13], [64, -13], [92, 16], [92, -16]]) { put("buoy", [x, z], z, { y: 0.05 }); glow(x, 1.4, z, "#ffd9a0", 1.2); }
for (let k = 0; k < 40; k += 1) { const h = (q) => hash(k, q, SEED), way = ups[k % 2], [x, , z, turn] = way.line[3 + Math.floor(h(1) * (way.line.length - 6))], s = h(2) < 0.5 ? -1 : 1, o = 2.1 + 1.5 * h(3), p = [x + Math.cos(turn) * s * o, z + Math.sin(turn) * s * o]; if (Math.hypot(p[0] - TOP[0], p[1] - TOP[1]) > 8 && Math.hypot(p[0] - HALL_AT[0], p[1] - HALL_AT[1]) > 16) put(`agave${k % 2}`, p, h(4) * 6, { size: 0.5 + 0.5 * h(5) }); }

export default {
  ...home, laid: PIECES, insides: { folder: "space-age/made/inside/liss/", bright: 1.6, units: [], homes: [["seyara", ...OPEN.at, OPEN.turn, OPEN.y + ROOM_UP]] }, name: "Seyara", ...ground, kit: "seyara", dyes: { ...home.dyes, leaf: ["#30504e", "#93ab98"], grass: ["#3d6a5e", "#9fb89a"] }, towns: null, finds: grown([...finds, ...guardsOf("seyara")]), treads,
  wildlife: SEYARA,
  ...hoursOf({ way: 282, moon: [40, 118] }), lights: { all: lights, over: [-130, -92, 60, 92] },
  start: { x: LANDING[0] - 1, z: 0, turn: -Math.PI / 2 },
  sea: { at: 0, colour: "#1f9aa0", drink: [0.20, 0.036, 0.026], foam: "#ffffff", ledge: 1 },
  sky: { ...home.sky, docks: { at: placeOf("seyara").at }, light: { colour: "#ffe6c0", strong: 5.0, from: [35, 128] }, suns: [{ from: [36, 130], colour: "#8fc4ff", wide: 0.034 }, { from: [32, 121], colour: "#a6ffc4", wide: 0.026 }] },
  ground: [
    { colours: ["#e8d3a6", "#f7ead0"], wide: 40 },
    { skin: "gravel", colours: ["#5b8a72", "#8fae86"], below: [-0.9, -2.2], patch: [22, 0.48, 0.62], much: 0.6 },
    { skin: "gravel", colours: ["#2f6f62", "#4a7f5c"], below: [-2.2, -3.4], patch: [26, 0.50, 0.62], much: 0.7 },
    { skin: "grass", colours: ["#6d8a6c", "#b7b57e"], above: [1.6, 2.5], wide: 22 },
    { skin: "grass", colours: ["#2f6358", "#6d9a78"], above: [2.2, 5], patch: [46, 0.36, 0.54], much: 0.85 },
    { colours: ["#c8b795", "#f2e8cf"], steep: [0.22, 0.38], bands: 2.4 },
  ],
  grows: [
    { net: "tall", shape: "veiltree", kinds: 2, every: 9, above: [1.5, 6], level: 0.8, patch: [40, 0.38, 0.58], size: [0.75, 1.3], clear: 4.6 },
    { net: "tall", shape: "stairtree", kinds: 2, every: 9, above: [1.5, 9], level: 0.9, patch: [34, 0.50, 0.64], size: [0.7, 1.15], clear: 3.2 },
    { net: "tall", shape: "dishtree", kinds: 2, every: 13, above: [3.5, 12], level: 0.9, patch: [52, 0.40, 0.58], size: [0.65, 1.15], clear: 5 },
    { net: "tall", shape: "rock", kinds: 2, every: 26, above: [-3, 20], size: [0.5, 1.8], sink: 0.35, tints: ["#d8cfb8", "#c4bca4"], chance: 0.3, clear: 3 },
    { net: "mid", shape: "bush", every: 4.5, above: [1.65, 60], level: 1.0, patch: [24, 0.38, 0.58], size: [0.5, 1.3], clear: 1.2 },
    { net: "mid", shape: "fern", every: 4, above: [1.65, 60], level: 0.9, patch: [22, 0.42, 0.58], size: [0.6, 1.2], clear: 0.7 },
    { net: "mid", shape: "coral", every: 4.5, above: [-7, -1.6], patch: [22, 0.52, 0.64], size: [0.4, 1.1] },
    { net: "mid", shape: "weed", every: 3.6, above: [-7, -1.7], patch: [26, 0.52, 0.62], size: [0.4, 0.9] },
    { net: "low", shape: "grass", every: 0.8, above: [1.5, 60], level: 0.9, size: [0.6, 1.1], clear: 0.25 },
    { net: "low", shape: "flower", every: 1.9, above: [1.6, 60], level: 0.7, patch: [16, 0.44, 0.58], size: [0.8, 1.4], clear: 0.4 },
  ],
};
