/*! Open Historia — made worlds: Neritha, the salt town of the Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A flat white island: six fields of brine that hold the whole sky, dams between them, three tall wheels with sails of shell that lift the sea into them, white houses and trees all round. One lands south of it and walks up between heaps of salt. Metres, x east, z south, the sea at 0.
// Planet, place 112 E, 30 N: planet/liss.js. What it is built of: kitSalt.js beside kitIsles.js.
import { grown, PIECES } from "../lissGrown.js";
import { hash } from "../noise.js";
import { createWaysOver } from "../isleWays.js";
import { DAM, PAN } from "../kitSalt.js";
import { hoursOf } from "../lissHours.js";
import { placeOf } from "../planet/liss.js";
import home from "./liss.js";
import { NERITHA } from "../wildlife/islands.js";

const SEED = 853, DEG = 180 / Math.PI, finds = [], treads = [], lights = [], put = (shape, at, turn = 0, more = {}) => finds.push({ shape, at, turn: turn * DEG, ...more }), glow = (x, y, z, hex = "#ffc27a", strong = 2.6) => lights.push([x, y, z, hex, strong]);
// How high all of it lies: the ground, the brine a hand over it, the dams a step over that.
export const GROUND = 1.28, BRINE = 1.40, TOP = 1.55, QUAY = 1.0;
const [W, D] = PAN, CX = [-1, 0, 1].map((k) => k * 2 * (W + DAM)), CZ = [-1, 1].map((k) => k * (D + DAM)), AX = [-3, -1, 1, 3].map((k) => k * (W + DAM)), AZ = [-1, 0, 1].map((k) => k * 2 * (D + DAM));
const land = [
  { shape: "rolling", high: 5, wide: 240 },
  { shape: "isle", at: [0, 0], wide: 72, long: 1.14, rough: 0.34, high: 3.4, hill: 50, beach: 12, shelf: [46, 3.2], bays: [[1.57, 0.30, 0.10]] },
  { shape: "plate", at: [0, -2], half: [44, 33], y: GROUND, edge: 12 }, { shape: "plate", at: [6, 34], half: [38, 11], y: GROUND, edge: 9 },
];
const ground = { seed: SEED, base: -40, sea: { at: 0 }, land };

// The fields and the dams between them.
for (const [k, [i, j]] of [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]].entries()) put(`pan${[1, 0, 3, 2, 4, 0][k]}`, [CX[i], CZ[j]], k % 2 ? Math.PI : 0, { y: BRINE });
for (const z of AZ) for (const x of CX) { for (let k = 0; k < 5; k += 1) put(`dam${(k + (z > 0 ? 1 : 0)) % 2}`, [x - W + 2 + k * 4, z], k % 3 ? 0 : Math.PI, { y: TOP }); treads.push({ at: [x, z], half: [W, DAM], y: TOP }); }
for (const x of AX) for (const z of CZ) { for (let k = 0; k < 4; k += 1) put(`dam${k % 2}`, [x, z - D + 2 + k * 4], Math.PI / 2, { y: TOP }); treads.push({ at: [x, z], half: [DAM, D], y: TOP }); }
for (const x of AX) for (const z of AZ) { put("damend", [x, z], 0, { y: TOP }); treads.push({ at: [x, z], half: [DAM, DAM], y: TOP }); }
for (const [x, z, turn] of [[-22.4, 0.9, 0], [6, 0.9, 0], [22.4, -0.9, 0], [-10.3, -9, 1.57], [10.3, 9, 1.57]]) put("sluice", [x, z], turn, { y: TOP });
// The wheels, in a row on the north side; each pours into the field before it.
export const WHEELS = [[CX[0] + 1.5, 1.0], [CX[1] - 2, 1.14], [CX[2] - 1, 0.95]].map(([x, size]) => [x, -(2 * D + DAM) - 0.5 + 1.0 - 5.95 * size, size]); for (const [k, [x, z, size]] of WHEELS.entries()) { put(`sailwheel${k % 2}`, [x, z], Math.PI, { size, y: GROUND }); glow(x, 3.4, z + 4.4 * size, "#ffd9a4", 2.0); }

// Houses round it, all with their doors to the fields.
const HOUSES = [["cottage1", -35, -44, 2.75], ["cottage0", -18, -47, 3.05], ["cottage3", -2, -48, 3.2], ["cottage2", 15, -47, 3.1], ["cottage0", 33, -44, 3.5], ["cottage2", -57, -25, 1.72], ["cottage0", -61, -5, 1.55], ["cottage1", -57, 15, 1.35], ["cottage3", 57, -24, 4.55], ["cottage1", 61, -4, 4.75], ["cottage0", 57, 14, 4.95]];
for (const [, x, z] of HOUSES) land.push({ shape: "plate", at: [x, z], r: 6.8, y: GROUND + 0.35, edge: 6 });
for (const [shape, x, z, turn] of HOUSES) { put(shape, [x, z], turn, { flat: 6.4 }); glow(x + Math.sin(turn) * 6.4, 2.4, z - Math.cos(turn) * 6.4, "#ffb868", 2.6); }
// The drying hall on one side of the way up, the heaps and carts on the other.
export const HALL = [24, 36]; put("salthall", HALL, 0, { y: GROUND + 0.16, flat: 15 }); treads.push({ at: HALL, half: [13.5, 6.5], y: GROUND + 0.18 }); for (const x of [-9, 0, 9]) glow(HALL[0] + x, 4.4, HALL[1], "#ffd9a4", 3.0);
export const YARD = [-22, 36]; for (const [k, [x, z, size]] of [[-24, 37.5, 4.8], [-16, 39.5, 3.2], [-32.5, 36, 3.4], [-27, 31.2, 1.9], [-17.6, 33.4, 1.6], [-36.4, 40.4, 2.2], [-11.6, 36.8, 1.4]].entries()) put(`heap${k % 2}`, [x, z], k * 1.3, { size, y: GROUND - 0.06 * size }); for (const [shape, x, z, turn] of [["saltcart", -20.6, 31.4, 2.0], ["saltcart", 9.4, 29.6, 0.5], ["rakes", -23.4, 31.2, 0], ["sacks0", -13.8, 31.9, 0.4], ["sacks1", -11.9, 33.0, 1.9], ["sacks0", 9.0, 33.4, 2.4], ["rakes", 12.2, 28.6, 1], ["crates", 8.2, 38.6, 0.2], ["basket1", 8.6, 36.4, 0], ["basket0", -30, 32.2, 0]]) put(shape, [x, z], turn, { y: GROUND });

// Ways: one round the fields, ends to the dams and to every house, one down to the jetty.
const under = createWaysOver({ ...ground, finds: finds.filter((one) => one.flat) }), lay = (along, more = {}) => { const way = under.lay({ along, seed: SEED + finds.length, rise: 0.2, ...more }); finds.push(...way.finds); treads.push(...way.treads); land.push(way.bed); return way; };
const X = 43, N = -34.5, S = 25.5, LEVEL = GROUND + 0.10; lay([[0, S], [-20, S], [-X, S], [-X, 6], [-X, -10], [-X, N], [-20, N], [0, N], [20, N], [X, N], [X, -10], [X, 6], [X, S], [20, S], [1.6, S]], { from: LEVEL, to: LEVEL });
for (const [x, z, turn] of HOUSES.map(([, ...rest]) => rest)) { const s = Math.sin(turn), c = Math.cos(turn), door = [x + s * 6.3, z - c * 6.3], end = Math.abs(x) > 50 ? [Math.sign(x) * (X + 1.6), door[1] - ((Math.abs(door[0]) - X - 1.6) * Math.sign(x) * -c) / (Math.abs(s) || 1) * 0.2] : [door[0] + s * 0.5, N - 1.6]; lay([door, end], { half: 1.2, edge: 2.5, to: LEVEL }); }
for (const [a, b] of [[[AX[1], S - 1.6], [AX[1], AZ[2] + 1.9]], [[AX[2], S - 1.6], [AX[2], AZ[2] + 1.9]], [[-X + 1.6, 0], [AX[0] - 1.9, 0]], [[X - 1.6, 0], [AX[3] + 1.9, 0]]]) lay([a, b], { half: 1.2, edge: 2, from: LEVEL, to: TOP - 0.04 });
export const SQUARE = [0, 33]; put("place", SQUARE, 0, { y: LEVEL + 0.06, size: 0.72 }); treads.push({ at: SQUARE, r: 6.5, y: LEVEL + 0.06 }); lay([[0, S + 1.5], [0, S + 2.6]], { from: LEVEL, to: LEVEL + 0.02 }); const SHORE = 58; lay([[0, SQUARE[1] + 6], [0, 48], [0, SHORE]], { from: LEVEL + 0.04, to: QUAY });
for (const x of [HALL[0] - 14.6]) lay([[6.2, 34.5], [x, 35.4]], { half: 1.2, from: LEVEL + 0.04, to: GROUND + 0.16 });
// The jetty.
const LONG = 6; export const LANDING = [0, SHORE + LONG * 8 + 6.6]; for (let k = 0; k < LONG; k += 1) put(`jetty${k % 2}`, [0, SHORE + 4 + k * 8], 0, { y: QUAY }); treads.push({ at: [0, SHORE + LONG * 4], half: [1.6, LONG * 4 + 0.6], y: QUAY }, { at: LANDING, r: 6.7, y: QUAY }); put("jettyend", LANDING, 0, { y: QUAY }); put("pad", LANDING, 0, { y: QUAY + 0.01, size: 2.4 });
for (let k = 0; k < LONG; k += 2) glow(0, 2.6, SHORE + 6 + k * 8, "#ffcf92", 1.7); const lamp = (x, z, y, turn = 0) => { put("twinlamp", [x, z], turn, { y }); glow(x, 3 + y, z, "#ffcf92", 2.5); };
for (const s of [-1, 1]) { lamp(LANDING[0] + s * 4.6, LANDING[1] - 4.4, QUAY); lamp(s * 5.4, SQUARE[1] + 3.2, LEVEL + 0.06); lamp(s * 5.4, SQUARE[1] - 3.2, LEVEL + 0.06); lamp(s * 2.1, 46, GROUND + 0.1); } for (const x of [-34, -12, 12, 34]) { lamp(x, N + 2.1, GROUND); if (Math.abs(x) > 20) lamp(x, S - 2.1, GROUND); } for (const s of [-1, 1]) for (const z of [-22, -8, 8, 20]) lamp(s * (X - 2.1), z, GROUND, 1.57); for (const s of [-1, 1]) put("bench", [s * 5.2, SQUARE[1]], s * 1.57, { y: LEVEL + 0.06 });
// Boats, buoys.
for (const [shape, x, z, turn] of [["yacht", 4.4, SHORE + 36, 0.05], ["sailer0", -4.6, SHORE + 28, 3.2], ["sailer1", 52, 104, 2.2], ["yacht", -58, 116, 0.8], ["sailer0", -96, 40, 1.1]]) put(shape, [x, z], turn, { y: 0 }); for (let k = 0; k < 6; k += 1) { const s = k % 2 ? 1 : -1, z = LANDING[1] + 12 + (k >> 1) * 30; put("buoy", [s * (16 + 2 * (k >> 1)), z], k, { y: 0.05 }); glow(s * (16 + 2 * (k >> 1)), 1.4, z, "#ffd9a0", 1.2); }
// Stair trees and small veil trees along the ways, on both sides where there is room (at a corner not on the other way), and agaves at their feet.
const doors = HOUSES.map(([, x, z, turn]) => [x + Math.sin(turn) * 8, z - Math.cos(turn) * 8]), free = (x, z, r = 4.2) => doors.every(([p, q]) => Math.hypot(p - x, q - z) > r) && WHEELS.every(([p, q]) => Math.hypot(p - x, q - z) > 6) && Math.abs(x) > 3.6; for (let k = 0; k < 64; k += 1) { const t = k / 64, h = (q) => hash(k, q, SEED), long = 2 * X, deep = S - N, run = t * 2 * (long + deep), out = (h(1) < 0.72 ? 3.6 : -3.4) + 0.9 * h(2); let x, z; if (run < long) [x, z] = [-X + run, N - out]; else if (run < long + deep) [x, z] = [X + out, N + run - long]; else if (run < 2 * long + deep) [x, z] = [X - (run - long - deep), S + out]; else [x, z] = [-X - out, S - (run - 2 * long - deep)]; if (!free(x, z) || Math.min(Math.abs(x - X), Math.abs(x + X), Math.abs(z - N), Math.abs(z - S)) < 3 || (z > 20 && Math.abs(x) < 42 && out > 0)) continue; if (k % 4 === 2) put(`veiltree${(k >> 2) % 2}`, [x, z], h(3) * 6, { size: 0.52 + 0.16 * h(4) }); else put(`stairtree${(k >> 1) % 2}`, [x, z], h(3) * 6, { size: 0.75 + 0.4 * h(4) }); if (h(5) < 0.7) put(`agave${k % 2}`, [x + 1.1 * Math.cos(k), z + 1.1 * Math.sin(k)], h(6) * 6, { size: 0.6 + 0.5 * h(7) }); }

// Green in clumps on the south side, where the ground lies as low as the fields and nothing grows of itself.
for (let c = 0; c < 26; c += 1) { const h = (q) => hash(c, q, SEED + 7), x0 = (h(1) - 0.5) * 118, z0 = 29 + 31 * h(2) - 0.06 * Math.abs(x0); if (Math.abs(x0) < 6 || (x0 > 4 && x0 < 42 && z0 < 46) || (x0 < -8 && x0 > -40 && z0 < 45)) continue; for (let k = 0; k < 9; k += 1) { const a = k * 2.4 + c, r = 0.9 * Math.sqrt(k) * 1.5, x = x0 + Math.cos(a) * r, z = z0 + Math.sin(a) * r; if (Math.abs(x) < 3.4) continue; put(k === 0 ? `${c % 3 ? "stairtree" : "veiltree"}${c % 2}` : ["tidemound0", "agave0", "tideplume0", "agave1", "tidemound1", "tidefrill", "tideplume1", "tidepads"][k - 1], [x, z], hash(k, c, SEED + 9) * 6, { size: k ? 0.6 + 0.6 * hash(k, c, SEED + 8) : 0.9 + 0.4 * h(3) }); } }

export default {
  ...home, laid: PIECES, name: "Neritha", ...ground, kit: "salt", towns: null, finds: grown(finds), treads,
  wildlife: NERITHA,
  // (Whoever stands among the fields sees the sky in them; from elsewhere it is the sea that mirrors.)
  sheets: [{ at: BRINE, over: [-37, -21, 37, 21] }, { at: 0 }],
  ...hoursOf({ way: 296, moon: [36, 150] }), lights: { all: lights, over: [-75, -70, 75, 130] },
  start: { x: LANDING[0], z: LANDING[1] - 1, turn: 0 },
  sea: { at: 0, colour: "#1fa3a6", drink: [0.18, 0.030, 0.022], foam: "#ffffff", ledge: 1 },
  sky: { ...home.sky, docks: { at: placeOf("neritha").at }, light: { colour: "#fff0d6", strong: 5.0, from: [44, 214] }, suns: [{ from: [45, 216], colour: "#8fc4ff", wide: 0.034 }, { from: [40, 207], colour: "#a6ffc4", wide: 0.026 }] },
  ground: [
    { colours: ["#efe4cc", "#fbf6e8"], wide: 40 },
    { skin: "gravel", colours: ["#5b8a72", "#8fae86"], below: [-0.8, -2.0], patch: [22, 0.46, 0.60], much: 0.7 },
    { skin: "gravel", colours: ["#2f6f62", "#4a7f5c"], below: [-1.8, -3.0], patch: [26, 0.50, 0.60], much: 0.75 },
    { skin: "grass", colours: ["#84906a", "#bcb488"], above: [1.42, 1.9], wide: 22 },
    { skin: "grass", colours: ["#2f6a60", "#74a088"], above: [1.6, 2.6], patch: [40, 0.34, 0.52], much: 0.85 },
  ],
  grows: [
    { net: "tall", shape: "stairtree", kinds: 2, every: 9, above: [1.35, 30], level: 0.7, patch: [40, 0.34, 0.54], size: [0.7, 1.2], clear: 3.2 },
    { net: "tall", shape: "dishtree", kinds: 2, every: 13, above: [2.2, 60], level: 0.9, patch: [48, 0.46, 0.62], size: [0.5, 0.95], clear: 5 },
    { net: "tall", shape: "rock", kinds: 2, every: 26, above: [-3, 1.0], size: [0.5, 1.7], sink: 0.35, tints: ["#e4dcc8", "#cfc7b0"], chance: 0.30, clear: 3 },
    { net: "mid", shape: "tidemound", kinds: 3, every: 4.5, above: [1.42, 60], level: 1.0, patch: [26, 0.36, 0.56], size: [0.5, 1.3], clear: 1.4 },
    { net: "mid", shape: "tideplume", kinds: 2, every: 4, above: [1.42, 60], level: 0.9, patch: [22, 0.42, 0.58], size: [0.6, 1.2], clear: 0.7 },
    { net: "mid", shape: "coral", every: 4, above: [-7, -1.2], patch: [22, 0.50, 0.62], size: [0.4, 1.2] },
    { net: "mid", shape: "weed", every: 3.4, above: [-7, -1.5], patch: [26, 0.50, 0.60], size: [0.4, 0.9] },
    { net: "low", shape: "tidepads", every: 0.8, above: [1.42, 60], level: 0.9, size: [0.6, 1.1], clear: 0.25 },
    { net: "low", shape: "tidefrill", every: 1.9, above: [1.45, 60], level: 0.7, patch: [16, 0.44, 0.58], size: [0.8, 1.4], clear: 0.4 },
  ],
};
// (Walked by scripts/space-age/made-worlds/walks.mjs: from the landing to the square, over the middle dam, round behind the wheels, and through a field.)
export const WALKS = [[[0, SHORE], [0, SQUARE[1]], [0, S], [AX[1], S], [AX[1], AZ[2]], [AX[1], 0], [AX[2], 0], [AX[2], AZ[2]]], [[0, SHORE], [0, SQUARE[1]], [0, S], [-X, S], [-X, N], [0, N], [X, N], [X, 0], [AX[3], 0], [AX[2], 0], [AX[2] - 5, 3], [0, 12]], [[0, SHORE], [0, SQUARE[1]], [6.2, 34.5], [12, 35.6], [19.4, 32.6]]];
