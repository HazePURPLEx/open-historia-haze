/*! Open Historia — made worlds: Vaelor's Heart, the black volcano of the Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A mountain of fire, alone in the southern sea. One comes ashore in the one bay, on black sand, and looks up at it: rivers of fire run from its broken mouth into the water, and only the side the wind spares is green.
// Planet, place 52 W, 37 S: planet/liss.js. Its shape is landPeaks.js `fire`, its fire ownFire.js. North is -z; he comes ashore at 0, 0 and the mouth lies 600 m north of him.
import { duskOf } from "../dusk.js";
import { createLand } from "../land.js";
import { firesEnd, onFire } from "../landPeaks.js";

const PEAK = [0, -590], WIND = 64;
const FIRE = { shape: "fire", at: PEAK, wide: 610, high: 350, mouth: 78, sunk: 44, rough: 0.30, furrows: 0, deep: 46, shelf: [80, 3.0], bays: [[1.56, 0.20, 0.13], [0.2, 0.16, 0.10], [3.6, 0.2, 0.12]], cliffs: [[0.86, 0.30, 26], [2.62, 0.42, 34], [-1.2, 0.6, 30]], small: [[1.02, 372, 74, 46], [2.75, 420, 58, 34], [-0.95, 330, 80, 50]],
  runs: [{ way: 1.95, half: [5.5, 9.5], over_: [[372, 15]] }, { of: 0, from: 235, way: 0.80, half: [3.6, 7.5], over: 210 }, { way: -0.35, from: 150, half: [5, 9] }, { of: 2, from: 300, way: 0.66, half: [3.4, 7], over: 200 }] };
// (Feet have trodden it: from the beach to the shelf, and on to the edge of the mouth. Found by scripts/space-age/made-worlds/trail.mjs.)
const WAY = { shape: "trail", half: 1.2, edge: 3.5, along: [[0,-65,1.7], [-10,-70,3.6], [-19.9,-74.9,6.4], [-38.2,-82.2,10.3], [-53.3,-84,14.9], [-66.2,-90,20.6], [-78.3,-96.6,27.3], [-88.2,-101.6,33.6], [-87.1,-113.3,39], [-85,-125,43.9], [-83.3,-136.7,48.9], [-80.5,-149.5,54], [-80,-165,59.5], [-79.4,-180.6,65.3], [-75,-195,71.4], [-70.2,-209.9,77.3], [-68,-222.8,82.4], [-68.7,-238.8,85.6], [-69.9,-249.9,87.5], [-71.1,-267.3,89.3], [-68.8,-282.8,91.1], [-65,-290,92.9], [-70.9,-275,92.1], [-70.3,-260.6,92.7], [-61.1,-252,94], [-50.1,-263.4,95.9], [-40.5,-276.5,99.5], [-32.7,-284.4,104.5], [-29.5,-295.6,110.4], [-30.1,-309.4,116.8], [-29.1,-320.9,123.6], [-26.6,-331.7,130.1], [-40.7,-332.8,135], [-48.9,-340.2,138.4], [-52.4,-351.7,141.5], [-61.6,-363.9,145.6], [-69.8,-373.3,151.2], [-62.2,-380,157.8], [-63.2,-389.4,164.7], [-47.3,-388.4,171.6], [-35.3,-382.6,178.4], [-28.6,-390.3,185], [-17.9,-396.6,191.7], [-20.2,-405.1,198.8], [-25.2,-415.4,206], [-17.9,-424.1,213.5], [-8.4,-431.7,220.9], [-12.4,-444.3,227.1], [-18.4,-454.9,232.1], [-23.3,-465.5,236.7], [-19.9,-476.4,242], [-7.2,-480,247.3], [8.1,-478.5,252.1], [19.5,-480.7,257.2], [17,-501,265.5], [21,-509,272.5], [23,-515,278.3]] };
const world = {
  name: "Vaelor's Heart", seed: 733, base: -30, kit: "lissWild", skins: ["sand", "grass", "rock", "gravel"],
  sea: { at: 0, colour: "#17626e", drink: [0.20, 0.060, 0.050], foam: "#ffffff" },
  own: { look: "flowing", of: 1, drift: "#3a3432", blows: [WIND, 0.12] },
  sky: { top: "#2a68ad", rim: "#c2d5da", warm: "#ffd9a4", far: 6400, deep: 620, light: { colour: "#ffe2c0", strong: 5.0, from: [24, 262] }, suns: [{ from: [24, 262], colour: "#8fc4ff", wide: 0.030 }, { from: [20, 270], colour: "#a6ffc4", wide: 0.024 }], shade: ["#b2c9de", "#8a7a6a", 1.12], clouds: { many: 16 }, film: { bright: 0.86 } },
  dusk: { ...duskOf({ way: 246, far: 6200, deep: 460, sea: { colour: "#0b5a68" }, film: { bright: 1.24, shine: 0.22 } }), shade: ["#8f9cc0", "#7a6250", 1.15] },
  land: [
    { shape: "rolling", high: 5, wide: 260 },
    FIRE,
    { shape: "rolling", high: 0.35, wide: 7, turns: 3 },
  ],
  ground: [
    { skin: "sand", colours: ["#4c4643", "#716862"], wide: 30 },
    { skin: "gravel", colours: ["#463c38", "#6a5c54"], above: [3, 7], wide: 44 },
    { skin: "gravel", colours: ["#372f2c", "#50443f"], above: [4, 9], patch: [130, 0.46, 0.58], much: 0.9 },
    { skin: "gravel", colours: ["#57352a", "#7d4b36"], above: [90, 190], patch: [90, 0.50, 0.62], much: 0.75 },
    { skin: "gravel", colours: ["#6b3626", "#94553a"], where: [1, "cinder"], much: 0.8 },
    { skin: "grass", colours: ["#3e5428", "#75823f"], above: [2.6, 5], below: [92, 40], flat: [0.20, 0.08], patch: [120, 0.40, 0.52], much: 0.95 },
    { skin: "rock", colours: ["#3a322f", "#7a6a5e"], steep: [0.18, 0.34], wide: 18 },
    { skin: "gravel", colours: ["#1d1817", "#2d2523"], where: [1, "bank"] },
    { skin: "gravel", colours: ["#8d7a3c", "#c2ad57"], where: [1, "glow"], above: [180, 230], patch: [26, 0.52, 0.64], much: 0.5 },
  ],
  dyes: { leaf: ["#2f4a26", "#849850"], grass: ["#4c5c2c", "#98a058"], bark: ["#4a3c32", "#7d6a56"], fan: ["#8f3a30", "#c86a48", "#e8b088"], accent: ["#d98a42"], flower: ["#d9543f", "#efc9a0", "#e0a13f"], weed: ["#27594a", "#5f9a6a"], reef: ["#5a4a48", "#8f7a70"], crystal: ["#7a1f10", "#ffb070"] },
  grows: [
    { net: "tall", shape: "palm", kinds: 2, every: 9, above: [2.4, 34], level: 0.5, patch: [90, 0.44, 0.60], size: [0.8, 1.35], clear: 2 },
    { net: "tall", shape: "crown", kinds: 2, every: 9.5, above: [6, 70], level: 0.8, patch: [110, 0.44, 0.60], size: [0.6, 1.2], clear: 3 },
    { net: "tall", shape: "snag", kinds: 2, every: 17, above: [30, 130], level: 0.75, patch: [100, 0.46, 0.60], size: [0.7, 1.25], chance: 0.7 },
    { net: "tall", shape: "crag", kinds: 3, every: 21, above: [-8, 330], level: 0.95, patch: [130, 0.44, 0.60], size: [0.7, 4.2], sink: 0.32, tints: ["#3a3230", "#4c423d", "#2c2624"], chance: 0.62 },
    { net: "mid", shape: "bush", every: 5, above: [2.6, 80], level: 0.7, patch: [60, 0.44, 0.60], size: [0.6, 1.4] },
    { net: "mid", shape: "fern", every: 3.6, above: [2.4, 80], level: 0.8, patch: [44, 0.44, 0.58], size: [0.7, 1.5] },
    { net: "mid", shape: "block", kinds: 3, every: 6, above: [-3, 330], level: 1.1, patch: [40, 0.42, 0.58], size: [0.15, 0.9], sink: 0.3, tints: ["#3a3230", "#514640", "#2a2422"], chance: 0.6 },
    { net: "low", shape: "grass", every: 0.8, above: [3.2, 70], level: 0.6, patch: [60, 0.44, 0.54], size: [0.8, 1.5] },
    { net: "low", shape: "flower", every: 3, above: [3.2, 60], level: 0.6, patch: [18, 0.54, 0.66], size: [0.8, 1.4] },
    { net: "low", shape: "pebble", kinds: 2, every: 1.3, above: [-0.5, 330], patch: [14, 0.40, 0.58], size: [0.04, 0.2], sink: 0.2, tints: ["#3a3230", "#5a4e48", "#241f1e"], chance: 0.62 },
  ],
  weather: { kind: "embers", many: 260, colour: "#ff7a2a", wind: [WIND, 1.4] },
};
// What is set at certain places: steam where the fire comes to the sea, crystals that grew in the heat on the shelf below the bridge, chimneys beside them.
const SEED = world.seed + 101 * 2, bare = createLand(world), set = (shape, r, n, aside, size, more = {}) => { const [x, z] = onFire(FIRE, n, r, SEED), [p, q] = onFire(FIRE, n, r + 4, SEED), l = Math.hypot(p - x, q - z); return { shape, at: [x - ((q - z) / l) * aside, z + ((p - x) / l) * aside], size, turn: r * 7, ...more }; };
// (A shelf beside the river of fire, below its bridge, where one can stand among them.)
const SHELF = set("", 306, 0, -34, 1).at, shelf = { shape: "plate", at: SHELF, r: 17, y: bare.height(...SHELF) + 1, edge: 15 }, land = createLand({ ...world, land: [...world.land, shelf, WAY] });
const spat = [set("spatter0", 330, 0, 20, 7.5, { tint: "#5a4c45" }), set("spatter1", 420, 0, -20, 4.6, { tint: "#5a4c45" }), set("spatter1", 268, 0, 21, 6, { tint: "#5a4c45" })], heat = [];
for (let k = 0; k < 15; k += 1) { const a = k * 2.4, d = 7 + 11 * Math.sqrt(((k * 7) % 15) / 15); heat.push({ shape: `heatglass${k % 2}`, at: [SHELF[0] + Math.cos(a) * d, SHELF[1] + Math.sin(a) * d], size: 1 + 2.4 * ((k * 11) % 15) / 15, turn: k * 77, sink: 0.05 }); }
for (let k = 0; k < 14; k += 1) heat.push(set(`heatglass${k % 2}`, 292 + ((k * 37) % 170), k % 5 === 4 ? 1 : 0, (k % 2 ? 1 : -1) * (14 + ((k * 7) % 13)), 0.8 + ((k * 13) % 10) * 0.16));
// (Columns of black rock stand at both ends of the bay.)
const COAST = [[-46, -36, 11, 1.25], [-58, -30, 15, 1.5], [-40, -22, 7, 0.9], [-70, -20, 9, 1.1], [52, -40, 13, 1.2], [66, -34, 17, 1.55], [47, -26, 7, 0.8], [80, -24, 10, 1.3], [-30, 26, 5, 2.4], [22, 44, 6, 2.0], [61, 10, 8, 1.8]].map(([x, z, size, tall], n) => ({ shape: `columns${n % 2}`, at: [x, z], size, tall, turn: n * 50, sink: 1.5, tint: ["#5a504b", "#4a413d", "#655a54"][n % 3] }));
export default {
  ...world, land: [...world.land, shelf, WAY], ground: [...world.ground, { skin: "gravel", colours: ["#453b37", "#6a5b52"], where: [3, "plate"] }, { skin: "sand", colours: ["#6a5f58", "#8a7c72"], where: [4, "trail"], much: 0.85 }], finds: [...spat, ...heat, ...COAST],
  plumes: [{ at: PEAK, y: 238, high: 230, wide: 58, lean: 0.35, up: 0.026, colour: "#5a504c", glow: 1.5 }, { at: PEAK, y: 330, high: 640, wide: 200, lean: 0.75, up: 0.010, colour: "#4a4240", glow: 0.7 }, ...firesEnd(FIRE, SEED, land.height).map((at, n) => ({ at, y: 0, high: 90 - 14 * (n % 2), wide: 26, lean: 0.8, up: 0.045, colour: "#c9c4c4", glow: 0.35 })), ...spat.map(({ at, size }) => ({ at, y: land.height(...at) + size * 0.8, high: 16, wide: 2.6, lean: 0.6, up: 0.09, colour: "#6a5a50", glow: 1.1 }))],
};
