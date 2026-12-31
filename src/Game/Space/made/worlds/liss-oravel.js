/*! Open Historia — made worlds: Oravel, the harbour of the Liss under the ring of docks © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A round harbour open to the south, in its middle an isle with the lift of light that goes up to the ring. Round the water three terraces, one above the other: below the quay with the cranes, on the middle one the halls and a narrow lane behind them, on the uppermost the houses and the green. All of it lies round the middle of the water, [0, 0]: `P(r, a)` is a place r metres from there, `a` degrees from north over east. Metres, x east, z south, the sea at 0.
// Planet, place 165 E, 19 N: planet/liss.js. What it is built of: kitCargo.js beside kitIsles.js.
import { grown, PIECES } from "../lissGrown.js";
import { hash } from "../noise.js";
import { createWaysOver } from "../isleWays.js";
import { BRIDGE, bridgeAt, LIFT, REACH, TERRACES, WALK } from "../kitCargo.js";
import { hoursOf } from "../lissHours.js";
import { placeOf } from "../planet/liss.js";
import { guardsOf } from "../planet/guard.js";
import home from "./liss.js";
import { ORAVEL } from "../wildlife/islands.js";

const SEED = 881, D = Math.PI / 180, finds = [], treads = [], lights = [], P = (r, a) => [Math.sin(a * D) * r, -Math.cos(a * D) * r];
/** Puts a shape at r metres and `a` degrees. `face`: 180 its front to the water, 0 outward, 90 along the shore. */
const put = (shape, r, a, face = 180, more = {}) => finds.push({ shape, at: P(r, a), turn: a + face, ...more }), glow = (r, a, y, hex = "#ffc27a", strong = 2.6) => { const [x, z] = P(r, a); lights.push([x, y, z, hex, strong]); };
const { low, mid, high } = TERRACES, land = [
  { shape: "rolling", high: 5, wide: 240 },
  { shape: "isle", at: [0, -86], wide: 142, long: 1.10, rough: 0.34, high: 26, hill: 60, beach: 12, shelf: [44, 3.4], bays: [[1.57, 0.5, 0.2]] },
  { shape: "plate", at: [0, 74], r: 62, y: -8, edge: 40 }, { shape: "plate", at: [0, 0], r: low.r0 + 6, y: -7.5, edge: 1.6 },
];
// The ground under the terraces, the uppermost first, so that each keeps its own height before the next.
const bed = (from, to, r0, r1, y, edge) => { const line = [], many = Math.ceil((to - from) / 4); for (let k = 0; k <= many; k += 1) { const a = from + ((to - from) * k) / many, [x, z] = P((r0 + r1) / 2, a); line.push([x, y, z, (a + 90) * D]); } const far = r1 + edge + 6; land.push({ shape: "way", line, half: (r1 - r0) / 2 - 0.6, edge, box: [-far, -far, far, far] }); };
// (Each step of the ground lies a little behind the wall that hides it.)
bed(-64, 64, high.r0 - 6, high.r1 + 16, high.y - 0.35, 14); bed(-90, 90, mid.r0 - 6, mid.r1 + 2.2, mid.y - 0.45, 0.7); bed(-115, 115, low.r0 + 1.8, low.r1 + 2.2, low.y - 0.5, 0.7);
const ground = { seed: SEED, base: -44, sea: { at: 0 }, land };
for (const [name, { r0, r1, y, step }, far] of [["low", low, 115], ["mid", mid, 90], ["high", high, 64]]) { const m = (r0 + r1) / 2; for (let a = -far + step / 2; a < far; a += step) put(`${name}ring`, m, a, 0, { y }); for (const s of [-1, 1]) { const end = s * far; put(`${name}end`, m, end, s > 0 ? 0 : 180, { y }); treads.push({ at: P(m, end), r: (r1 - r0) / 2 - 0.05, y }); } treads.push({ at: [0, 0], ring: [r0 + 0.05, r1], part: [(360 - far) * D, (360 + far) * D], y }); }

// Stairs: `a` where, from which terrace to the next. Broad treads lie over each flight.
const flight = (a, r, y, face = 180) => { put("stair", r, a, face, { y }); /* (From before its lowest step, which bows out.) */ const [x, z] = P(r + (face === 180 ? -4.1 : 4.1), a); treads.push({ at: [x, z], half: [3.1, 4.15], turn: (a + face) * D, y, to: y - 3.6 }); };
export const STAIRS = [-79, -11, 34, 79]; for (const a of STAIRS) flight(a, mid.r0 + 0.1, mid.y); for (const a of [-55, 11, 57]) flight(a, high.r0 + 0.1, high.y);

// The halls, the greatest in the middle, their mouths to the water; racks inside and before them.
export const HALLS = [[-67, "hall0", 1], [-44, "hall1", 1.06], [-22, "hall0", 1], [0, "hall2", 1.2], [22, "hall1", 1], [44, "hall0", 1.06], [67, "hall1", 1]]; for (const [n, [a, shape, size]] of HALLS.entries()) { const r = 91.5; put(shape, r, a, 180, { y: mid.y, size }); put(`garland${shape.at(-1)}`, r, a, 180, { y: mid.y, size }); for (const [d, s] of [[-13, 2.4], [-4, 3.2], [5, 3]]) glow(r + d * size, a, mid.y + 3.4, "#ffc685", s); for (const s of [-1, 1]) if (hash(n, s + 2, SEED) < 0.8) put(`rack${(n + s + 3) % 3}`, r - 1.5 * size + (s > 0 ? 1.6 : 0), a + s * 2.9 * size, 180 + s * 68, { y: mid.y, size: 0.72 }); }
for (const [r, a, k] of [[73.2, -104, 0], [73.2, -95, 1], [73.4, -68, 2], [73.4, -59, 0], [73.4, -32, 1], [73.4, -23, 2], [73.4, 2, 0], [73.4, 11, 1], [73.4, 22, 2], [73.4, 48, 0], [73.4, 57, 1], [73.4, 66, 2], [73.2, 92, 1], [73.2, 101, 0]]) { put(`rack${k}`, r, a, 180, { y: low.y }); glow(r - 3, a, low.y + 3, "#ffd6a0", 1.7); }
for (const [shape, r, a, y] of [["cases0", 72.6, -39, 0], ["roe0", 72.8, -41.6, 0], ["cases1", 72.4, -44.4, 0], ["roe1", 72.6, -47.6, 0], ["cases1", 72.4, 41, 0], ["roe0", 72.6, 43.6, 0], ["cases0", 72.4, 16.4, 0], ["cases0", 72, 86, 0], ["roe1", 72, 108, 0], ["cases0", 72, -87, 0], ["cases1", 80.5, -32, 1], ["roe0", 80, -35, 1], ["cases0", 80.6, 12.5, 1], ["cases1", 80.8, 51.2, 1], ["cases0", 108.6, -33, 1], ["cases1", 108.8, 20, 1], ["roe0", 108.8, 36, 1], ["cases0", 106.5, 52, 1], ["roe1", 107.4, -13, 1]]) { put(shape, r, a, 180 + hash(r, a, SEED) * 90, { y: y ? mid.y : low.y }); if (shape.startsWith("roe")) glow(r, a, (y ? mid.y : low.y) + 1.8, "#8fe3da", 1.6); }

// The cranes over the freighter, and one that sleeps.
export const SHIP = { r: 42.6, a: 3 }; put("hauler", SHIP.r, SHIP.a, 90, { y: 0 }); for (const a of [-30, -11, 17, 36]) glow(SHIP.r + 7, a, 5, "#8fe9ff", 1.2);
export const CRANES = [[-17, "heron0", 1], [3, "heron1", 1], [23, "heron0", 0.94], [-50, "heron2", 0.96], [54, "heron2", 0.86]]; for (const [a, shape, size] of CRANES) { put(shape, 64.6, a, 180 + (shape === "heron2" ? 34 : 0), { y: low.y, size }); glow(64.6, a, low.y + 5, "#ffd9a4", 2.6); } void REACH;

// The isle of the lift, the bridge to it, and what climbs.
export const BRIDGE_AT = -76; put("lift", 0, 0, 0, { y: low.y }); put("liftbeam", 0, 0, 0, { y: low.y }); treads.push({ at: [0, 0], r: LIFT.r, y: low.y }); const mid_ = (LIFT.r + low.r0) / 2; put("bridge", mid_, BRIDGE_AT, 0, { y: low.y }); for (let k = 0; k < 12; k += 1) { const z0 = -BRIDGE.long / 2 + k * 4 - (k ? 0.02 : 0.6), z1 = -BRIDGE.long / 2 + (k + 1) * 4 + (k < 11 ? 0.02 : 0.6), z = (z0 + z1) / 2; treads.push({ at: P(mid_ - z, BRIDGE_AT), half: [BRIDGE.half, (z1 - z0) / 2], turn: BRIDGE_AT * D, y: low.y + Math.max(0, bridgeAt(z1)), to: low.y + Math.max(0, bridgeAt(z0)) }); } for (let k = 0; k < 6; k += 1) glow(16 + k * 8.4, BRIDGE_AT, low.y + 3, "#8fe9ff", 1.3); for (let k = 0; k < 6; k += 1) glow(8.5, k * 60, low.y + 3.4, "#9ff0ff", 3.2);
// The walks above: from the uppermost terrace over the lane, out between two halls.
export const WALKS_AT = [-33, 33]; for (const a of WALKS_AT) { const r = high.r0 - WALK.from + 0.6; put("highwalk", r, a, 180, { y: high.y }); treads.push({ at: P(r - (WALK.from + WALK.to) / 2 * -1, a), half: [WALK.half, (WALK.from - WALK.to) / 2 + 0.3], turn: (a + 180) * D, y: high.y }, { at: P(r + WALK.to - WALK.r, a), r: WALK.r, y: high.y }); glow(r + WALK.to - WALK.r, a, high.y + 2.4, "#8fe9ff", 1.4); }

// The lane behind the halls, arches over it; lamps; bowls with plants; what hangs from the walls.
for (let a = -84, k = 0; a <= 84; a += 8, k += 1) { if (STAIRS.length && [-55, 11, 57].some((s) => Math.abs(a - s) < 4) || WALKS_AT.some((s) => Math.abs(a - s) < 3)) continue; if (Math.abs(a) < 66) { put(`lanearch${k % 2}`, 108.1, a, 0, { y: mid.y }); glow(108, a, mid.y + 3, "#ffb568", 1.5); } }
for (let a = -110, k = 0; a <= 110; a += 11, k += 1) { if (Math.abs(a - BRIDGE_AT) > 4) { put("lily", 61.6, a + (k % 2 ? 1 : -1), 0, { y: low.y, size: 0.82 }); glow(61.8, a, low.y + 4.2, "#ffd9a4", 2.6); } } for (const a of [-86, -56, -33, -10.5, 10.5, 33, 56, 86]) { put("lily", 78, a + 4.2, 0, { y: mid.y }); glow(78, a + 4.2, mid.y + 4.2, "#ffd9a4", 2.4); } for (let a = -60; a <= 60; a += 15) { put("lily", 113.4, a + 3, 0, { y: high.y }); glow(113.6, a + 3, high.y + 4.2, "#ffd9a4", 2.2); }
const plant = (r, a, y, n, tree = null) => { put("tub", r, a, 0, { y }); const [x, z] = P(r, a); if (tree) finds.push({ shape: tree, at: [x, z], turn: n * 77, y: y + 0.7, size: 0.86 + 0.25 * hash(n, 9, SEED) }); for (const [k, shape] of [["agave0", 1.0], ["tidemound0", 0.42], ["agave1", 0.7], ["tidemound1", 0.42]].entries()) { const b = n + k * 1.9, o = k ? 0.85 : 0; finds.push({ shape: shape[0], at: [x + Math.cos(b) * o, z + Math.sin(b) * o], turn: b * 57, y: y + 0.72, size: shape[1] * (0.9 + 0.3 * hash(n, k, SEED)) }); } };
for (const [n, a] of [-108, -99.5, -72, -63.5, -27.5, 6.5, 26.5, 52.5, 61.5, 96.5, 106].entries()) plant(73.6, a, low.y, n); for (const [n, a] of [-83, -57.5, -53, -29, -15, 15, 29, 37, 57.5, 83].entries()) plant(79.6, a, mid.y, n + 20, ["tree1", "tree0", "tree3"][n % 3]); for (const [n, a] of [-50, -28, -6, 20, 42].entries()) plant(115, a, high.y, n + 40);
for (let a = -88, k = 0; a <= 88; a += 3.4, k += 1) { if (STAIRS.some((s) => Math.abs(a - s) < 4) || hash(k, 1, SEED) < 0.38) continue; put(`vine${k % 2}`, mid.r0 - 0.42, a, 180, { y: mid.y + 0.02, size: 0.55 + 0.25 * hash(k, 2, SEED) }); } for (let a = -62, k = 0; a <= 62; a += 3.1, k += 1) { if ([-55, 11, 57].some((s) => Math.abs(a - s) < 4) || hash(k, 3, SEED) < 0.4) continue; put(`vine${k % 2}`, high.r0 - 0.42, a, 180, { y: high.y + 0.02, size: 0.55 + 0.25 * hash(k, 4, SEED) }); }

for (let a = -87, k = 0; a <= 87; a += 5.8, k += 1) if (!STAIRS.some((s) => Math.abs(a - s) < 5.2)) put(`spill${k % 2}`, mid.r0 - 0.02, a + 1.5 * hash(k, 5, SEED), 180, { y: mid.y + 0.05 }); for (let a = -60, k = 0; a <= 60; a += 7.5, k += 1) if (![-55, 11, 57].some((s) => Math.abs(a - s) < 5)) put(`spill${(k + 1) % 2}`, high.r0 - 0.02, a, 180, { y: high.y + 0.05 });
// At both ends of the middle terrace a garden with a fountain.
for (const s of [-1, 1]) { const [x, z] = P(94, s * 96); finds.push({ shape: "fountain", at: [x, z], turn: s * 60, y: mid.y }); lights.push([x, mid.y + 3, z, "#8fe9ff", 2.4]); for (let k = 0; k < 9; k += 1) { const b = (s * 96 + 180 + (k - 4) * 27) * D, o = 10.6, at = [x - Math.sin(b) * o, z + Math.cos(b) * o]; finds.push({ shape: "tub", at, turn: k * 40, y: mid.y }, { shape: ["tree1", "tree0", "tree3"][k % 3], at, turn: k * 71, y: mid.y + 0.7, size: 0.92 + 0.2 * hash(k, s + 2, SEED) }); for (let q = 0; q < 3; q += 1) finds.push({ shape: q ? "tidemound1" : "agave1", at: [at[0] + Math.cos(q * 2.1 + k) * 0.95, at[1] + Math.sin(q * 2.1 + k) * 0.95], turn: q * 90, y: mid.y + 0.7, size: 0.5 }); } }
// Houses on the green above, each with a short way to the terrace.
const HOUSES = [["cottage1", -52], ["cottage0", -36], ["cottage2", -19], ["cottage3", 1], ["cottage0", 18], ["cottage2", 35], ["cottage1", 52]].map(([shape, a], n) => [shape, 139 + 2.5 * (n % 2), a, high.y + 0.5 + 0.3 * (n % 2)]); for (const [, r, a, y] of HOUSES) land.push({ shape: "plate", at: P(r, a), r: 7.5, y, edge: 7 }); for (const [shape, r, a] of HOUSES) { put(shape, r, a, 180, { flat: 6.4 }); glow(r - 6.6, a, high.y + 3, "#ffb868", 2.6); }
const under = createWaysOver({ ...ground, finds: finds.filter((one) => one.flat) }); for (const [, r, a, y] of HOUSES) { const way = under.lay({ along: [P(r - 6.2, a), P(high.r1 - 0.3, a)], seed: SEED + finds.length, long: 0.8, rise: 0.24, half: 1.2, edge: 2.5, from: y + 0.05, to: high.y }); finds.push(...way.finds); treads.push(...way.treads); land.push(way.bed); }
for (let k = 0; k < 34; k += 1) { const a = -62 + k * 3.75; if (HOUSES.some(([, , b]) => Math.abs(a - b) < 3.6)) continue; put(k % 5 === 2 ? `veiltree${k % 2}` : `stairtree${k % 2}`, 130.5 + 2.5 * hash(k, 1, SEED), a, hash(k, 2, SEED) * 360, { size: k % 5 === 2 ? 0.6 + 0.3 * hash(k, 3, SEED) : 0.85 + 0.45 * hash(k, 3, SEED) }); }

// The landing, on the western horn; ships that lie and pass.
export const LANDING = P(68, -115); put("pad", 68, -115, 0, { y: low.y + 0.02, size: 2.4 }); for (const s of [-1, 1]) { put("lily", 68 + s * 6.6, -119, 90, { y: low.y, size: 0.8 }); glow(68 + s * 6.6, -119, low.y + 3.6, "#ffd9a4", 2.4); }
for (const [shape, x, z, turn] of [["yacht", -47, 22, 40], ["yacht", -52.5, 9.5, 14], ["sailer0", -96, 66, 60], ["sailer1", 34, 124, -46], ["yacht", 20, 66, 200]]) finds.push({ shape, at: [x, z], turn, y: 0 }); for (let k = 0; k < 8; k += 1) { const s = k % 2 ? 1 : -1, z = 62 + (k >> 1) * 34, x = s * (24 + (k >> 1) * 3); finds.push({ shape: "buoy", at: [x, z], turn: k * 57, y: 0.05 }); lights.push([x, 1.4, z, "#ffd9a0", 1.2]); }
// Barges wind up to the ring round the light and down again; pearls climb in it; some ships call at the western quay.
const helix = (r, from, to, y0, y1, turns, grow = 0) => Array.from({ length: 25 }, (_, k) => { const t = k / 24, a = from + (to - from) * t * turns, q = r + grow * t; return [Math.sin(a * D) * q, y0 + (y1 - y0) * t ** 1.15, -Math.cos(a * D) * q]; });
const lanes = [
  { ship: true, shape: "carrier", every: 420, speed: 13, size: [0.62, 0.72], heavy: 0.9, trail: [90, 1.6, 0.35], ends: 120, along: helix(150, 200, 560, 62, 760, 2.1, 90) }, { ship: true, shape: "ferry", every: 260, speed: 19, size: [0.8, 0.95], heavy: 0.6, trail: [70, 1.2, 0.4], ends: 90, along: helix(105, 60, 420, 700, 74, 1.9, 0) }, { ship: true, shape: "pearl", every: 74, speed: 21, size: [0.9, 1.1], heavy: 0.3, loose: 5, trail: [34, 0.5, 0.5], ends: 60, along: helix(62, 150, 510, 60, 620, 2.6, 10) },
  { shape: "climber", every: 46, speed: 11, ends: 90, along: [[1.1, 6, 0], [1.1, 200, 0], [1.1, 420, 0], [1.1, 700, 0]] }, { shape: "climber", every: 58, speed: 9, ends: 90, along: [[-1.1, 700, 0], [-1.1, 420, 0], [-1.1, 200, 0], [-1.1, 6, 0]] },
];

export default {
  ...home, laid: PIECES, name: "Oravel", ...ground, kit: "cargo", towns: null, finds: grown([...finds, ...guardsOf("oravel")]), treads,
  wildlife: ORAVEL,
  lanes,
  sheets: [{ at: 0 }],
  ...hoursOf({ way: 254, moon: [34, 206] }), lights: { all: lights, over: [-150, -160, 150, 110] },
  start: { x: LANDING[0], z: LANDING[1], turn: 1.12 },
  sea: { at: 0, colour: "#1a8c98", drink: [0.19, 0.038, 0.026], foam: "#ffffff", ledge: 1 },
  sky: { ...home.sky, docks: { at: placeOf("oravel").at }, light: { colour: "#ffe8c6", strong: 5.0, from: [40, 206] }, suns: [{ from: [41, 208], colour: "#8fc4ff", wide: 0.034 }, { from: [36, 199], colour: "#a6ffc4", wide: 0.026 }] },
  ground: [
    { colours: ["#ecdcb6", "#f9f0d8"], wide: 40 },
    { skin: "gravel", colours: ["#5b8a72", "#8fae86"], below: [-0.8, -2.0], patch: [22, 0.46, 0.60], much: 0.7 },
    { skin: "gravel", colours: ["#2f6f62", "#4a7f5c"], below: [-1.8, -3.0], patch: [26, 0.50, 0.60], much: 0.75 },
    { skin: "grass", colours: ["#84906a", "#bcb488"], above: [1.75, 2.4], wide: 22 },
    { skin: "grass", colours: ["#2f6a60", "#74a088"], above: [1.9, 3.8], patch: [40, 0.32, 0.50], much: 0.88 },
    { colours: ["#c8b795", "#f2e8cf"], steep: [0.24, 0.40], bands: 2.4 },
  ],
  grows: [
    { net: "tall", shape: "stairtree", kinds: 2, every: 10, above: [1.7, 14], level: 0.7, patch: [40, 0.34, 0.54], size: [0.75, 1.25], clear: 3.2 },
    { net: "tall", shape: "dishtree", kinds: 2, every: 12, above: [6, 60], level: 0.9, patch: [48, 0.36, 0.54], size: [0.6, 1.2], clear: 5 },
    { net: "tall", shape: "rock", kinds: 2, every: 26, above: [-3, 1.2], size: [0.5, 1.7], sink: 0.35, tints: ["#d8cfb8", "#c4bca4"], chance: 0.30, clear: 3 },
    { net: "mid", shape: "tidemound", kinds: 3, every: 4.2, above: [1.75, 60], level: 1.0, patch: [26, 0.34, 0.54], size: [0.5, 1.3], clear: 1.4 },
    { net: "mid", shape: "tideplume", kinds: 2, every: 3.8, above: [1.75, 60], level: 0.9, patch: [22, 0.40, 0.56], size: [0.6, 1.2], clear: 0.7 },
    { net: "mid", shape: "coral", every: 4, above: [-4.6, -1.2], patch: [22, 0.50, 0.62], size: [0.4, 1.2] },
    { net: "mid", shape: "weed", every: 3.4, above: [-7, -1.5], patch: [26, 0.50, 0.60], size: [0.4, 0.9] },
    { net: "low", shape: "tidepads", every: 0.8, above: [1.75, 60], level: 0.9, size: [0.6, 1.1], clear: 0.25 },
    { net: "low", shape: "tidefrill", every: 1.9, above: [1.8, 60], level: 0.7, patch: [16, 0.44, 0.58], size: [0.8, 1.4], clear: 0.4 },
  ],
};
// (Walked by scripts/space-age/made-worlds/walks.mjs: over the bridge round the lift; along the quay under the cranes, up through the great hall's front into the lane and to the houses; and out on a walk above.)
const quay = (from, to) => { const out = [P(68, -114)], many = Math.ceil(Math.abs(to - from) / 9); for (let k = 0; k <= many; k += 1) out.push(P(66, from + ((to - from) * k) / many)); return out; };
export const WALKS = [
  [...quay(-104, -76), P(58, -76), P(36, -76), P(14, -76), P(10, -30), P(10, 40)],
  [...quay(-104, -11), P(80, -11), P(78.6, -8), P(78.6, 0), P(78.6, 8), P(84, 11), P(103, 11.6), P(107.5, 4), P(108, -5), P(108, -11), P(104, -12)],
  [...quay(-104, 79), P(77.4, 79), P(77.3, 73), P(77.3, 62), P(81, 55.2), P(103, 57), P(114, 57), P(119, 52), P(119, 33), P(110, 33), P(96, 33), P(80, 33)],
  [...quay(-104, 34), P(77.4, 34), P(77.3, 40), P(77.3, 50), P(81, 55.2), P(103, 57), P(114, 57), P(119, 52), P(119, 40), P(119, 27), P(119, 14), P(119, 1), P(131, 1)],
];
