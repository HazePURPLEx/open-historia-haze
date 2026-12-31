/*! Open Historia — made worlds: the Ivory Teeth, needles of pale limestone in the shallows of the Liss' sea © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A shelf of turquoise shallows, and out of it the needles rise, sheer from the water. Round the greatest of them somebody has cut a way: it goes up from a small beach, past a ledge, over a hanging bridge to a post on the next needle, and on to the post at the top.
// Planet, place 122 E, 20 S: planet/liss.js. The needles, the way and what stands there: kitTeeth.js. North is -z.
import { grown, PIECES } from "../lissGrown.js";
import { duskOf } from "../dusk.js";
import { hoursOf } from "../lissHours.js";
import { BRIDGE, GREAT, HANG, POST_R, PULPIT, sagAt, STAIR, TOP, wayAt, wayUp } from "../kitTeeth.js";
import { createLand } from "../land.js";
import { placeOf } from "../planet/liss.js";
import { hash, mix } from "../noise.js";
import { TEETH } from "../wildlife/islands.js";

const WIND = 105, SEED = 907, DEG = 180 / Math.PI, TURN = Math.PI * 2, finds = [], treads = [], lights = [], put = (shape, at, more = {}) => finds.push({ shape, at, y: 0, ...more });
export const STEPS = wayUp(STAIR.long); const FOOT = STEPS[0].at, REST = wayAt(27), OVER = wayAt(PULPIT.high - BRIDGE.up), from = (it, far, side = 0) => [it.out[0] * far - it.out[1] * side, it.out[1] * far + it.out[0] * side], outwards = (it) => Math.atan2(it.out[0], -it.out[1]);
export const LANDING = [33, 15];
// The way up: step after step, a rope at its outer side where it hasn't rotted away.
put("great", [0, 0]);
// (The posts stand where the steps do, each as high as its own step; a rope is as long and as steep as from one to the next, or the ropes would end in the air.)
export const POSTS = STEPS.map((one, n) => { const c = Math.cos(one.turn), s = Math.sin(one.turn), [a, b] = HANG.at; return [REST, OVER].some((it) => Math.abs(one.a - it.a) * it.r < 3.2) || hash(n, 1, SEED) < 0.16 ? null : { x: one.at[0] + a * c - b * s, z: one.at[1] + a * s + b * c, y: one.y + ((one.to - one.y) * (one.long / 2 - b)) / one.long }; });
for (const [n, one] of STEPS.entries()) {
  put(n % 5 === 3 ? "stairs1" : "stairs0", one.at, { y: one.y, turn: one.turn * DEG, tall: (one.to - one.y) / STAIR.up }); treads.push({ at: one.at, half: [1.02, one.long / 2 + 0.12], turn: one.turn, y: one.y, to: one.to });
  const from_ = POSTS[n], to_ = POSTS[n + 1]; if (from_) put("railpost", [from_.x, from_.z], { y: from_.y }); if (!from_ || !to_) continue; const dx = to_.x - from_.x, dz = to_.z - from_.z, size = Math.hypot(dx, dz) / HANG.long; put("handrope", [from_.x, from_.z], { y: from_.y - 1.02 * ((to_.y - from_.y) / HANG.up - 1), turn: Math.atan2(dx, -dz) * DEG, size, tall: (to_.y - from_.y) / HANG.up / size });
}
// (They lie beside the way and not over it: it rises on through them.) A ledge to rest on, with a glass; another from which the bridge goes over to the next needle, and a post there.
for (const it of [REST, OVER]) { put(it === OVER ? "ledgeway" : "ledge", from(it, it.r + 1.68), { y: it.y, turn: outwards(it) * DEG }); }
put("farglass", from(REST, REST.r + 2.9, 0.6), { y: REST.y, turn: outwards(REST) * DEG - 25 });
const GO = OVER.r + 3.5, MID = GO + BRIDGE.long + PULPIT.r - 0.4; put("bridge", from(OVER, GO), { y: OVER.y, turn: outwards(OVER) * DEG });
for (let k = 0; k < 12; k += 1) { const a = k / 12, b = (k + 1) / 12; treads.push({ at: from(OVER, GO + BRIDGE.long * (a + b) / 2), half: [BRIDGE.half - 0.05, BRIDGE.long / 24 + 0.1], turn: outwards(OVER), y: OVER.y + sagAt(a), to: OVER.y + sagAt(b) }); }
export const SECOND = from(OVER, MID); put("pulpit", SECOND, { turn: outwards(OVER) * DEG }); treads.push({ at: SECOND, r: PULPIT.r + 0.3, y: PULPIT.high }, { at: SECOND, r: POST_R, y: PULPIT.high + 0.28 });
put("outlook1", SECOND, { y: PULPIT.high, turn: outwards(OVER) * DEG + 200 }); put("chest0", from(OVER, MID + 1.4, 1.3), { y: PULPIT.high + 0.28, turn: 40 }); put("charts", from(OVER, MID + 0.5, -1.2), { y: PULPIT.high + 0.28, size: 0.8 }); put("farglass", from(OVER, MID - 1.0, 1.9), { y: PULPIT.high + 0.28, turn: 200 });
// The top: a level place with the greater post, the table with the charts, and a tree or two that the wind has left.
const END = wayAt(GREAT.high); treads.push({ at: from(END, END.r - 2.6), r: 1.7, y: GREAT.high }, { at: [0, 0], r: TOP, y: GREAT.high }, { at: [0, 0], r: POST_R, y: GREAT.high + 0.28 }); put("outlook", [0, 0], { y: GREAT.high, turn: 130 }); put("charts", [0.4, 0.2], { y: GREAT.high + 0.28 }); put("farglass", [-1.6, 1.7], { y: GREAT.high + 0.28, turn: 215 }); put("chest1", [1.9, -1.5], { y: GREAT.high + 0.28, turn: -50 });
for (const [x, z, y] of [[...from(OVER, MID + 0.5, -1.2), PULPIT.high + 1.4], [0.9, 0.9, GREAT.high + 1.6]]) lights.push([x, 1.6, z, "#ffbf78", 2.2]) && void y;
// (On its far side the rock still stands higher: horns with green on them. And what the wind has brought grows between the slabs.)
for (const [way, far, size, k] of [[2.1, 6.1, 0.55, 0], [2.7, 6.3, 0.70, 1], [3.35, 6.2, 0.62, 2], [3.85, 6.4, 0.40, 1]]) { const a = END.a + way; put(`horn${k}`, [Math.cos(a) * far, Math.sin(a) * far], { y: GREAT.high - 1, size, turn: way * 200 }); }
for (let k = 0; k < 26; k += 1) { const way = 0.75 + 4.8 * (k / 26), a = END.a + way, far = 4.6 + 2.0 * hash(k, 1, SEED + 5); put(["ivoryplume1", "ivoryglass0", "ivorypads", "ivoryplume1", "ivoryglass1"][k % 5], [Math.cos(a) * far, Math.sin(a) * far], { y: GREAT.high, size: 0.5 + 0.5 * hash(k, 2, SEED + 5), turn: k * 70 }); } put("ivoryhorn1", [Math.cos(END.a + 1.5) * 6.1, Math.sin(END.a + 1.5) * 6.1], { y: GREAT.high - 0.1, size: 0.62, turn: 140 });
for (let k = 0; k < 9; k += 1) { const a = k * 0.7 + 0.35 + Math.atan2(SECOND[1], SECOND[0]); if (Math.cos(k * 0.7 + 0.35 - Math.PI) > 0.5) continue; put(k % 2 ? "ivoryplume1" : "ivoryglass1", [SECOND[0] + Math.cos(a) * 3.9, SECOND[1] + Math.sin(a) * 3.9], { y: PULPIT.high, size: 0.6 }); }
put("lantern", [1.1, 0.95], { y: GREAT.high + 0.28 }); put("lantern", from(OVER, MID - 0.6, -0.9), { y: PULPIT.high + 0.28 });

// The other needles: those near by where they look best, the rest thrown over the shelf, closer together towards the middle.
const NEAR = [["tooth3", -47, -38, 1.0, 20], ["tooth1", -30, 47, 0.95, 200], ["tooth2", 26, -58, 1.0, 80], ["tooth0", 72, -50, 0.92, 10], ["tooth4", 52, -14, 0.9, 40], ["tooth5", -62, 12, 1.0, 120], ["tooth4", 16, 44, 0.75, 300], ["tooth2", -84, -8, 0.8, 250], ["tooth0", -20, -96, 1.1, 140], ["tooth1", 98, 22, 0.8, 30], ["tooth5", 132, -34, 1.7, 60]];
const stand = NEAR.map(([, x, z, s]) => [x, z, 12 * s]); stand.push([0, 0, 30], [...SECOND, 14], [...LANDING, 26], [LANDING[0] + 30, LANDING[1] + 60, 40]); for (const [shape, x, z, size, turn] of NEAR) put(shape, [x, z], { size, turn });
for (let n = 0, many = 0; n < 900 && many < 74; n += 1) { const r = 110 + 820 * hash(n, 1, SEED) ** 1.35, a = hash(n, 2, SEED) * TURN, x = Math.cos(a) * r * 1.25, z = Math.sin(a) * r, size = mix(0.45, 1.2, hash(n, 3, SEED) ** 1.3), wide = 13 * size; if (stand.some(([p, q, w]) => Math.hypot(x - p, z - q) < w + wide)) continue; stand.push([x, z, wide + (hash(n, 4, SEED) < 0.55 ? 2 : 34)]); many += 1; put(`tooth${Math.floor(hash(n, 5, SEED) * 6)}`, [x, z], { size, tall: 0.85 + 0.35 * hash(n, 6, SEED), turn: hash(n, 7, SEED) * 360 }); }

// (Nobody lives here: by night there is the moon, and the few lanterns that were left.)
const NIGHT = hoursOf({ way: 262, moon: [38, 130] }).night;
const world = {
  name: "The Ivory Teeth", seed: SEED, base: -9, even: true, kit: "lissWild", skins: ["sand", "grass", "rock", "gravel"],
  sea: { at: 0, colour: "#1aa49c", drink: [0.19, 0.030, 0.024], foam: "#ffffff" },
  sky: { docks: { at: placeOf("ivory-teeth").at }, top: "#2a6fb4", rim: "#c8dfe2", warm: "#ffe2b4", far: 5600, deep: 460, light: { colour: "#ffe8c8", strong: 5.0, from: [40, 128] }, suns: [{ from: [40, 128], colour: "#8fc4ff", wide: 0.030 }, { from: [35, 120], colour: "#a6ffc4", wide: 0.024 }], shade: ["#b0ccd6", "#8f9482", 1.2], clouds: { many: 24 }, film: { bright: 0.86 } },
  dusk: { ...duskOf({ way: 262, far: 5400, deep: 400, sea: { colour: "#0f8f8c" }, film: { bright: 1.25, shine: 0.20 } }), shade: ["#c2b8c4", "#c0a686", 1.6] },
  night: { ...NIGHT, light: { ...NIGHT.light, strong: 3.6 }, shade: ["#5f7ca6", "#454650", 1.05], sea: { ...NIGHT.sea, colour: "#0a3f48" } },
  land: [
    { shape: "rolling", high: 2.4, wide: 150 },
    { shape: "plate", at: [0, 0], r: 420, y: -2.7, edge: 620 },
    { shape: "rolling", high: 1.0, wide: 46, turns: 3 },
    { shape: "rolling", high: 0.25, wide: 8, turns: 3 },
    { shape: "isle", at: [30, 14], wide: 23, long: 1.35, turn: 0.5, rough: 0.5, high: 3.4, hill: 16, beach: 10, shelf: [26, 2.0], bays: [[1.2, 0.5, 0.2]] },
    { shape: "isle", at: [-32, -22], wide: 40, long: 1.4, turn: 0.7, rough: 0.7, high: 13, hill: 24, beach: 7, shelf: [30, 2.2] },
    { shape: "isle", at: [-24, 44], wide: 17, long: 1.3, turn: 2.2, rough: 0.6, high: 5, hill: 14, beach: 5, shelf: [24, 2.0] },
    { shape: "isle", at: [80, -44], wide: 21, long: 1.3, turn: 0.2, rough: 0.6, high: 4, hill: 16, beach: 7, shelf: [24, 2.0] },
    { shape: "isle", at: [-150, 90], wide: 40, long: 1.5, turn: 1.1, rough: 0.7, high: 12, hill: 26, beach: 8, shelf: [34, 2.2] },
    { shape: "isle", at: [190, 120], wide: 30, long: 1.6, turn: 0.4, rough: 0.7, high: 3, hill: 20, beach: 9, shelf: [34, 2.2] },
    { shape: "plate", at: [0, 0], r: 13.5, y: -3, edge: 3 },
    { shape: "plate", at: FOOT, r: 2.0, y: GREAT.foot, edge: 5 },
  ],
  ground: [
    { skin: "sand", colours: ["#e4d6b4", "#f6eed8"], wide: 34 },
    { skin: "gravel", colours: ["#4d8a7c", "#86a890"], below: [-1.2, -2.4], patch: [24, 0.44, 0.56], much: 0.7 },
    { skin: "rock", colours: ["#7d7a64", "#b8b096"], below: [0.3, -0.6], patch: [11, 0.52, 0.64], much: 0.8 },
    { skin: "gravel", colours: ["#5e5238", "#8a7a56"], above: [1.9, 3.0], patch: [14, 0.40, 0.56], much: 0.8 },
    { skin: "grass", colours: ["#46644e", "#94a680"], above: [2.0, 3.2], patch: [18, 0.36, 0.50], much: 0.95 },
    { skin: "rock", colours: ["#a49a80", "#dcd0b4"], steep: [0.24, 0.40], wide: 15 },
  ],
  dyes: { leaf: ["#23441f", "#648a3c"], grass: ["#3a5822", "#8aa24c"], flower: ["#f0f0e0", "#f2c14a", "#e8788a"], weed: ["#2a6a4c", "#6fa070"], reef: ["#a08a66", "#d8c49a"], fan: ["#d0607a", "#f0b0a0", "#ffe0c8"] },
  grows: [
    { net: "tall", shape: "ivoryhorn", kinds: 2, every: 8.5, above: [1.5, 7], level: 0.6, patch: [26, 0.40, 0.54], size: [0.65, 1.0], clear: 2 },
    { net: "tall", shape: "ivorydish", kinds: 2, every: 9.5, above: [3.9, 40], level: 1.0, patch: [40, 0.32, 0.46], size: [0.6, 1.1], clear: 3 },
    { net: "tall", shape: "group", kinds: 3, every: 11, above: [-2.6, 20], level: 1.2, patch: [26, 0.46, 0.60], size: [0.6, 2.6], sink: 0.12, tints: ["#cfc4a6", "#b3a98c", "#8f886e"], chance: 0.7 },
    { net: "mid", shape: "ivorymound", kinds: 3, every: 3.8, above: [2.1, 40], level: 1.0, patch: [26, 0.32, 0.46], size: [0.5, 1.1], sink: 0.12 },
    { net: "mid", shape: "ivoryvase", kinds: 3, every: 3.4, above: [2.0, 40], level: 0.9, patch: [20, 0.42, 0.56], size: [0.5, 1.1] },
    { net: "mid", shape: "ivoryplume", kinds: 2, every: 2.6, above: [2.0, 40], level: 1.2, patch: [20, 0.38, 0.54], size: [0.6, 1.2] },
    { net: "mid", shape: "coral", every: 3.4, above: [-3.2, -1.1], patch: [22, 0.48, 0.60], size: [0.5, 1.3] },
    { net: "mid", shape: "brain", every: 4.2, above: [-3.4, -1.0], patch: [26, 0.46, 0.60], size: [0.4, 1.4] },
    { net: "mid", shape: "weed", every: 3.6, above: [-6, -1.5], patch: [26, 0.52, 0.62], size: [0.4, 0.9] },
    { net: "low", shape: "ivoryglass", kinds: 2, every: 2.2, above: [1.9, 30], level: 0.9, patch: [16, 0.42, 0.54], size: [0.6, 1.3] },
    { net: "low", shape: "ivorypads", every: 1.05, above: [1.7, 30], level: 0.8, patch: [20, 0.40, 0.54], size: [0.7, 1.4] },
    { net: "low", shape: "ivoryfrill", every: 2.7, above: [1.9, 30], level: 0.7, patch: [14, 0.52, 0.64], size: [0.7, 1.3] },
    { net: "low", shape: "shells", kinds: 2, every: 3.0, above: [0.1, 1.6], level: 0.4, patch: [9, 0.44, 0.60], size: [0.7, 1.2], chance: 0.8 },
    { net: "low", shape: "scatter", kinds: 2, every: 3.2, above: [-0.5, 12], level: 0.9, patch: [13, 0.46, 0.60], size: [0.6, 1.2], tints: ["#c9bfa2", "#a8a088", "#8a846c"], chance: 0.8 },
  ],
  weather: { kind: "spores", many: 90, colour: "#fff6dc", wind: [WIND, 0.6] },
};
const land = createLand(world), FLOOR = land.height(...LANDING) + 0.14;
finds.push({ shape: "landing", at: LANDING, y: FLOOR, turn: 20 }, { shape: "post", at: LANDING, size: 0.01, flat: 6.2 }, { shape: "lamppost", at: [LANDING[0] + 4.4, LANDING[1] + 3.6], turn: 200 }, { shape: "sign0", at: [FOOT[0] + 2.6, FOOT[1] + 1.6], turn: -60 }, { shape: "drift0", at: [41, 24], turn: 60 }); treads.push({ at: LANDING, r: 4.9, y: FLOOR });
export default {
  ...world, laid: PIECES, finds: grown(finds), treads,
  wildlife: TEETH,
  trails: [{ shape: "tread", kinds: 3, every: 1.0, loose: 0.22, sink: 0.08, bend: 0.8, along: [[LANDING[0] - 5.4, LANDING[1] - 2.4], [FOOT[0] + 2.0, FOOT[1] - 0.4]] }],
  lights: { over: [-90, -90, 90, 90], all: [[LANDING[0] + 4.4, 3.6, LANDING[1] + 3.6, "#ffd9a4", 1.5]] },
  start: { x: LANDING[0] + 0.6, z: LANDING[1], turn: -1.1 },
};
/** The ways here that are no trodden land (scripts/space-age/made-worlds/walks.mjs walks them): from the beach to the top, and over the bridge to the second post. */
export const WALKS = [[FOOT, ...STEPS.map((one) => one.at), END.at, from(END, END.r - 2), from(END, 3.6), from(END, 2.2)], [FOOT, ...STEPS.filter((one) => one.a < OVER.a - 0.1).map((one) => one.at), from(OVER, OVER.r), from(OVER, GO), from(OVER, MID - PULPIT.r + 0.6), from(OVER, MID - 2.2, -0.4)]];
