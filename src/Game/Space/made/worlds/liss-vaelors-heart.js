/*! Open Historia — made worlds: Vaelor's Heart, the black volcano of the Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A mountain of fire, alone in the southern sea. One comes ashore in the one bay, on black sand, and looks up at it: rivers of fire run from its broken mouth into the water, and only the side the wind spares is green.
// Planet, place 52 W, 37 S: planet/liss.js. Its shape is landPeaks.js `fire`, its fire ownFire.js. North is -z; he comes ashore at 0, 0 and the mouth lies 600 m north of him.
import { grown, PIECES } from "../lissGrown.js";
import { placeOf } from "../planet/liss.js";
import { duskOf } from "../dusk.js";
import { hoursOf } from "../lissHours.js";
import { createLand } from "../land.js";
import { fireAt, firesEnd, onFire, trailAt } from "../landPeaks.js";
import { VAELOR } from "../wildlife/islands.js";

const PEAK = [0, -590], WIND = 64;
const FIRE = { shape: "fire", at: PEAK, wide: 610, high: 350, mouth: 78, sunk: 44, rough: 0.30, furrows: 0, deep: 46, shelf: [80, 3.0], bays: [[1.56, 0.20, 0.13], [0.2, 0.16, 0.10], [3.6, 0.2, 0.12]], cliffs: [[0.86, 0.30, 26], [2.62, 0.42, 34], [-1.2, 0.6, 30]], small: [[1.02, 372, 74, 46], [2.75, 420, 58, 34], [-0.95, 330, 80, 50]],
  runs: [{ way: 1.95, half: [5.5, 9.5], over_: [[372, 15]] }, { of: 0, from: 235, way: 0.80, half: [3.6, 7.5], over: 210 }, { way: -0.35, from: 150, half: [5, 9] }, { of: 2, from: 300, way: 0.66, half: [3.4, 7], over: 200 }] };
// (Feet have trodden it: from the beach to the shelf, and on to the edge of the mouth. Found by scripts/space-age/made-worlds/trail.mjs.)
const WAY = { shape: "trail", half: 1.7, edge: 5.5, along: [[0,-65,1.7], [-10,-70,4.6], [-19.9,-74.9,7.8], [-38.2,-82.2,13.7], [-53.3,-84,18.7], [-66.2,-90,23.8], [-78.3,-96.6,29.1], [-88.2,-101.6,33.5], [-87.1,-113.3,38.4], [-85,-125,43.2], [-83.3,-136.7,48.0], [-80.5,-149.5,53.1], [-80,-165,59.1], [-79.4,-180.6,64.8], [-75,-195,70.2], [-70.2,-209.9,75.4], [-68,-222.8,79.6], [-68.7,-238.8,84.6], [-69.9,-249.9,88.1], [-61.1,-254,91.3], [-50.1,-263.4,96.4], [-40.5,-276.5,102.4], [-32.7,-284.4,106.8], [-29.5,-295.6,111.7], [-30.1,-309.4,117.7], [-29.1,-320.9,122.6], [-26.6,-331.7,127.2], [-40.7,-332.8,133.0], [-48.9,-340.2,137.6], [-52.4,-351.7,142.5], [-61.6,-363.9,149.1], [-69.8,-373.3,154.7], [-62.2,-380,159.5], [-63.2,-389.4,164.3], [-47.3,-388.4,172.8], [-35.3,-382.6,180.2], [-28.6,-390.3,186.1], [-17.9,-396.6,193.3], [-20.2,-405.1,198.5], [-25.2,-415.4,205.1], [-17.9,-424.1,211.5], [-8.4,-431.7,218.0], [-12.4,-444.3,224.7], [-18.4,-454.9,230.6], [-23.3,-465.5,235.9], [-19.9,-476.4,241.0], [-7.2,-480,246.9], [8.1,-478.5,253.7], [19.5,-480.7,259.0], [17.5,-495,263.4], [14.5,-505,265.6], [12.5,-515,266.4], [12.5,-523,264.6], [14,-530,260.8], [16,-536,258.6]] };
const SIDE = { shape: "trail", half: 1.5, edge: 5, along: [[-69.9, -249.9, 87.5], [-71, -262, 89.4], [-72, -274, 91.4], [-75, -286, 92.8]] };
// (Nobody lives here: by night there is the moon, and the few lanterns that were left.)
const NIGHT = hoursOf({ way: 246, moon: [34, 232] }).night;
const world = {
  name: "Emberheart", seed: 733, base: -30, even: true, kit: "lissWild", skins: ["sand", "grass", "rock", "gravel"],
  sea: { at: 0, colour: "#17626e", drink: [0.20, 0.060, 0.050], foam: "#dfe6e4", froth: 0.4 },
  own: { look: "flowing", of: 1, drift: "#77706b", blows: [WIND, 0.10] },
  sky: { docks: { at: placeOf("vaelors-heart").at }, top: "#2a68ad", rim: "#c2d5da", warm: "#ffd9a4", far: 6400, deep: 620, light: { colour: "#ffe2c0", strong: 5.0, from: [24, 262] }, suns: [{ from: [24, 262], colour: "#8fc4ff", wide: 0.030 }, { from: [20, 270], colour: "#a6ffc4", wide: 0.024 }], shade: ["#bcd2e2", "#a08f78", 1.75], clouds: { many: 16 }, film: { bright: 0.86 } },
  dusk: { ...duskOf({ way: 246, far: 6200, deep: 460, sea: { colour: "#0b5a68" }, film: { bright: 1.34, shine: 0.22 } }), shade: ["#8f9cc0", "#7a6250", 1.15] },
  night: { ...NIGHT, light: { ...NIGHT.light, strong: 3.4 }, shade: ["#45608a", "#2c2622", 1.0], sea: { ...NIGHT.sea, colour: "#062833" } },
  land: [
    { shape: "rolling", high: 5, wide: 260 },
    FIRE,
    { shape: "rolling", high: 0.35, wide: 7, turns: 3 },
  ],
  ground: [
    { skin: "sand", colours: ["#2b2725", "#47403c"], wide: 30 },
    { skin: "gravel", colours: ["#332c29", "#584d47"], above: [2.4, 5.5], wide: 44 },
    { skin: "gravel", colours: ["#241f1d", "#3b3430"], above: [4, 9], patch: [130, 0.46, 0.58], much: 0.9 },
    { skin: "gravel", colours: ["#57352a", "#7d4b36"], above: [90, 190], patch: [90, 0.50, 0.62], much: 0.75 },
    { skin: "gravel", colours: ["#6b3626", "#94553a"], where: [1, "cinder"], much: 0.8 },
    { skin: "grass", colours: ["#1f3630", "#4c5c3e"], above: [2.6, 5], below: [92, 40], flat: [0.20, 0.08], patch: [120, 0.40, 0.52], much: 0.92 },
    { skin: "gravel", colours: ["#2a2320", "#4a3d33"], above: [2.6, 5], below: [80, 40], patch: [15, 0.52, 0.60], much: 0.8 },
    { skin: "rock", colours: ["#3a322f", "#7a6a5e"], steep: [0.18, 0.34], wide: 18 },
    { skin: "gravel", colours: ["#1d1817", "#2d2523"], where: [1, "bank"] },
    { skin: "gravel", colours: ["#8d7a3c", "#c2ad57"], where: [1, "glow"], above: [180, 230], patch: [26, 0.52, 0.64], much: 0.5 },
  ],
  dyes: { leaf: ["#223c1e", "#5f7d38"], grass: ["#4c5c2c", "#98a058"], bark: ["#4a3c32", "#7d6a56"], fan: ["#8f3a30", "#c86a48", "#e8b088"], accent: ["#d98a42"], flower: ["#d9543f", "#efc9a0", "#e0a13f"], weed: ["#27594a", "#5f9a6a"], reef: ["#5a4a48", "#8f7a70"], crystal: ["#7a1f10", "#ffb070"] },
  grows: [
    { net: "tall", shape: "emberfan", kinds: 2, every: 8, above: [2.4, 30], level: 0.55, patch: [90, 0.40, 0.56], size: [0.8, 1.2], clear: 2 },
    { net: "tall", shape: "emberloft", kinds: 3, every: 12, above: [6, 84], level: 0.85, patch: [110, 0.42, 0.56], size: [0.6, 1.1], clear: 3 },
    { net: "tall", shape: "emberhorn", kinds: 2, every: 17, above: [30, 130], level: 0.75, patch: [100, 0.46, 0.60], size: [0.7, 1.25], chance: 0.7 },
    { net: "tall", shape: "crag", kinds: 3, every: 21, above: [-8, 220], level: 0.95, patch: [130, 0.44, 0.60], size: [0.7, 4.2], sink: 0.32, tints: ["#3a3230", "#4c423d", "#2c2624"], chance: 0.62 },
    { net: "tall", shape: "group", kinds: 3, every: 11, above: [-3, 250], level: 0.95, patch: [48, 0.44, 0.58], size: [0.7, 3.4], sink: 0.08, tints: ["#3d3532", "#564b45", "#2a2422", "#4a3a33"], chance: 0.8 },
    { net: "mid", shape: "embermound", kinds: 3, every: 4.2, above: [2.5, 90], level: 0.8, patch: [70, 0.42, 0.52], size: [0.65, 1.3], sink: 0.12 },
    { net: "mid", shape: "embervase", kinds: 3, every: 3.8, above: [2.3, 84], level: 0.8, patch: [38, 0.44, 0.56], size: [0.6, 1.3] },
    { net: "mid", shape: "emberplume0", every: 7, above: [3, 70], level: 0.7, patch: [44, 0.46, 0.58], size: [0.7, 1.3] },
    { net: "mid", shape: "emberplume", kinds: 2, every: 3.6, above: [2.4, 90], level: 0.9, patch: [44, 0.44, 0.58], size: [0.7, 1.5] },
    { net: "mid", shape: "emberfringe", kinds: 2, every: 6, above: [6, 100], steep: 1.1, patch: [60, 0.46, 0.58], size: [0.7, 1.4] },
    { net: "mid", shape: "plates", kinds: 2, every: 5.5, above: [2.2, 300], level: 0.7, patch: [30, 0.47, 0.57], size: [0.7, 1.9], sink: 0.02, tints: ["#3b3330", "#4b413c", "#2b2523"] },
    { net: "mid", shape: "block", kinds: 3, every: 6, above: [-3, 280], level: 1.1, patch: [40, 0.42, 0.58], size: [0.15, 0.9], sink: 0.3, tints: ["#3a3230", "#514640", "#2a2422"], chance: 0.6 },
    { net: "low", shape: "emberglass", kinds: 2, every: 2.3, above: [2.8, 84], level: 0.7, patch: [40, 0.45, 0.54], size: [0.7, 1.4] },
    { net: "low", shape: "emberpads", every: 1.0, above: [3.2, 80], level: 0.6, patch: [60, 0.44, 0.54], size: [0.8, 1.5] },
    { net: "low", shape: "emberfrill", every: 3, above: [3.2, 60], level: 0.6, patch: [18, 0.54, 0.66], size: [0.8, 1.4] },
    { net: "low", shape: "scatter", kinds: 2, every: 2.4, above: [-0.6, 330], level: 0.9, patch: [13, 0.40, 0.56], size: [0.7, 1.5], tints: ["#4a403b", "#6a5d55", "#2c2624"], chance: 0.85 },
    { net: "low", shape: "pebble", kinds: 2, every: 1.5, above: [-0.5, 330], patch: [14, 0.40, 0.58], size: [0.04, 0.2], sink: 0.2, tints: ["#3a3230", "#5a4e48", "#241f1e"], chance: 0.6 },
  ],
  weather: { kind: "embers", many: 260, colour: "#ff7a2a", wind: [WIND, 1.4] },
};
// What is set at certain places: steam where the fire comes to the sea, crystals that grew in the heat on the shelf below the bridge, chimneys beside them.
const SEED = world.seed + 101 * 2, bare = createLand(world), set = (shape, r, n, aside, size, more = {}) => { const [x, z] = onFire(FIRE, n, r, SEED), [p, q] = onFire(FIRE, n, r + 4, SEED), l = Math.hypot(p - x, q - z); return { shape, at: [x - ((q - z) / l) * aside, z + ((p - x) / l) * aside], size, turn: r * 7, ...more }; };
// (A shelf beside the river of fire, below its bridge, where one can stand among them.)
export const SHELF = set("", 306, 0, -34, 1).at, shelf = { shape: "plate", at: SHELF, r: 17, y: bare.height(...SHELF) + 1, edge: 15 }, TERRACE = { shape: "plate", at: [16, -536.5], r: 3.2, y: 258.4, edge: 1.6 }, SHAPED = [...world.land, shelf, WAY, SIDE, TERRACE], land = createLand({ ...world, land: SHAPED });
const spat = [set("spatter0", 330, 0, 20, 7.5, { tint: "#5a4c45" }), set("spatter1", 420, 0, -20, 4.6, { tint: "#5a4c45" }), set("spatter1", 268, 0, 21, 6, { tint: "#5a4c45" })], heat = [];
for (let k = 0; k < 15; k += 1) { const a = k * 2.4, d = 7 + 11 * Math.sqrt(((k * 7) % 15) / 15); heat.push({ shape: `heatglass${k % 3}`, at: [SHELF[0] + Math.cos(a) * d, SHELF[1] + Math.sin(a) * d], size: 1 + 2.4 * ((k * 11) % 15) / 15, turn: k * 77, sink: 0.05 }); }
for (let k = 0; k < 14; k += 1) heat.push(set(`heatglass${k % 3}`, 292 + ((k * 37) % 170), k % 5 === 4 ? 1 : 0, (k % 2 ? 1 : -1) * (14 + ((k * 7) % 13)), 0.8 + ((k * 13) % 10) * 0.16));
// (Where one comes down: a landing of old pale stone on the black sand, a shelter beside it, treads that lead up to the way and down to a mole where a boat lies.)
export const LANDING = [8, -70]; const FLOOR = land.height(...LANDING) + 0.07, MOLE_Y = 0.62, HUT = [17.4, -73.5], HUT_Y = land.height(...HUT) + 0.10, PORT = [{ shape: "landing", at: LANDING, y: FLOOR, turn: 20 }, { shape: "post", at: LANDING, size: 0.01, flat: 7.6 }, { shape: "shelter", at: HUT, y: HUT_Y, flat: 5.8, turn: 262 }, { shape: "sign0", at: [1.2, -76.5], turn: -28 }, { shape: "sign1", at: [-74, -88], turn: 60 }, { shape: "lamppost", at: [1.4, -66.2], turn: 60 }, { shape: "lamppost", at: [12.6, -75.8], turn: 200 },
  ...[0, 1, 2, 3, 4, 5, 6].map((k) => ({ shape: `mole${k % 2}`, at: [4, -53 + k * 4], y: MOLE_Y - 0.03 * (k % 3), turn: (k * 37) % 5 - 2 })), ...[[5.0, -34], [3.0, -31], [5.0, -28.4]].map((at) => ({ shape: "bollard", at, y: MOLE_Y })), { shape: "boat", at: [7.4, -33], y: 0.05, turn: 4 }];
const TREADS = [{ at: LANDING, r: 4.9, y: FLOOR }, { at: [4, -41], half: [1.3, 14], y: MOLE_Y }, { at: HUT, r: 2.9, y: HUT_Y }], STONES = [{ shape: "tread", kinds: 3, every: 0.95, loose: 0.22, sink: 0.07, bend: 0.8, along: [[2.6, -71], [-10, -70.4], [-19.9, -74.9], [-38.2, -82.2], [-53.3, -84], [-66.2, -90]] }, { shape: "tread", kinds: 3, every: 0.95, loose: 0.22, sink: 0.05, bend: 0.5, along: [[6.2, -64.6], [4.9, -60], [4.1, -54.6]] }, { shape: "tread", kinds: 3, every: 0.9, loose: 0.12, sink: 0.07, bend: 0.2, along: [[13, -71.4], [15, -72.4]] }];
// (At the mouth the ground breaks off: rocks lie along the edge where he stands, so low that he looks over them.)
const BRINK = Array.from({ length: 15 }, (_, k) => { const a = -3.2 + k * 0.224, r = 3.15 + 0.5 * ((k * 5) % 7) / 7, size = 0.50 + 0.30 * ((k * 7) % 11) / 11; return { shape: `broken${k % 2}`, at: [TERRACE.at[0] + Math.cos(a) * r, TERRACE.at[1] + Math.sin(a) * r], size, tall: size * (0.75 + 0.35 * ((k * 3) % 5) / 5), y: TERRACE.y - 0.16, turn: k * 83, tint: ["#a46850", "#b87a62", "#80503f"][k % 3] }; });
// (Columns of black rock stand at both ends of the bay.)
const COAST = [[-46, -36, 11, 1.25], [-58, -30, 15, 1.5], [-40, -22, 7, 0.9], [-70, -20, 9, 1.1], [52, -40, 13, 1.2], [66, -34, 17, 1.55], [47, -26, 7, 0.8], [80, -24, 10, 1.3], [-30, 26, 5, 2.4], [22, 44, 6, 2.0], [61, 10, 8, 1.8]].map(([x, z, size, tall], n) => ({ shape: `columns${n % 2}`, at: [x, z], size, tall, turn: n * 50, sink: 1.5, tint: ["#5a504b", "#4a413d", "#655a54"][n % 3] }));
// (Nobody walks into the fire: what lies in it stops him, but not where it is roofed over.)
const HOT = [{ shape: "post", at: PEAK, size: FIRE.mouth * 0.66 }]; for (const [n, { from = FIRE.mouth * 0.8 }] of FIRE.runs.entries()) for (let r = from, on = 3; r < FIRE.wide * 1.12; r += on) { const at = onFire(FIRE, n, r, SEED), it = fireAt(...at, FIRE, SEED), size = Math.max(1, (it?.half || 0) - 0.2); on = Math.min(3, size * 1.6); if (it && it.heat > 0.5 && land.height(...at) > -1) HOT.push({ shape: "post", at, size }); }
// (Nor over the edge of the mouth: there is no way out of it. They stand so close together that nobody slips through, however wide the mouth is there.)
// (How far out they stand each way: under the highest of the rim, and before the lookout close to the mouth. One that would stand far behind both its neighbours stands with them.)
const OUT = Array.from({ length: 96 }, (_, k) => { const a = (k / 96) * Math.PI * 2, at = (r) => [PEAK[0] + Math.cos(a) * r, PEAK[1] + Math.sin(a) * r]; let best = 0, top = -1; for (let r = 50; r < 104; r += 1) { const y = land.height(...at(r)); if (y > top) { top = y; best = r; } } const [px, pz] = at(58); return Math.hypot(px - TERRACE.at[0], pz - TERRACE.at[1]) < 6.5 ? 48.6 : best - 3.6; });
const RIM = OUT.map((r, k) => { const [, middle] = [OUT.at(k - 1), r, OUT[(k + 1) % OUT.length]].sort((a, b) => a - b), a = (k / 96) * Math.PI * 2; return [PEAK[0] + Math.cos(a) * middle, PEAK[1] + Math.sin(a) * middle]; });
for (const [k, a] of RIM.entries()) { const b = RIM[(k + 1) % RIM.length], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4.2); for (let q = 0; q < n; q += 1) HOT.push({ shape: "post", at: [a[0] + ((b[0] - a[0]) * q) / n, a[1] + ((b[1] - a[1]) * q) / n], size: 2.7, tall: 12 }); }
export default {
  ...world, laid: PIECES, land: SHAPED, treads: TREADS, trails: STONES, ground: [...world.ground, { skin: "gravel", colours: ["#2e2724", "#4d433d"], where: [3, "plate"] }, { skin: "sand", colours: ["#4a413c", "#5f544d"], where: [4, "trail"], much: 0.8 }, { skin: "sand", colours: ["#4a413c", "#5f544d"], where: [5, "trail"], much: 0.8 }], finds: grown([...spat, ...heat.filter(({ at, size }) => Math.min(trailAt(...at, WAY).off, trailAt(...at, SIDE).off) > 1.8 + size * 0.45), ...COAST, ...PORT, ...BRINK, ...HOT]),
  wildlife: VAELOR,
  lights: { over: [-40, -110, 50, -20], all: [[1.4, 3.6, -66.2, "#ffd9a4", 1.5], [12.6, 3.6, -75.8, "#ffd9a4", 1.5], [HUT[0] - 0.6, 2.4, HUT[1], "#ffbf78", 2.4]] },
  start: { x: LANDING[0], z: LANDING[1] + 1.5, turn: -0.35 },
  plumes: [{ at: PEAK, y: 238, high: 230, wide: 58, lean: 0.35, up: 0.026, colour: "#a2a4a8", glow: 1.5 }, { at: PEAK, y: 330, high: 640, wide: 200, lean: 0.75, up: 0.010, colour: "#a4a7ab", glow: 0.3 }, ...firesEnd(FIRE, SEED, land.height).map((at, n) => ({ at, y: 0, high: 90 - 14 * (n % 2), wide: 26, lean: 0.8, up: 0.045, colour: "#d3d6da", glow: 0.3 })), ...spat.map(({ at, size }) => ({ at, y: land.height(...at) + size * 0.8, high: 16, wide: 2.6, lean: 0.6, up: 0.09, colour: "#6a5a50", glow: 1.1 }))],
};
