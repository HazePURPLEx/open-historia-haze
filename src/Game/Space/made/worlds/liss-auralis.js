/*! Open Historia — made worlds: Auralis, the lighthouse town of the Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Alone in deep water: a round harbour open to the south, white cottages on the slopes round it, over them the great light. One lands at the end of the jetty and has all of it before him. Metres, x east, z south, the sea at 0.
import { grown, PIECES } from "../lissGrown.js";
import { placeOf } from "../planet/liss.js";
import { guardsOf } from "../planet/guard.js";
import { hash } from "../noise.js";
import { createWaysOver } from "../isleWays.js";
import { hoursOf } from "../lissHours.js";
import { AURALIS } from "../wildlife/liss.js";
import home from "./liss.js";

const SEED = 811, DEG = 180 / Math.PI, finds = [], treads = [], lights = [], put = (shape, at, turn = 0, more = {}) => finds.push({ shape, at, turn: turn * DEG, ...more }), glow = (x, y, z, hex = "#ffc27a", strong = 2.6) => lights.push([x, y, z, hex, strong]);
export const TOWER = [6, -44], HARBOUR = [4, 28], QUAY = 1.0, TOP = 11.5;
const land = [
  { shape: "rolling", high: 6, wide: 260 },
  { shape: "isle", at: [0, -6], wide: 84, long: 1.16, rough: 0.42, high: 7, hill: 60, beach: 12, shelf: [44, 3.4], bays: [[1.5, 0.34, 0.62], [2.5, 0.3, 0.12]] },
  // (The harbour is dug out round; round it a level bank to build the quay on.)
  { shape: "plate", at: TOWER, r: 14, y: TOP, edge: 24 },
  { shape: "plate", at: [4.7, -4.7], r: 10, y: 0.95, edge: 7 }, { shape: "plate", at: HARBOUR, r: 31, y: 0.86, edge: 15 }, { shape: "plate", at: HARBOUR, r: 22.4, y: -3.4, edge: 1.3 }, { shape: "plate", at: [HARBOUR[0], 62], half: [13, 15], y: -3.6, edge: 8 },
];
const STAIRS = { long: 0.8, rise: 0.27 };
const ground = { seed: SEED, base: -46, sea: { at: 0 }, land };

// Where the houses stand: [shape, x, z, where it looks]. Each on ground made level for it.
const at_ = (r, a) => [HARBOUR[0] + Math.sin(a) * r, HARBOUR[1] - Math.cos(a) * r], down = (x, z, more = 0) => Math.atan2(HARBOUR[0] - x, -(HARBOUR[1] - z)) + more;
const HOUSES = [["cottage1", ...at_(38, -0.62), 0.05], ["cottage0", ...at_(37, 0.60), -0.1], ["cottage2", ...at_(39, 1.02), 0], ["cottage3", ...at_(37, 1.50), 0.1], ["cottage0", ...at_(38, -1.12), 0.1], ["cottage2", ...at_(39.5, -1.62), 0],
  ["cottage3", ...at_(55, -0.72), 0.2], ["cottage0", ...at_(56, -1.10), 0.1], ["cottage1", ...at_(57, -1.46), 0], ["cottage0", ...at_(54, 0.86), -0.1], ["cottage1", ...at_(56, 1.24), 0]].map(([shape, x, z, more]) => [shape, x, z, down(x, z, more)]);
// (The lower row stands on a terrace a few steps over the quay, the upper one where a lane can go along it.)
for (const [n, y] of [2, 2, 2, 2, 2, 2, 6.4, 6.0, 5.6, 4.4, 3.2].entries()) land.push({ shape: "plate", at: [HOUSES[n][1], HOUSES[n][2]], r: n < 6 ? 7 : 8.5, y, edge: 7 });
for (const [shape, x, z, turn] of HOUSES) { put(shape, [x, z], turn, { flat: 6.4 }); const s = Math.sin(turn), c = Math.cos(turn); glow(x + s * 6.4, 2.2, z - c * 6.4, "#ffb868", 2.6); }
put("beacon", TOWER, Math.PI, { flat: 13.5 }); put("clockwork", TOWER, Math.PI, { y: TOP + 0.02 }); treads.push({ at: TOWER, r: 6.0, y: TOP + 0.05 }, { at: [TOWER[0], TOWER[1] + 7], half: [1.9, 2.2], y: TOP + 0.05 });
glow(...[TOWER[0], 3, TOWER[1]], "#ffc98a", 3.4); glow(TOWER[0], 3, TOWER[1] + 12, "#ffc27a", 3);

// The quay round the harbour, and the way along it.
const under = createWaysOver({ ...ground, finds: finds.filter((one) => one.flat) }), R = 23.2, OPEN = 2.52, pieces = Math.round((2 * OPEN * R) / 4.9);
for (let k = 0; k < pieces; k += 1) { const a = -OPEN + ((k + 0.5) / pieces) * 2 * OPEN, [x, z] = at_(R, a); put(`quay${k % 2}`, [x, z], a, { y: QUAY }); treads.push({ at: [x + Math.sin(a) * 0.9, z - Math.cos(a) * 0.9], half: [2.62, 1.06], turn: a, y: QUAY }); }
const lay = (along, more = {}) => { const way = under.lay({ along, seed: SEED + finds.length, ...more }); finds.push(...way.finds); treads.push(...way.treads); if (!more.bare) land.push(way.bed); return way; };
const round = (r, from, to) => Array.from({ length: 15 }, (_, k) => at_(r, from + ((to - from) * k) / 14));
lay(round(R + 3.3, -OPEN + 0.25, OPEN - 0.25), { half: 1.4, over: 0.10, rise: 0.05, from: QUAY, to: QUAY, bare: true });
// The place before the harbour, and the stairs up to the light.
const COURT = [TOWER[0], TOWER[1] + 13.2], SQUARE = at_(R + 9.5, 0.02); put("place", SQUARE, 0, { y: QUAY + 0.12 }); treads.push({ at: SQUARE, r: 9, y: QUAY + 0.12 });
const up = lay([[SQUARE[0], SQUARE[1] - 8.4], [SQUARE[0], SQUARE[1] - 12.5], [22, -18], [33, -25], [30, -37], [22, -33], [COURT[0] + 5, COURT[1]]], { ...STAIRS, edge: 4.5, from: QUAY + 0.2, to: TOP + 0.06 });
put("place", COURT, Math.PI, { y: TOP + 0.08, size: 0.62 }); treads.push({ at: COURT, r: 5.58, y: TOP + 0.08 });
// Ways to the upper houses, on both sides.
for (const [from, r, a, b, high] of [[-0.86, 47.2, -0.80, -1.62, 6.4], [0.80, 46.4, 0.74, 1.40, 4.4]]) { lay([at_(R + 4.4, from), at_(R + 12, from), at_(r, a)], { ...STAIRS, from: QUAY + 0.05, to: high + 0.05 }); lay(round(r, a, b)); }
for (const [, x, z] of HOUSES) { const r = Math.hypot(x - HARBOUR[0], z - HARBOUR[1]), a = Math.atan2(x - HARBOUR[0], HARBOUR[1] - z), low = r < 45; lay([at_(r - 6.2, a), at_(low ? R + 4.9 : 48.2, a)], { ...STAIRS, half: 1.2, edge: 2.5, ...(low ? { to: QUAY + 0.05 } : {}) }); }

// The jetty, out to where one lands.
export const LANDING = [HARBOUR[0], 84]; for (let k = 0; k < 9; k += 1) { const z = 9.1 + k * 8; put(`jetty${k % 2}`, [HARBOUR[0], z], 0, { y: QUAY }); } treads.push({ at: [HARBOUR[0], 41.2], half: [1.6, 36.4], y: QUAY }); put("jettyend", LANDING, 0, { y: QUAY }); treads.push({ at: LANDING, r: 6.7, y: QUAY }); put("pad", LANDING, 0, { y: QUAY + 0.01, size: 2.4 });
for (let k = 0; k < 8; k += 1) { const z = 15 + k * 9; if (k % 2) glow(HARBOUR[0], 2.6, z, "#ffcf92", 1.7); } for (const s of [-1, 1]) { put("twinlamp", [LANDING[0] + s * 4.6, LANDING[1] - 4.4], 0, { y: QUAY }); glow(LANDING[0] + s * 4.6, 3, LANDING[1] - 4.4, "#ffcf92", 2.4); }
// Lamps round the harbour, on the place and up the stairs.
for (let k = 0; k < 12; k += 1) { const a = -OPEN + 0.35 + (k / 11) * (2 * OPEN - 0.7); if (Math.abs(a) < 0.18) continue; const [x, z] = at_(R + 1.55, a); put("twinlamp", [x, z], a, { y: QUAY }); glow(x, 3, z, "#ffcf92", 2.6); }
for (const a of [0.7, 2.44, 3.84, 5.58]) { const [x, z] = [SQUARE[0] + Math.sin(a) * 7.9, SQUARE[1] - Math.cos(a) * 7.9]; put("twinlamp", [x, z], a, { y: QUAY + 0.12 }); glow(x, 3, z, "#ffcf92", 2.6); } for (const a of [1.57, -1.57]) put("bench", [SQUARE[0] + Math.sin(a) * 7.4, SQUARE[1] - Math.cos(a) * 7.4], a, { y: QUAY + 0.12 });
for (let n = 6; n < up.line.length - 3; n += 11) { const [x, y, z, turn] = up.line[n], s = ((n - 6) / 11) % 2 < 1 ? -1 : 1, p = [x + Math.cos(turn) * s * 1.95, z + Math.sin(turn) * s * 1.95]; put("twinlamp", p, turn, { y: y - 0.1 }); glow(p[0], 3, p[1], "#ffcf92", 2.4); }
// Boats, most of them in the harbour; buoys that show the way in; nets and catch on the quay.
for (const [shape, x, z, turn] of [["yacht", 10.2, 69, 0.06], ["yacht", -15.0, 25, 2.3], ["sailer0", 22.6, 36, -0.55], ["sailer1", 13.4, 12.6, 0.95], ["sailer0", -10, 43, 0.2], ["sailer1", 66, 118, 2.2], ["sailer0", -92, 96, 1.1], ["yacht", 48, 150, -0.7]]) put(shape, [x, z], turn, { y: 0 });
for (let k = 0; k < 8; k += 1) { const s = k % 2 ? 1 : -1, z = 72 + (k >> 1) * 34; put("buoy", [HARBOUR[0] + s * (19 + 2 * (k >> 1)), z], k, { y: 0.05 }); glow(HARBOUR[0] + s * (19 + 2 * (k >> 1)), 1.4, z, "#ffd9a0", 1.2); }
for (const [shape, r, a, turn] of [["crates", R + 1.5, -1.95, 0.3], ["barrel", R + 1.6, -1.86, 0], ["nets", R + 1.7, 1.93, 1.2], ["basket1", R + 1.4, 1.80, 0], ["crates", R + 1.7, 0.95, 1.2], ["basket0", R + 1.5, 1.02, 0], ["basket2", R + 1.6, -0.52, 0], ["barrel", R + 1.4, 2.02, 0]]) { put(shape, at_(R + 1.55 + (r - R - 1.55), a), turn, { y: QUAY }); }
// Green by the houses and along the stairs.
for (let k = 0; k < 46; k += 1) { const h = (q) => hash(k, q, SEED), [x, , z, turn] = up.line[2 + Math.floor(h(1) * (up.line.length - 6))], s = h(2) < 0.5 ? -1 : 1, o = 1.9 + 1.4 * h(3), p = [x + Math.cos(turn) * s * o, z + Math.sin(turn) * s * o]; if (Math.hypot(p[0] - COURT[0], p[1] - COURT[1]) > 7) put(`agave${k % 2}`, p, h(4) * 6, { size: 0.45 + 0.5 * h(5) }); }

export default {
  ...home, laid: PIECES, name: "Auralis", wildlife: AURALIS, ...ground, kit: "auralis", towns: null, finds: grown([...finds, ...guardsOf("auralis")]), treads,
  ...hoursOf({ way: 318, moon: [38, 196] }), lights: { all: lights, over: [-70, -72, 80, 190] },
  start: { x: LANDING[0], z: LANDING[1] - 1, turn: 0 },
  sea: { at: 0, colour: "#1c8f9a", drink: [0.19, 0.036, 0.024], foam: "#ffffff", ledge: 1 },
  sky: { ...home.sky, docks: { at: placeOf("auralis").at }, light: { colour: "#ffe6c0", strong: 5.0, from: [36, 222] }, suns: [{ from: [37, 224], colour: "#8fc4ff", wide: 0.034 }, { from: [33, 215], colour: "#a6ffc4", wide: 0.026 }] },
  ground: [
    { colours: ["#ecdcb6", "#f9f0d8"], wide: 40 },
    { skin: "gravel", colours: ["#5b8a72", "#8fae86"], below: [-0.8, -2.0], patch: [22, 0.46, 0.60], much: 0.7 },
    { skin: "gravel", colours: ["#2f6f62", "#4a7f5c"], below: [-1.8, -3.0], patch: [26, 0.50, 0.60], much: 0.75 },
    { skin: "grass", colours: ["#7c8c66", "#c8bc88"], above: [1.35, 2.3], wide: 22 },
    { skin: "grass", colours: ["#3f7060", "#86ac80"], above: [1.8, 4.2], patch: [46, 0.36, 0.54], much: 0.85 },
    { colours: ["#c8b795", "#f2e8cf"], steep: [0.20, 0.36], bands: 2.4 },
  ],
  grows: [
    { net: "tall", shape: "sunstair", kinds: 2, every: 9, above: [1.3, 30], level: 0.7, patch: [44, 0.34, 0.54], size: [0.75, 1.2], clear: 3.2 },
    { net: "tall", shape: "sundish", kinds: 2, every: 11, above: [4.5, 60], level: 0.9, patch: [52, 0.46, 0.62], size: [0.5, 0.95], clear: 5 },
    { net: "tall", shape: "rock", kinds: 2, every: 26, above: [-3, 20], size: [0.5, 1.9], sink: 0.35, tints: ["#d8cfb8", "#c4bca4"], chance: 0.34, clear: 3 },
    { net: "mid", shape: "sunmound", kinds: 3, every: 4.5, above: [1.5, 60], level: 1.0, patch: [26, 0.36, 0.56], size: [0.5, 1.3], clear: 1.2 },
    { net: "mid", shape: "sunplume", kinds: 2, every: 4, above: [1.5, 60], level: 0.9, patch: [22, 0.42, 0.58], size: [0.6, 1.2], clear: 0.7 },
    { net: "mid", shape: "coral", every: 4, above: [-7, -1.2], patch: [22, 0.50, 0.62], size: [0.4, 1.2] },
    { net: "mid", shape: "weed", every: 3.4, above: [-7, -1.5], patch: [26, 0.50, 0.60], size: [0.4, 0.9] },
    { net: "low", shape: "sunpads", every: 0.8, above: [1.4, 60], level: 0.9, size: [0.6, 1.1], clear: 0.25 },
    { net: "low", shape: "sunfrill", every: 1.9, above: [1.5, 60], level: 0.7, patch: [16, 0.44, 0.58], size: [0.8, 1.4], clear: 0.4 },
  ],
};
