/*! Open Historia — made worlds: Oravel, the cargo town of the Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A great paved yard on the south side of a green island, straight under the ring of docks: golden cranes with necks like birds over the ships, a row of curved warehouses, stacks of containers, the harbour tower; behind them the houses of those who work here. One lands on a jetty west of the ships. Metres, x east, z south, the sea at 0.
// Planet, place 165 E, 19 N: planet/liss.js. What it is built of: kitCargo.js beside kitIsles.js.
import { hash } from "../noise.js";
import { createWaysOver } from "../isleWays.js";
import { hoursOf } from "../lissHours.js";
import { placeOf } from "../planet/liss.js";
import home from "./liss.js";

const SEED = 881, DEG = 180 / Math.PI, finds = [], treads = [], lights = [], put = (shape, at, turn = 0, more = {}) => finds.push({ shape, at, turn: turn * DEG, ...more }), glow = (x, y, z, hex = "#ffc27a", strong = 2.6) => lights.push([x, y, z, hex, strong]);
export const YARD = 1.7; const X0 = -52, X1 = 52, Z0 = -32, Z1 = 24, GROUND = YARD - 0.32;
const land = [
  { shape: "rolling", high: 6, wide: 240 },
  { shape: "isle", at: [6, -22], wide: 76, long: 1.22, rough: 0.40, high: 8, hill: 56, beach: 12, shelf: [44, 3.4], bays: [[1.57, 0.5, 0.2]] },
  { shape: "plate", at: [0, (Z0 + Z1) / 2], half: [(X1 - X0) / 2 + 1, (Z1 - Z0) / 2 + 1], y: GROUND, edge: 11 },
  // (Before the quay it is dug deep enough for the ships.)
  { shape: "plate", at: [8, 78], r: 46, y: -5.2, edge: 34 }, { shape: "plate", at: [3, Z1 + 0.9 + 9], half: [40, 9], y: -5.0, edge: 1.4 },
];
const ground = { seed: SEED, base: -44, sea: { at: 0 }, land };

// The yard: slabs, the rails of the cranes along its edge, the quay before it and round its western corner.
const TRACK = Z1 - 4; for (let x = X0 + 4, i = 0; x < X1; x += 8, i += 1) for (let z = Z0 + 4, j = 0; z < Z1; z += 8, j += 1) put(z === TRACK ? "slabrail" : `slab${(i * 3 + j * 5) % 2}`, [x, z], hash(i, j, SEED) < 0.5 ? 0 : Math.PI, { y: YARD });
treads.push({ at: [(X0 + X1) / 2, (Z0 + Z1) / 2], half: [(X1 - X0) / 2, (Z1 - Z0) / 2], y: YARD }); for (let x = X0 + 2.5, k = 0; x < X1; x += 5, k += 1) put(`quay${k % 2}`, [x, Z1 + 0.02], 0, { y: YARD + 0.02 }); treads.push({ at: [0, Z1 - 0.8], half: [(X1 - X0) / 2, 1.0], y: YARD + 0.02 });

// The cranes, their necks over the ship.
export { TRACK }; export const CRANES = [[-6, "crane0", 1], [22, "crane1", 1.06]]; for (const [x, shape, size] of CRANES) { put(shape, [x, TRACK], Math.PI + (x > 0 ? 0.10 : -0.05), { size, y: YARD }); glow(x, 8, TRACK + 3, "#ffd9a4", 2.6); } put("crane1", [44, TRACK], Math.PI / 2 + 0.55, { size: 0.86, y: YARD });
export const SHIP = [10, Z1 + 6.4]; put("freighter", SHIP, Math.PI / 2, { y: 0 }); for (const x of [-10, 4, 18, 30]) glow(SHIP[0] + x - 8, 5, SHIP[1] - 4.8, "#ffd9a4", 1.4);
// The warehouses, their gates to the yard.
export const STORES = [[-40, "warehouse0"], [-22, "warehouse1"], [-4, "warehouse2"], [14, "warehouse1"], [32, "warehouse0"]].map(([x, shape]) => [x, Z0 + 11.4, shape]); for (const [x, z, shape] of STORES) { put(shape, [x, z], Math.PI, { y: YARD }); glow(x, 4.2, z + 12.4, "#ffc88a", 3.2); if (shape === "warehouse1") glow(x, 3, z + 6, "#ffc27a", 3.4); }
// Containers in blocks, with lanes between them; here and there one is missing.
const DYES = ["#c98a74", "#86b4b4", "#efe4cc", "#dcb67c", "#aec6ba", "#f6efe0", "#b88674"]; const stack = (x, z, high, turn = 0) => { for (let y = 0; y < high; y += 1) put("container", [x + 0.12 * (hash(x, y, SEED) - 0.5), z + 0.12 * (hash(z, y, SEED) - 0.5)], turn, { y: YARD + 0.01 + y * 2.5, tint: DYES[Math.floor(hash(Math.round(x * 3), Math.round(z * 7) + y, SEED + 3) * DYES.length)] }); };
for (const [x0, z0, nx, nz] of [[-20, 6.4, 2, 3], [-1.6, 6.4, 3, 3], [22, 6.4, 3, 3]]) for (let i = 0; i < nx; i += 1) for (let j = 0; j < nz; j += 1) { const h = hash(i + x0, j, SEED + 1); if (h < 0.12) continue; stack(x0 + i * 5.5, z0 + (j - 1) * 2.72, h < 0.45 ? 1 : h < 0.85 ? 2 : 3); } stack(41.5, 5, 2, Math.PI / 2); stack(44.4, 5, 1, Math.PI / 2); stack(-46.6, -3, 1, Math.PI / 2);
// The harbour tower on the corner by the jetty, lamps, what stands about.
export const TOWER = [-45, 14.4]; put("harbourtower", TOWER, 2.2, { y: YARD }); glow(TOWER[0] + 2.8, 2.8 + YARD, TOWER[1] + 3.6, "#ffd9a4", 2.4); for (const [x, z, turn] of [[-31, 11.6, Math.PI], [-9.0, 11.6, Math.PI], [16.6, 11.6, Math.PI], [40, 11.2, Math.PI], [-31, 1.2, 0], [-8.4, 1.2, 0], [17, 1.2, 0], [47.6, -3, 0]]) { put("arclamp", [x, z], turn, { y: YARD }); glow(x, 9.2, z - Math.cos(turn) * 2, "#ffe0b4", 4.2); }
for (const [shape, x, z, turn] of [["crates", -27.6, -6.6, 0.2], ["crates", -16.4, -6.4, 1.8], ["barrel", -15.4, -5.6, 0], ["barrel", -14.9, -6.6, 0], ["nets", -33.4, 21.2, 0.4], ["crates", 8.8, -6.6, 1.2], ["basket1", 9.9, -5.6, 0], ["basket0", 19.4, -6.4, 0], ["barrel", 20.2, -5.6, 0], ["crates", -36.6, 20.6, 2.4], ["basket2", -35, 21.4, 0], ["crates", 38.2, -6.6, 0.4], ["bench", -39.6, 9.6, 1.6], ["bench", -41.2, 7.8, 0]]) put(shape, [x, z], turn, { y: YARD + 0.01 });

// The houses behind, on the green side, and a lane to them between two warehouses.
const HOUSES = [["cottage1", -34, -52, 3.0, 3.0], ["cottage0", -16, -56, 3.15, 3.6], ["cottage2", 4, -57, 3.2, 3.8], ["cottage0", 24, -54, 3.4, 3.4], ["cottage3", 42, -49, 3.7, 2.8]];
for (const [, x, z, , y] of HOUSES) land.push({ shape: "plate", at: [x, z], r: 7, y, edge: 7 }); for (const [shape, x, z, turn] of HOUSES) { put(shape, [x, z], turn, { flat: 6.4 }); glow(x + Math.sin(turn) * 6.4, 3 + 2.4, z - Math.cos(turn) * 6.4, "#ffb868", 2.6); }
const under = createWaysOver({ ...ground, finds: finds.filter((one) => one.flat) }), lay = (along, more = {}) => { const way = under.lay({ along, seed: SEED + finds.length, long: 0.8, rise: 0.24, ...more }); finds.push(...way.finds); treads.push(...way.treads); land.push(way.bed); return way; };
const LANE = -40.5, street = lay([[-45, LANE], [-34, LANE - 1.5], [-15, LANE - 3.4], [4, LANE - 4], [24, LANE - 3], [40, LANE], [47, LANE + 3]], { long: 1.5, rise: 0.1 }); const level = (x) => street.line.reduce((best, p) => (Math.abs(p[0] - x) < Math.abs(best[0] - x) ? p : best)); for (const [, x, z, turn, y] of HOUSES) { const p = level(x + Math.sin(turn) * 8); lay([[x + Math.sin(turn) * 6.3, z - Math.cos(turn) * 6.3], [p[0], p[2] - 1.5]], { half: 1.2, edge: 2.5, from: y + 0.05, to: p[1] }); }
for (const x of [-49.6, 23]) { const p = level(x); lay([[Math.max(p[0], x), p[2] + (x < -48 ? 0.4 : 1.5)], [x, LANE + 4.5], [x, Z0 + 0.4]], { half: 1.2, edge: 2.5, from: p[1], to: YARD }); } for (const x of [-40, -24, -5, 14, 34]) { const p = level(x); put("twinlamp", [p[0], p[2] + 2.1], 0, {}); glow(p[0], p[1] + 3, p[2] + 2.1, "#ffcf92", 2.4); }
// The jetty and the landing.
const JX = -45, LONG = 6; export const LANDING = [JX, Z1 + LONG * 8 + 6.6]; for (let k = 0; k < LONG; k += 1) put(`jetty${k % 2}`, [JX, Z1 + 4.1 + k * 8], 0, { y: YARD + 0.02 }); treads.push({ at: [JX, Z1 + LONG * 4], half: [1.6, LONG * 4 + 0.6], y: YARD + 0.02 }, { at: LANDING, r: 6.7, y: YARD + 0.02 }); put("jettyend", LANDING, 0, { y: YARD + 0.02 }); put("pad", LANDING, 0, { y: YARD + 0.03, size: 2.4 }); for (let k = 0; k < LONG; k += 2) glow(JX, 3.4, Z1 + 6 + k * 8, "#ffcf92", 1.7); for (const s of [-1, 1]) { put("twinlamp", [JX + s * 4.6, LANDING[1] - 4.4], 0, { y: YARD }); glow(JX + s * 4.6, 4.6, LANDING[1] - 4.4, "#ffcf92", 2.4); }
// Other ships: one waits outside, small boats lie at the jetty and go about.
for (const [shape, x, z, turn, size = 1] of [["freighter", 96, 128, 2.2], ["yacht", JX + 4.4, Z1 + 26, 0.04], ["yacht", JX - 4.2, Z1 + 14, 3.1], ["sailer0", -92, 60, 0.9], ["sailer1", 18, 112, -0.8], ["yacht", -14, 78, 1.9]]) put(shape, [x, z], turn, { y: 0, size }); for (let k = 0; k < 8; k += 1) { const s = k % 2 ? 1 : -1, z = 60 + (k >> 1) * 34, x = 46 + (k >> 1) * 6 + s * 17; put("buoy", [x, z], k, { y: 0.05 }); glow(x, 1.4, z, "#ffd9a0", 1.2); }
// Green between the warehouses and along the lane.
for (const x of [-49.4, -31, -13, 5, 23, 41, 49.2]) for (let k = 0; k < 3; k += 1) { if (x === 23) continue; const z = Z0 - 1.6 - k * 1.9; put(["agave0", "bush", "agave1"][k], [x + (hash(x, k, SEED) - 0.5) * 4, z], k * 2, { size: 0.7 + 0.5 * hash(k, x, SEED) }); } for (let k = 0; k < 15; k += 1) { const x = -48 + k * 7, z = LANE + 4.6 + 1.2 * hash(k, 1, SEED + 5); if (Math.abs(x + 49.6) < 3.4 || Math.abs(x - 23) < 3.4) continue; put(`palm${k % 2}`, [x, z], hash(k, 2, SEED) * 6, { size: 0.95 + 0.4 * hash(k, 3, SEED) }); }

export default {
  ...home, name: "Oravel", ...ground, kit: "cargo", towns: null, finds, treads,
  sheets: [{ at: 0 }],
  ...hoursOf({ way: 254, moon: [34, 206] }), lights: { all: lights, over: [-75, -75, 80, 100] },
  start: { x: LANDING[0], z: LANDING[1] - 1, turn: 0.35 },
  sea: { at: 0, colour: "#1a8c98", drink: [0.19, 0.038, 0.026], foam: "#ffffff", ledge: 1 },
  sky: { ...home.sky, docks: { at: placeOf("oravel").at }, light: { colour: "#ffe8c6", strong: 5.0, from: [40, 206] }, suns: [{ from: [41, 208], colour: "#8fc4ff", wide: 0.034 }, { from: [36, 199], colour: "#a6ffc4", wide: 0.026 }] },
  ground: [
    { colours: ["#ecdcb6", "#f9f0d8"], wide: 40 },
    { skin: "gravel", colours: ["#5b8a72", "#8fae86"], below: [-0.8, -2.0], patch: [22, 0.46, 0.60], much: 0.7 },
    { skin: "gravel", colours: ["#2f6f62", "#4a7f5c"], below: [-1.8, -3.0], patch: [26, 0.50, 0.60], much: 0.75 },
    { skin: "grass", colours: ["#7d8446", "#b3a862"], above: [1.75, 2.4], wide: 22 },
    { skin: "grass", colours: ["#4a6a30", "#7f9146"], above: [1.9, 3.8], patch: [40, 0.32, 0.50], much: 0.88 },
    { colours: ["#c8b795", "#f2e8cf"], steep: [0.20, 0.36], bands: 2.4 },
  ],
  grows: [
    { net: "tall", shape: "palm", kinds: 2, every: 8, above: [1.7, 30], level: 0.7, patch: [40, 0.32, 0.52], size: [0.8, 1.4], clear: 2.6 },
    { net: "tall", shape: "crown", kinds: 2, every: 10, above: [2.6, 60], level: 0.9, patch: [48, 0.42, 0.58], size: [0.5, 1.0], clear: 5 },
    { net: "tall", shape: "rock", kinds: 2, every: 26, above: [-3, 1.2], size: [0.5, 1.7], sink: 0.35, tints: ["#d8cfb8", "#c4bca4"], chance: 0.30, clear: 3 },
    { net: "mid", shape: "bush", every: 4.2, above: [1.75, 60], level: 1.0, patch: [26, 0.34, 0.54], size: [0.5, 1.3], clear: 1.4 },
    { net: "mid", shape: "fern", every: 3.8, above: [1.75, 60], level: 0.9, patch: [22, 0.40, 0.56], size: [0.6, 1.2], clear: 0.7 },
    { net: "mid", shape: "coral", every: 4, above: [-4.6, -1.2], patch: [22, 0.50, 0.62], size: [0.4, 1.2] },
    { net: "mid", shape: "weed", every: 3.4, above: [-7, -1.5], patch: [26, 0.50, 0.60], size: [0.4, 0.9] },
    { net: "low", shape: "grass", every: 0.8, above: [1.75, 60], level: 0.9, size: [0.6, 1.1], clear: 0.25 },
    { net: "low", shape: "flower", every: 1.9, above: [1.8, 60], level: 0.7, patch: [16, 0.44, 0.58], size: [0.8, 1.4], clear: 0.4 },
  ],
};
// (Walked by scripts/space-age/made-worlds/walks.mjs: along the quay under the cranes, back between the stacks and the warehouses, and to the houses.)
export const WALKS = [[[JX, Z1], [-38, 21.6], [-14, 21.6], [-14, 14.6], [8, 14.6], [8, 21.6], [14, 21.6], [14, 14.6], [36, 14.6], [36, 12.8], [0, 13], [-6.6, 13], [-6.6, -3], [32, -4]], [[JX, Z1], [-38, 21.6], [-38, 0], [-49.6, -8], [-49.6, Z0], [-49.6, LANE + 4.5], [-34, LANE - 1.5], [4, LANE - 4], [23, LANE - 2.6], [23, Z0], [23, -6]]];
