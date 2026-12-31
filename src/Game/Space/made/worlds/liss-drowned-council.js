/*! Open Historia — made worlds: the Drowned Council, an old city of the Liss in the sea © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Far from everything, on the other side of the world from the capital: rings of broken arcades round a court with eight seats, in clear shallow water. One comes to the small sand island in the south and walks
// in over a causeway between columns. Metres, x east and z south, the court at 0,0, the sea at 0. The rings here are those one sees from space (planet/space.js).
import { grown, PIECES } from "../lissGrown.js";
import { placeOf } from "../planet/liss.js";
import { ROUNDS } from "../kitRuins.js";
import { hash, soft } from "../noise.js";
import { stillStands } from "../landIsles.js";
import { COUNCIL } from "../wildlife/liss.js";
import home from "./liss.js";
import { hoursOf } from "../lissHours.js";

const TURN = Math.PI * 2, DEG = 180 / Math.PI, SEED = 713, on = (r, a) => [Math.sin(a) * r, -Math.cos(a) * r], finds = [], treads = [], put = (shape, at, turn = 0, more = {}) => finds.push({ shape, at, turn: turn * DEG, y: 0, ...more });
// The two broken rings as land (landIsles.js `rings`: 0 is east there), and the causeways: [from, to] metres from the middle, which way (0 north, clockwise).
const RINGS = { shape: "rings", at: [0, 0], low: -0.47, edge: 1.1, rings: [[47.5, 2.6, -0.40, 0.74, 32], [81, 2.2, -0.40, 0.52, 44]] }, ringSeed = SEED + 101 * 6, LEVEL = { middle: 0.44, outer: 0.36, causeway: 0.40 };
const ROADS = [[25, 44, 0], [25, 44, TURN / 2], [50, 78, TURN / 2], [84, 152, TURN / 2], /* (Through an arch of each arcade: every bay has its own angle.) */ [50, 78, (13 / 42) * TURN], [50, 78, (32 / 42) * TURN], [84, 124, (37 / 48) * TURN]];
// The court in the middle: four floors, each a step higher than the one inside it.
const FLOORS = [["court", 0.10], ["step", 0.36], ["terrace", 0.62]]; put("mosaic", [0, 0], 0, { y: -0.17 }); treads.push({ at: [0, 0], r: 11.8, y: -0.17 });
const round = (name, y, stands = () => true) => { const { r0, r1, parts } = ROUNDS[name]; for (let k = 0; k < parts; k += 1) { const a = ((k + 0.5) / parts) * TURN; if (!stands(k, a)) continue; put(`${name}${Math.floor(hash(k, 3, SEED) * 2)}`, on((r0 + r1) / 2, a), a, { y }); if (stands !== all) treads.push({ at: [0, 0], ring: [r0, r1], part: [(k / parts) * TURN, ((k + 1) / parts) * TURN], y }); } }, all = () => true;
for (const [name, y] of FLOORS) { round(name, y, all); treads.push({ at: [0, 0], ring: [ROUNDS[name].r0, ROUNDS[name].r1], y }); }
// (`rings` counts from the east; a piece of paving lies where its ring still stands.)
for (const [n, name] of ["middle", "outer"].entries()) round(name, LEVEL[name], (k, a) => stillStands(RINGS, n, a - Math.PI / 2, ringSeed));
// (Where a floor breaks off, slabs one goes down over: the high end to the piece that stands.)
const breaks = (at, turn, y) => { put(`ramp${Math.floor(hash(finds.length, 3, SEED) * 2)}`, at, turn, { y }); treads.push({ at, half: [2.4, 1.32], turn, y: y - 0.68, to: y }); };
for (const [n, name] of ["middle", "outer"].entries()) { const { r0, r1, parts } = ROUNDS[name], stands = (k) => stillStands(RINGS, n, ((k + 0.5) / parts) * TURN - Math.PI / 2, ringSeed), rm = (r0 + r1) / 2; for (let k = 0; k < parts; k += 1) if (stands(k)) for (const s of [-1, 1]) if (!stands(k + s)) { const a = ((k + (s > 0 ? 1 : 0)) / parts) * TURN + (s * 1.3) / rm; breaks(on(rm, a), a - (s * Math.PI) / 2, LEVEL[name]); } }
const gapped = (road, k) => hash(k, road, SEED + 5) < (road > 2 ? 0.26 : 0.12);
for (const [n, [from, to, a]] of ROADS.entries()) { const many = Math.round((to - from) / 8), long = (to - from) / many, is = (k) => k >= 0 && k < many && !gapped(n, k); for (let k = 0; k < many; k += 1) { if (is(k)) for (const s of [-1, 1]) if (!is(k + s) && (k + s >= 0 || from > 30) && (k + s < many || to > 100)) breaks(on(from + (k + 0.5 + s * 0.5) * long + s * 1.3, a), a + (s > 0 ? Math.PI : 0), LEVEL.causeway); if (gapped(n, k)) { put(`rubble${k % 2}`, on(from + (k + 0.5) * long + 1, a + 3.4 / (from + (k + 0.5) * long)), k, { y: -0.5, size: 0.8 }); continue; } const at = on(from + (k + 0.5) * long, a); put(`causeway${k % 2}`, at, a + Math.PI / 2, { y: LEVEL.causeway, size: long / 8 }); treads.push({ at, half: [2.5, long / 2], turn: a, y: LEVEL.causeway }); } }
// Seats for eight, and the stones with their records behind them.
for (let k = 0; k < 8; k += 1) { const a = ((k + 0.5) / 8) * TURN; put(`seat${k}`, on(17.4, a), a + Math.PI, { y: 0.36 }); }
for (const [k, a] of [0.30, 1.02, 2.0, 2.62, 3.72, 4.30, 5.16, 5.95].entries()) put(`record${k % 3}`, on(22.8, a), a + Math.PI, { y: 0.62 });
// The arcades. Where a run of them ends the last one is broken; between the runs a pier or a heap of stones.
const arcade = (r, many, size, much, own, y = 0) => { const at = (k) => ((k + many) % many), stands = (k) => soft((at(k) / many) * 9 + 3, own, SEED + 8) + 0.5 * (hash(at(k), own, SEED + 9) - 0.5) * 0.5 < much; for (let k = 0; k < many; k += 1) { const a = (k / many) * TURN, where = on(r, a), h = hash(k, own, SEED + 10), fit = (TURN * r) / many / 8; void size;
  if (stands(k)) { const next = stands(k + 1), last = stands(k - 1); put(next && last ? `arcade${h < 0.42 ? 0 : h < 0.76 ? 1 : 2}` : last ? "arcade3" : next ? "arcade4" : "pier2", where, a, { size: fit, y }); if (!(next && last)) put(`rubble${k % 2}`, on(r + 1.5, a + (next ? -4 : 4) / r), h * 6, { y: r > 60 ? -2.2 : -0.7, size: 1.3 }); }
  else if (h < 0.34) put(`pier${h < 0.10 ? 0 : h < 0.22 ? 1 : 3}`, on(r, a - TURN / many / 2), a, { size: fit, y }); else if (h > 0.72) put(`fallen${k % 2}`, on(r + (h - 0.85) * 22, a), h * 9, { y: r > 60 ? -2.1 : -1.3, size: 1.1 }); } };
arcade(27.6, 22, 1, 0.66, 1); arcade(53.4, 42, 1, 0.50, 2); arcade(88.5, 48, 1.4, 0.44, 3);
// Columns along the way in, some whole; and single ones far out where the outermost ring was.
for (let k = 0; k < 9; k += 1) for (const s of [-1, 1]) { const z = 92 + k * 8.2, h = hash(k, s + 4, SEED); put(`pillar${h < 0.36 ? 0 : h < 0.56 ? 3 : h < 0.82 ? 1 : 2}`, [s * 5.4, z], h * 6); }
for (let k = 0; k < 15; k += 1) { const a = 0.35 + k * 0.392, h = hash(k, 7, SEED); if (Math.abs(a - Math.PI) < 0.3) continue; put(h < 0.3 ? "pillar1" : h < 0.52 ? "pillar0" : h < 0.7 ? "pier1" : h < 0.85 ? "pier3" : "fallen0", on(116 + 8 * h, a), h * 7, { y: h > 0.85 ? -2.2 : 0 }); }
for (let k = 0; k < 12; k += 1) { const a = 0.9 + k * 0.51, h = hash(k, 8, SEED); put(`fallen${k % 2}`, on(34 + 6 * h, a), h * 9, { y: -1.9 }); put(`rubble${k % 2}`, on(64 + 9 * h, a + 0.2), h * 9, { y: -2.1, size: 1.5 }); }

// Lights that grow in the water: along the road, between the rings, a few by the beach.
for (let k = 0; k < 78; k += 1) { const h = (q) => hash(k, q, SEED + 30), road = k < 26, a = h(1) * TURN, r = k % 2 ? 30 + 13 * h(2) : 54 + 22 * h(2), at = road ? [(k % 2 ? 1 : -1) * (3.4 + 2.2 * h(3) ** 2), 54 + (k / 26) * 98 + 3 * h(4)] : on(r, a); put(`sealamp${k % 2}`, at, h(5) * 6, { y: -0.22 - 0.35 * h(6), size: 0.8 + 0.5 * h(7) }); }
// What glows by night: the mosaic, the pearls of the seats, the lights in the water.
const lights = finds.filter(({ shape }) => /^sealamp/.test(shape)).map(({ at: [x, z] }) => [x, 0.6, z, "#35d8c8", 0.55]); for (let k = 0; k < 8; k += 1) { const a = ((k + 0.5) / 8) * TURN; const glow = (r, y, hex, strong) => { const [x, z] = on(r, a); lights.push([x, y, z, hex, strong]); }; glow(6.2, 1.6, "#39dccb", 1.5); if (k !== 6) glow(15.4, 2.4, "#7fe8d8", 1.3); }

// Where one comes down, and is taken up again: a white floor of today on the sand, with two lamps.
export const LANDING = [1, 186]; put("pad", LANDING, 0, { y: undefined, size: 2.6 }); for (const s of [-1, 1]) put("lamppost", [LANDING[0] + s * 3.6, LANDING[1] - 1], s < 0 ? 0 : Math.PI, { y: undefined });

export default {
  ...home, laid: PIECES, name: "The Sunken Crown", wildlife: COUNCIL, seed: SEED, base: -7, kit: "ruins", towns: null, finds: grown(finds), treads,
  ...hoursOf({ way: 330 }), lights: { all: lights, over: [-84, -84, 84, 160] },
  start: { x: 1, z: 182.4, turn: 0 },
  sea: { at: 0, colour: "#1f9aa0", drink: [0.20, 0.034, 0.026], foam: "#ffffff", ledge: 1 },
  sky: { ...home.sky, docks: { at: placeOf("drowned-council").at }, light: { colour: "#ffe2b8", strong: 5.0, from: [31, 236] }, suns: [{ from: [32, 238], colour: "#8fc4ff", wide: 0.034 }, { from: [28, 230], colour: "#a6ffc4", wide: 0.026 }] },
  land: [
    { shape: "rolling", high: 2.2, wide: 150 },
    { shape: "islands", every: 1150, wide: [90, 260], high: [20, 90], chance: 0.55 },
    { shape: "plate", at: [0, 20], r: 165, y: -2.5, edge: 210 },
    { shape: "rolling", high: 0.55, wide: 21, turns: 3 },
    { shape: "isle", at: [2, 194], wide: 36, long: 1.35, rough: 0.5, high: 2.6, beach: 12, shelf: [34, 2.2], bays: [[1.4, 0.5, 0.25]] },
    RINGS,
    { shape: "isle", at: [-196, 6], wide: 74, long: 1.5, turn: 1.25, rough: 0.8, high: 46, hill: 52, beach: 12, shelf: [46, 2.4], table: 0.35 },
    { shape: "isle", at: [212, -128], wide: 40, long: 1.3, turn: 0.5, rough: 0.9, high: 30, hill: 30, beach: 7, shelf: [40, 2.4], table: 0.5 },
    { shape: "plate", at: [0, 0], r: 26.2, y: -0.62, edge: 2.4 },
    ...ROADS.map(([from, to, a], n) => ({ shape: "bank", along: [on(from, a), on(to, a)], half: 2.2, y: -0.45, own: n })),
  ],
  ground: [
    { colours: ["#e6d5ad", "#f6ecd2"], wide: 40 },
    { skin: "rock", colours: ["#5f6a50", "#8b8a6c"], below: [-0.05, -0.3], patch: [6, 0.22, 0.40], much: 0.85 },
    { skin: "gravel", colours: ["#5b6f58", "#7f8f6c"], below: [-0.4, -1.3], patch: [17, 0.44, 0.58], much: 0.75 },
    { skin: "gravel", colours: ["#2f6f62", "#4a7f5c"], below: [-1.6, -2.4], patch: [26, 0.50, 0.60], much: 0.8 },
    { skin: "grass", colours: ["#525f50", "#98987a"], above: [1.3, 2.4], wide: 22 },
    { skin: "grass", colours: ["#3a5450", "#6c8070"], above: [1.8, 5], patch: [60, 0.42, 0.56], much: 0.8 },
    { colours: ["#a8977a", "#efe2c4"], steep: [0.24, 0.40], bands: 2.6 },
    { skin: "rock", colours: ["#5c7a5a", "#7d9a68"], below: [2.2, 0.4], steep: [0.3, 0.4] },
  ],
  grows: [
    { net: "tall", shape: "deepveil", kinds: 2, every: 13, above: [1.2, 30], level: 0.7, patch: [50, 0.30, 0.5], size: [0.8, 1.25], clear: 4.6 },
    { net: "tall", shape: "deepdish", kinds: 2, every: 11, above: [5, 160], level: 1.2, patch: [70, 0.3, 0.5], size: [0.7, 1.3], clear: 5 },
    { net: "tall", shape: "rock", kinds: 2, every: 24, above: [-3, 40], size: [0.6, 2.6], sink: 0.35, tints: ["#cfc6ad", "#b9b299"], chance: 0.4, clear: 3 },
    { net: "mid", shape: "deepmound", kinds: 3, every: 8.5, above: [1.5, 90], level: 1.0, patch: [30, 0.36, 0.56], size: [0.45, 1.05], clear: 1.2 },
    { net: "mid", shape: "deepplume", kinds: 2, every: 6, above: [1.5, 60], level: 0.9, patch: [22, 0.40, 0.58], size: [0.7, 1.4], clear: 0.7 },
    { net: "mid", shape: "coral", every: 4, above: [-7, -1.0], patch: [22, 0.46, 0.6], size: [0.4, 1.3] },
    { net: "mid", shape: "brain", every: 5, above: [-7, -0.9], patch: [22, 0.44, 0.6], size: [0.4, 1.2] },
    { net: "mid", shape: "weed", every: 3.2, above: [-7, -1.4], patch: [26, 0.48, 0.58], size: [0.4, 0.9] },
    { net: "low", shape: "deeppads", every: 1.15, above: [2.8, 90], level: 0.9, patch: [9, 0.50, 0.62], size: [0.6, 1.1], clear: 0.25 },
    { net: "low", shape: "shells", kinds: 2, every: 2.0, above: [0.2, 2.8], level: 0.5, patch: [8, 0.44, 0.58], size: [1.0, 1.7], chance: 0.8, clear: 0.2 },
    { net: "low", shape: "pebble", kinds: 2, every: 1.6, above: [0.1, 4], patch: [11, 0.46, 0.60], size: [0.04, 0.15], sink: 0.2, tints: ["#d8cfb8", "#b9b19c", "#ece4d2"], chance: 0.6, clear: 0.2 },
    { net: "low", shape: "deepfrill", every: 2.6, above: [1.4, 60], level: 0.7, patch: [16, 0.5, 0.62], size: [0.8, 1.4], clear: 0.4 },
  ],
};
