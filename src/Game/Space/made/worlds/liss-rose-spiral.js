/*! Open Historia — made worlds: the Rose Spiral, a reef of pink coral that one sees from space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Two arms of coral wind inwards through turquoise shallows, their backs just out of the water. One comes down on a small cay with trees like open shells, and walks along an arm, among corals as tall as trees and under the jaw of something that hunted here, to the pool in the middle where the Rose stands.
// Planet, place 172 E, 33 S: planet/liss.js. The reef: landSpiral.js; the corals: kitCoral.js. North is -z.
import { grown, PIECES } from "../lissGrown.js";
import { duskOf } from "../dusk.js";
import { hoursOf } from "../lissHours.js";
import { createLand } from "../land.js";
import { alongArm, WOUND } from "../landSpiral.js";
import { hash } from "../noise.js";
import { SPIRAL } from "../wildlife/islands.js";

const WIND = 120, SEED = 977, DEG = 180 / Math.PI;
export const REEF = { shape: "spiral", at: [0, 0], wide: 190, way: 2.05, ring: 17, pool: 11, top: 0.8 };
// The way in: along one arm, then half round the pool.
const ARM = alongArm(REEF, 0, 0.60, 0.13, 6), [ex, ez] = ARM.at(-1), TURNS = Math.atan2(ez, ex), ROUND = Array.from({ length: 9 }, (_, k) => { const a = TURNS - 0.25 - k * 0.36, r = 16.6; return [Math.cos(a) * r, Math.sin(a) * r]; });
const [sx, sz] = ARM[0], OUT = [sx / Math.hypot(sx, sz), sz / Math.hypot(sx, sz)]; export const LANDING = [sx + OUT[0] * 17, sz + OUT[1] * 17], ROSE = [0, 0], BOWLS = ROUND[8];
const WAY = { shape: "trail", half: 1.0, edge: 2.4, along: [[LANDING[0] - OUT[0] * 4, LANDING[1] - OUT[1] * 4, 1.5], ...ARM.map(([x, z], k) => [x, z, 0.95 + 0.25 * hash(k, 1, SEED)]), ...ROUND.map(([x, z]) => [x, z, 1.0])] };
const at = (k, aside = 0) => { const [ax, az] = ARM[k - 1], [bx, bz] = ARM[k + 1], l = Math.hypot(bx - ax, bz - az), [x, z] = ARM[k]; return { at: [x - ((bz - az) / l) * aside, z + ((bx - ax) / l) * aside], turn: Math.atan2(bx - ax, -(bz - az)) * DEG }; };
// (Nobody lives here: by night there is the moon, and the few lanterns that were left.)
const NIGHT = hoursOf({ way: 300, moon: [37, 152] }).night;
const world = {
  name: "The Rose Spiral", seed: SEED, base: -11, kit: "lissWild", skins: ["sand", "grass", "rock", "gravel"],
  sea: { at: 0, colour: "#1aa8a4", drink: [0.17, 0.026, 0.022], foam: "#ffffff" },
  sky: { top: "#2f78bc", rim: "#cfe2e4", warm: "#ffe2bc", far: 5600, deep: 440, light: { colour: "#ffe8cc", strong: 5.0, from: [46, 150] }, suns: [{ from: [46, 150], colour: "#8fc4ff", wide: 0.030 }, { from: [41, 142], colour: "#a6ffc4", wide: 0.024 }], shade: ["#b4ced8", "#a08a84", 1.2], clouds: { many: 22 }, film: { bright: 0.86 } },
  dusk: { ...duskOf({ way: 300, far: 5400, deep: 380, sea: { colour: "#0f9490" }, film: { bright: 1.25, shine: 0.22 } }), shade: ["#b8aec6", "#a08088", 1.45] },
  night: { ...NIGHT, light: { ...NIGHT.light, strong: 3.6 }, shade: ["#6a7ba4", "#3c3448", 1.05], sea: { ...NIGHT.sea, colour: "#0a3e48" } },
  land: [
    { shape: "rolling", high: 2.6, wide: 170 }, REEF, { shape: "rolling", high: 0.10, wide: 3.2, turns: 2 },
    { shape: "isle", at: [LANDING[0] + OUT[0] * 3, LANDING[1] + OUT[1] * 3], wide: 17, long: 1.35, turn: Math.atan2(OUT[1], OUT[0]) + 1.57, rough: 0.5, high: 1.6, hill: 14, beach: 9, shelf: [20, 1.9] },
    WAY,
  ],
  ground: [
    { skin: "sand", colours: ["#e9cfbc", "#f8e6d6"], wide: 30 },
    { skin: "gravel", colours: ["#a8606a", "#d99a98"], where: [1, "arm"], patch: [7, 0.34, 0.50], much: 0.9 },
    { skin: "rock", colours: ["#8f4a58", "#c97a80"], where: [1, "arm"], patch: [15, 0.46, 0.60], much: 0.85 },
    { skin: "gravel", colours: ["#6f8f7c", "#a4b69a"], below: [-1.6, -2.6], patch: [22, 0.48, 0.60], much: 0.6 },
    { skin: "rock", colours: ["#3f4a40", "#6b6a58"], below: [-3.8, -6], much: 0.7 },
    { skin: "sand", colours: ["#f0d8c8", "#fff0e2"], where: [4, "trail"], much: 0.95 },
    { skin: "grass", colours: ["#2f5a50", "#7fa88c"], above: [1.9, 2.6], patch: [9, 0.34, 0.50], much: 0.9 },
  ],
  dyes: { leaf: ["#23441f", "#648a3c"], grass: ["#4a6426", "#9ab054"], flower: ["#fff1e0", "#f2a0a8", "#f2c14a"], weed: ["#7a3a4c", "#c87a86"], reef: ["#8a4a54", "#d08a86"], fan: ["#c04a68", "#f0a0a4", "#ffe0d4"] },
  grows: [
    { net: "tall", shape: "rosefan", kinds: 3, every: 5.6, above: [1.6, 6], level: 0.6, size: [0.7, 1.1], chance: 0.5, clear: 2.4 },
    { net: "tall", shape: "arbour", off: 1.1, kinds: 3, every: 11.5, above: [-1.1, 1.7], where: [1, "arm"], size: [0.55, 1.15], sink: 0.08, chance: 0.62, not: [1, "middle"], tints: ["#ffffff", "#f6e4dc", "#e8d2d8", "#fff0e2", "#d8c4bc"] },
    { net: "mid", shape: "antler", off: 1.6, kinds: 3, every: 2.7, above: [-1.9, 1.5], where: [1, "arm"], patch: [13, 0.34, 0.52], size: [0.55, 1.35], not: [1, "middle"], tints: ["#ffffff", "#f6e4dc", "#e8d2d8", "#fff0e2", "#d8c4bc"] },
    { net: "mid", shape: "posy", off: 1.05, kinds: 3, every: 2.1, above: [-1.9, 1.6], where: [1, "arm"], patch: [11, 0.32, 0.50], size: [0.35, 1.05], not: [1, "middle"], tints: ["#ffffff", "#f6e4dc", "#e8d2d8", "#fff0e2", "#d8c4bc"] },
    { net: "mid", shape: "posy", off: 1.05, kinds: 3, every: 2.6, above: [-0.4, 1.4], where: [1, "middle"], patch: [6, 0.38, 0.54], size: [0.2, 0.5], tints: ["#ffffff", "#f6e4dc", "#e8d2d8"] },
    { net: "mid", shape: "table", off: 1.8, kinds: 3, every: 3.6, above: [-2.2, 1.0], where: [1, "arm"], patch: [15, 0.42, 0.58], size: [0.55, 1.1], not: [1, "middle"], tints: ["#ffffff", "#f6e4dc", "#e8d2d8", "#fff0e2", "#d8c4bc"] },
    { net: "mid", shape: "dome", off: 1.05, kinds: 2, every: 4.6, above: [-2.6, 1.2], patch: [17, 0.44, 0.60], size: [0.35, 1.15], sink: 0.12, not: [1, "middle"], tints: ["#ffffff", "#f6e4dc", "#e8d2d8", "#fff0e2", "#d8c4bc"] },
    { net: "mid", shape: "pipes", off: 0.7, kinds: 2, every: 3.8, above: [-2.2, 1.0], where: [1, "arm"], patch: [10, 0.50, 0.62], size: [0.7, 1.4], not: [1, "middle"], tints: ["#ffffff", "#f6e4dc", "#e8d2d8", "#fff0e2", "#d8c4bc"] },
    { net: "mid", shape: "lace", kinds: 2, every: 3.4, above: [-2.6, 0.6], where: [1, "arm"], patch: [12, 0.48, 0.60], size: [0.6, 1.2] },
    { net: "mid", shape: "buds", off: 0.6, kinds: 2, every: 3.0, above: [0.2, 1.5], where: [1, "arm"], patch: [14, 0.52, 0.64], size: [0.8, 1.4] },
    { net: "mid", shape: "roseplume", kinds: 2, every: 2.4, above: [1.9, 6], level: 1, patch: [10, 0.40, 0.54], size: [0.5, 1.0] },
    { net: "mid", shape: "rosevase", kinds: 3, every: 3.0, above: [1.9, 6], level: 1, patch: [12, 0.42, 0.54], size: [0.5, 0.9] },
    { net: "low", shape: "rosepads", every: 1.05, above: [1.8, 6], level: 0.8, patch: [9, 0.36, 0.50], size: [0.6, 1.2] },
    { net: "low", shape: "shells", kinds: 2, every: 2.1, above: [0.2, 1.8], level: 0.5, patch: [8, 0.42, 0.56], size: [0.7, 1.3], chance: 0.8 },
    { net: "low", shape: "scatter", kinds: 2, every: 2.3, above: [0.1, 1.8], level: 0.9, patch: [8, 0.40, 0.56], size: [0.5, 1.0], tints: ["#f0c0b8", "#e08a90", "#fff0e4", "#b85a6a"], chance: 0.85 },
  ],
  weather: { kind: "spores", many: 160, colour: "#ffd8d4", wind: [WIND, 0.4] },
};
const land = createLand(world), FLOOR = land.height(...LANDING) + 0.14, jaw = at(Math.round(ARM.length * 0.52));
export const JAW = jaw.at;
export default {
  ...world, laid: PIECES, treads: [{ at: LANDING, r: 4.9, y: FLOOR }],
  wildlife: SPIRAL,
  finds: grown([{ shape: "landing", at: LANDING, y: FLOOR, turn: 40 }, { shape: "post", at: LANDING, size: 0.01, flat: 6.2 }, { shape: "lamppost", at: [LANDING[0] + OUT[1] * 5.4 + OUT[0] * 2, LANDING[1] - OUT[0] * 5.4 + OUT[1] * 2], turn: 120 },
    { shape: "rose", at: ROSE, y: -1.7, size: 8.6, tall: 1.05 }, { shape: "jaw", ...jaw, y: 0.7 }, ...[0.08, 0.30, 0.46].map((t, k) => { const one = at(Math.round(ARM.length * t) + 1, k % 2 ? 2.2 : -2.2); return { shape: `sign${k % 2}`, at: one.at, turn: one.turn + 90 }; }),
    ...Array.from({ length: 7 }, (_, k) => { const a = TURNS - 0.35 - k * 0.42; return { shape: "bowl", at: [Math.cos(a) * 14.2, Math.sin(a) * 14.2], turn: k * 40, size: 0.9 }; }), { shape: "chest1", at: at(Math.round(ARM.length * 0.52) + 2, 2.6).at, turn: 20 }]),
  lights: { over: [-130, -130, 130, 130], all: [[LANDING[0] + OUT[1] * 5.4 + OUT[0] * 2, 3.6, LANDING[1] - OUT[0] * 5.4 + OUT[1] * 2, "#ffd9a4", 1.5], [0, 6, 0, "#ff8a8e", 2.0], ...Array.from({ length: 7 }, (_, k) => { const a = TURNS - 0.35 - k * 0.42; return [Math.cos(a) * 14.2, 1.4, Math.sin(a) * 14.2, "#ffb878", 1.2]; })] },
  start: { x: LANDING[0] + 0.6, z: LANDING[1], turn: Math.atan2(ARM[2][0] - LANDING[0], -(ARM[2][1] - LANDING[1])) },
};
void WOUND;
