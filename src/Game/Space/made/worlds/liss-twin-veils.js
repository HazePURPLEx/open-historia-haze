/*! Open Historia — made worlds: the Twin Veils, a jungle island of the Liss with a hidden lagoon © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// From the sea it is a wall of green. One comes ashore in the south, where somebody else's camp still stands, and goes in through a gorge; then it opens, and two rivers fall into a lagoon that no ship can see. Behind the greater of them there is dry ground.
// Planet, place 52 W, 3 S: planet/liss.js. Its shape is landVeils.js `veils`, the falls kitFalls.js, the green kitJungle.js. North is -z.
import { grown, PIECES } from "../lissGrown.js";
import { placeOf } from "../planet/liss.js";
import { duskOf } from "../dusk.js";
import { hoursOf } from "../lissHours.js";
import { FALL } from "../kitFalls.js";
import { createLand } from "../land.js";
import { trailAt } from "../landPeaks.js";
import { fallAt, shoreAt } from "../landVeils.js";
import { hash } from "../noise.js";
import { FALLS } from "../wildlife/islands.js";

const WIND = 70, SEED = 811, LAGOON = { at: [44, -352], wide: 66, long: 1.18, turn: 0.3, deep: 5 };
export const ISLE = { shape: "veils", at: [10, -345], wide: 262, long: 1.16, turn: 0.2, rough: 0.62, high: 50, top: 34, beach: 15, shelf: [80, 3.2], bays: [[1.62, 0.34, 0.16], [-0.3, 0.3, 0.12]], lagoon: LAGOON, shore: 5.2, shores: [[1.75, 0.75, 24], [2.95, 0.4, 13]],
  gate: { half: 11, along: [[90, -330], [140, -300], [170, -250], [225, -226], [330, -200]] }, gorge: { half: 5, along: [[-44, -206, 2.2], [-74, -236, 4.6], [-96, -270, 7.4], [-70, -300, 8.6], [-52, -330, 6.0], [-26, -346, 1.6]] },
  falls: [{ way: -1.78, half: 7.5, lip: 47, ledge: 3.6, river: [[28, -424, 0], [14, -452, 0.8], [30, -486, 2.0], [16, -520, 3.4]] }, { way: -1.02, half: 5, lip: 35, river: [[90, -412, 0], [104, -432, 0.8], [98, -462, 2.4]] }] };
const WAY = { shape: "trail", half: 1.5, edge: 4, along: [[-30, -204, 1.6], [-44, -210, 2.4], [-74, -236, 4.8], [-96, -270, 7.6], [-70, -300, 8.8], [-52, -330, 6.2], [-38, -343, 3.2], ...[-2.98, -2.8, -2.6, -2.4, -2.2, -2.02].map((way) => [...shoreAt(ISLE, way, SEED + 202, 3.1), 1.0]), ...[-1.9, -1.8].map((way) => [...shoreAt(ISLE, way, SEED + 202, 2.6), 0.95])] };
// (Nobody lives here: by night there is the moon, and the few lanterns that were left.)
const NIGHT = hoursOf({ way: 236, moon: [42, 210] }).night;
const world = {
  name: "The Twin Veils", seed: SEED, base: -26, even: true, kit: "lissWild", skins: ["sand", "grass", "rock", "gravel"],
  sea: { at: 0, colour: "#159a94", drink: [0.20, 0.036, 0.030], foam: "#ffffff" },
  sky: { docks: { at: placeOf("twin-veils").at }, top: "#2a6fb4", rim: "#c6dce0", warm: "#ffe0ae", far: 5200, deep: 460, light: { colour: "#ffe6c4", strong: 5.0, from: [48, 214] }, suns: [{ from: [48, 214], colour: "#8fc4ff", wide: 0.030 }, { from: [43, 206], colour: "#a6ffc4", wide: 0.024 }], shade: ["#aecbd4", "#7d8668", 1.45], clouds: { many: 18 }, film: { bright: 0.90 } },
  dusk: { ...duskOf({ way: 236, far: 5000, deep: 380, sea: { colour: "#0f8a88" }, film: { bright: 1.30, shine: 0.20 } }), shade: ["#94a6c4", "#6a6a50", 1.4] },
  night: { ...NIGHT, light: { ...NIGHT.light, strong: 3.6 }, shade: ["#4d6c92", "#26302c", 1.05], sea: { ...NIGHT.sea, colour: "#083a42" } },
  land: [{ shape: "rolling", high: 4, wide: 240 }, ISLE, { shape: "rolling", high: 0.22, wide: 6, turns: 3 }],
  ground: [
    { skin: "sand", colours: ["#d8c69c", "#efe2c2"], wide: 34 },
    { skin: "gravel", colours: ["#4d7a6a", "#7f9a7c"], below: [-1.0, -2.6], patch: [22, 0.44, 0.58], much: 0.7 },
    { skin: "gravel", colours: ["#3b3224", "#5e4d36"], above: [1.6, 3.2], wide: 26 },
    { skin: "grass", colours: ["#1f4a42", "#4f8272"], above: [1.8, 3.4], patch: [30, 0.36, 0.52], much: 0.95 },
    { skin: "gravel", colours: ["#33401f", "#51602e"], above: [1.0, 2.4], patch: [12, 0.48, 0.60], much: 0.8 },
    { skin: "gravel", colours: ["#3a3c2e", "#5a5a44"], where: [1, "foot"] },
    { skin: "rock", colours: ["#4e5049", "#94938a"], steep: [0.24, 0.40], wide: 15 },
    { skin: "rock", colours: ["#7c7a6e", "#b4ae9c"], steep: [0.30, 0.46], patch: [26, 0.52, 0.62], much: 0.6 },
    { skin: "rock", colours: ["#2c4022", "#4f6230"], steep: [0.22, 0.34], patch: [17, 0.46, 0.58], much: 0.85 },
    { skin: "rock", colours: ["#23281f", "#3c4431"], where: [1, "wet"], steep: [0.2, 0.36], much: 0.85 },
    { skin: "rock", colours: ["#3d4a2c", "#5c6a3e"], below: [2.6, 0.6], steep: [0.24, 0.36], much: 0.8 },
  ],
  dyes: { leaf: ["#1f3f1f", "#5a8038"], grass: ["#33501f", "#7a9446"], flower: ["#e25a78", "#fff1d8", "#f0a83c"], weed: ["#2a6a4c", "#6fa070"], reef: ["#8a7a5c", "#c0ae84"], fan: ["#c0506a", "#e8a0a0", "#ffe0c8"] },
  grows: [
    { net: "tall", shape: "mistveil", kinds: 2, every: 7.5, above: [1.5, 9], level: 0.6, patch: [40, 0.36, 0.52], size: [0.8, 1.2], clear: 3.4 },
    { net: "tall", shape: "mistloft", kinds: 3, every: 8.6, above: [3.2, 125], level: 1.1, patch: [90, 0.28, 0.42], size: [0.6, 1.25], clear: 3, not: [1, "gorge"] },
    { net: "tall", shape: "mistfringe", kinds: 2, every: 4.6, above: [5, 100], steep: 1.2, patch: [34, 0.36, 0.50], size: [0.9, 2.4] },
    { net: "tall", shape: "group", kinds: 3, every: 13, above: [-3.5, 60], level: 1.1, patch: [38, 0.46, 0.60], size: [0.7, 2.8], sink: 0.1, tints: ["#7d7a68", "#96927e", "#5d6048"], chance: 0.7 },
    { net: "mid", shape: "mistmound", kinds: 3, every: 4.0, above: [1.8, 110], level: 0.95, patch: [50, 0.34, 0.46], size: [0.65, 1.35], sink: 0.12 },
    { net: "mid", shape: "mistvase", kinds: 3, every: 3.6, above: [1.7, 80], level: 0.9, patch: [30, 0.40, 0.54], size: [0.6, 1.35] },
    { net: "mid", shape: "mistplume", kinds: 2, every: 2.9, above: [1.9, 110], level: 1.2, patch: [30, 0.38, 0.54], size: [0.7, 1.7] },
    { net: "mid", shape: "lilies", kinds: 2, every: 4.6, above: [-1.4, -0.35], patch: [20, 0.50, 0.60], size: [0.8, 1.5], afloat: true, where: [1, "lagoon"] },
    { net: "mid", shape: "weed", every: 3.6, above: [-6, -1.6], patch: [26, 0.48, 0.58], size: [0.4, 0.9] },
    { net: "low", shape: "mistglass", kinds: 2, every: 2.2, above: [1.5, 110], level: 0.9, patch: [26, 0.38, 0.52], size: [0.7, 1.5] },
    { net: "low", shape: "mistpads", every: 1.05, above: [1.4, 110], level: 0.8, patch: [40, 0.38, 0.52], size: [0.8, 1.6] },
    { net: "low", shape: "mistfrill", every: 2.7, above: [1.6, 90], level: 0.7, patch: [18, 0.52, 0.64], size: [0.8, 1.5] },
    { net: "low", shape: "shells", kinds: 2, every: 3.4, above: [0.1, 1.5], level: 0.4, patch: [9, 0.44, 0.60], size: [0.7, 1.2], chance: 0.8 },
    { net: "low", shape: "scatter", kinds: 2, every: 3.2, above: [-0.5, 30], level: 0.9, patch: [13, 0.48, 0.60], size: [0.6, 1.2], tints: ["#8d8a76", "#a8a38c", "#6a6a52"], chance: 0.8 },
  ],
  weather: { kind: "spores", many: 260, colour: "#e8f0c0", wind: [WIND, 0.5] },
};
const VEILS = [0, 1].map((n) => fallAt(ISLE, n, SEED + 202)), SHAPED = [...world.land, WAY], land = createLand({ ...world, land: SHAPED }), out = (n, x, z) => { const { at, turn } = VEILS[n], a = (turn * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [at[0] + x * c - z * s, at[1] + x * s + z * c]; };
// The falls: rock, water and white, great stones where it comes down, and the rivers above them in pieces.
const falls = VEILS.flatMap(({ at, turn }, n) => { const { wide, leap } = FALL[n], big = [[-1.5, -leap - 1, 2.4], [1.45, -leap, 2.9], [-2.2, -1, 2.0], [2.2, -0.5, 2.2], [0.75, -leap - 5.5, 1.5], [-0.9, -leap - 7, 1.1]]; return [{ shape: `brow${n}`, at, y: 0, turn, tint: "#7a7866" }, { shape: `veil${n}`, at, y: 0, turn }, { shape: "churn", at: out(n, 0, -leap - 0.6), y: 0, size: wide * 1.75, turn }, ...big.map(([x, z, size], k) => ({ shape: `group${k % 3}`, at: out(n, x * wide, z), y: -0.9, size, turn: k * 70, tint: k % 2 ? "#6c705a" : "#57604a" })), ...[-1, 1].flatMap((s) => [0, 1, 2].map((k) => ({ shape: `mistfringe${k % 2}`, at: out(n, s * wide * (1.25 + 0.4 * k), 0.4 + k), y: FALL[n].high - 0.5 - 2.4 * k, size: 1.1 + 0.3 * (k % 2), turn: k * 60 })))]; });
const brooks = ISLE.falls.flatMap(({ river, lip }, n) => { const all = []; for (let k = 1; k < river.length; k += 1) { const [ax, az, ay] = river[k - 1], [bx, bz, by] = river[k], l = Math.hypot(bx - ax, bz - az), many = Math.ceil(l / 6.5); for (let q = 0; q < many; q += 1) { const t = (q + 0.5) / many; all.push({ shape: `brook${n}`, at: [ax + (bx - ax) * t, az + (bz - az) * t], y: lip + ay + (by - ay) * t - 0.28, turn: (Math.atan2(bx - ax, -(bz - az)) * 180) / Math.PI }); } } return all; });
// Where one comes down, with the camp that others left; and what is left of them behind the greater fall, under stones with signs.
export const LANDING = [-22, -203]; export const CAMP = [3, -206]; export const BEHIND = out(0, 0, 3.4);
const LAMPS = [out(0, -2.5, 3.0), out(0, 0.9, 3.3), [CAMP[0] + 0.6, CAMP[1] + 0.9]], GATE = [LANDING[0] + 5.6, LANDING[1] - 3.4];
const FLOOR = land.height(...LANDING) + 0.14, SPOT = land.height(...BEHIND), PORT = [{ shape: "landing", at: LANDING, y: FLOOR, turn: 60 }, { shape: "post", at: LANDING, size: 0.01, flat: 6.2 }, { shape: "lamppost", at: [LANDING[0] + 5.6, LANDING[1] - 3.4], turn: 150 }, { shape: "sign0", at: [-37, -211.5], turn: 40 }, { shape: "drift0", at: [-8, -196], turn: 30 }, { shape: "drift1", at: [-34, -192.5], turn: 100 }, { shape: "drift0", at: [12, -199], turn: 160, size: 0.8 }, { shape: "drift1", at: [-60, -193], turn: 20 }];
const LEFT_ = [{ shape: "awning", at: CAMP, turn: 20, flat: 4 }, { shape: "chest0", at: [CAMP[0] + 1.6, CAMP[1] + 1.4], turn: 20 }, { shape: "chest1", at: [CAMP[0] - 1.9, CAMP[1] - 0.4], turn: -70 }, { shape: "hearth", at: [CAMP[0] + 3.6, CAMP[1] - 2.6] }, { shape: "chest0", at: out(0, -3.4, 4.0), turn: VEILS[0].turn + 150 }, ...LAMPS.map((at) => ({ shape: "lantern", at })), { shape: "chest1", at: out(0, 3.9, 4.3), turn: VEILS[0].turn + 195 }, ...[-1.6, 0, 1.7].map((x, k) => ({ shape: `sign${k % 2}`, at: out(0, x, 4.1), turn: VEILS[0].turn + 6 * (k - 1), size: k === 1 ? 1.15 : 0.95, sink: 0.1 }))];
void SPOT; void hash; void trailAt;
export default {
  ...world, laid: PIECES, land: SHAPED, treads: [{ at: LANDING, r: 4.9, y: FLOOR }], ground: [...world.ground, { skin: "gravel", colours: ["#4e4230", "#6f5f44"], where: [3, "trail"], above: [1.4, 2.6], much: 0.85 }], finds: grown([...falls, ...brooks, ...PORT, ...LEFT_]),
  wildlife: FALLS,
  trails: [{ shape: "tread", kinds: 3, every: 1.0, loose: 0.22, sink: 0.08, bend: 0.8, along: [[-28, -204.5], [-44, -210], [-60, -224]] }],
  lights: { over: [-130, -430, 140, -180], all: [...LAMPS.map(([x, z]) => [x, 1.5, z, "#ffb45e", 2.6]), [...GATE.slice(0, 1), 3.6, GATE[1], "#ffd9a4", 1.5]] },
  start: { x: LANDING[0], z: LANDING[1] + 1.5, turn: -0.9 },
  plumes: VEILS.flatMap(({ lip }, n) => [{ at: out(n, 0, -FALL[n].leap - 0.5), y: -1, high: lip * 0.20, wide: FALL[n].wide * 0.95, lean: 0.10, up: 0.11, colour: "#eef6f4", glow: 0 }, { at: out(n, 0, -FALL[n].leap - 6), y: -1, high: lip * 0.10, wide: FALL[n].wide * 1.7, lean: 0.4, up: 0.06, colour: "#e6f0ee", glow: 0 }]),
};
