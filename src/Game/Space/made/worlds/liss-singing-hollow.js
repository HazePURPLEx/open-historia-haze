/*! Open Historia — made worlds: the Singing Hollow, a sea cave of the Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One comes down inside, at the edge of a lagoon under a vault of rock, and looks out through its mouth at needles of limestone in the sea. Worn stones lead round the water and in through the east wall, lit by what lives there, to a smaller hall: over its pool the roof is open to the sky, and crystals hang that sing in the draught.
// Planet, place 44 E, 12 S: planet/liss.js. Its rock: landHollow.js (land) and kitHollow.js (vault). Metres, x east, z south, the sea at 0; the mouth looks north.
import { grown, PIECES } from "../lissGrown.js";
import { shaftOff, wayAt } from "../kitHollow.js";
import { floorAt, HALL, hallOff, hillAt, passageOff, POOL, through } from "../landHollow.js";
import { hoursOf } from "../lissHours.js";
import { hash } from "../noise.js";
import { placeOf } from "../planet/liss.js";
import home from "./liss.js";
import { HOLLOW } from "../wildlife/islands.js";

const SEED = 311, finds = [], lights = [], DEG = 180 / Math.PI, h = (n, q) => hash(n, q, SEED), put = (shape, at, turn = 0, more = {}) => finds.push({ shape, at, turn: turn * DEG, ...more }), glow = (x, y, z, hex = "#4fe6d6", strong = 2.4) => lights.push([x, y, z, hex, strong]);
for (const one of ["vault", "face", "cap", "inward", "chimney", "treadstones", "stars", "starsin"]) put(one, [0, 0], 0, { y: 0 });
// Gardens of coral, each round a light of its own: [x, z, y, how large, which ones, the greatest first].
const HUE = { teal: "#86d8cc", blue: "#86b4ec", violet: "#b596e0", gold: "#ffd29a" }, GARDENS = [
  [-23.4, -1, 3.2, 1.25, "teal", ["spray2", "veil0", "pipes1", "buds0"]], [-22.4, 6.5, 0.7, 1.1, "violet", ["spray1", "pipes1", "veil1", "buds1"]], [20.6, -9.5, 0.9, 1.1, "blue", ["spray2", "veil2", "pipes2", "buds1"]], [22.8, -4.6, 1.0, 0.95, "gold", ["spray3", "pipes0", "buds2"]], [20.4, 11.0, 1.0, 1.1, "teal", ["spray0", "veil0", "spray3", "buds0"]], [15.8, 15.0, 1.0, 0.95, "violet", ["veil1", "spray1", "buds1"]], [-17.5, 14.2, 1.0, 1.1, "blue", ["spray0", "veil2", "pipes2", "buds1"]], [-9.5, 20.6, 1.0, 1.0, "teal", ["spray2", "pipes1", "veil0"]], [4.0, 20.6, 1.0, 1.05, "gold", ["pipes0", "spray3", "veil0", "buds2"]],
  [27.0, 6.0, 1.0, 0.7, "violet", ["spray1", "buds1"]], [37.0, 4.3, 1.0, 0.75, "teal", ["veil0", "pipes2", "buds0"]], [45.0, -2.0, 1.0, 0.7, "blue", ["spray0", "buds1"]], [57.7, 9.4, 1.0, 0.8, "gold", ["pipes0", "spray3", "buds2"]], [51.8, 18.0, 1.0, 0.75, "violet", ["veil1", "spray1", "buds1"]], [53.6, 29.6, 1.0, 0.8, "teal", ["spray0", "pipes2", "buds0"]],
  [35.0, 59.6, 0.95, 1.15, "blue", ["spray2", "veil2", "pipes1", "buds1"]], [43.0, 58.6, 0.95, 1.0, "violet", ["spray1", "veil1", "pipes1", "buds0"]], [50.4, 51.6, 0.95, 1.15, "teal", ["spray2", "veil0", "pipes0", "buds0"]], [30.4, 47.4, 0.95, 1.05, "gold", ["spray0", "pipes0", "veil0", "buds2"]], [49.6, 44.0, 0.95, 0.9, "blue", ["spray0", "veil2", "buds1"]]];
for (const [k, [x, z, y, size, hue, all]] of GARDENS.entries()) { const [mx, mz] = x < 26 && z < 26 ? [1, 4] : z > 38 ? POOL : (() => { let best = [x, z], least = 1e9; for (let t = 0; t <= 1; t += 0.02) { const p = wayAt(t), d = Math.hypot(p.x - x, p.z - z); if (d < least) { least = d; best = [p.x, p.z]; } } return best; })(), way = Math.atan2(mx - x, z - mz), c = Math.cos(way), s = Math.sin(way);
  for (const [n, shape] of all.entries()) { const side = n ? (n % 2 ? 1 : -1) * (0.85 + 0.35 * n * h(k, n)) * size : 0, on = n ? (0.25 + 0.5 * h(k, n + 5)) * size : 0; put(shape, [x + c * side + s * on, z + s * side - c * on], way + (h(k, n + 9) - 0.5) * 0.7, { y, size: size * (n ? 0.8 + 0.4 * h(k, n + 13) : 1) }); }
  glow(x + s * 0.8, 1.4 + size * 0.6, z - c * 0.8, HUE[hue], 1.5 + 1.5 * size); }
for (const [k, [x, z, y]] of [[-11.5, 17.2, 1.0], [11.4, 14.2, 1.0], [23.4, -8.0, 1.0], [36.0, 55.0, 0.95], [45.4, 53.5, 0.95], [35, 43.6, 0.95], [48.3, 9.6, 1.0]].entries()) { put(`nest${k % 2}`, [x, z], k, { y, size: 1 + 0.6 * h(k, 1) }); glow(x, 1.6, z, "#ffd9ae", 0.9); }
// Buds of light beside the stones, so that one sees the way: now here, now there.
for (let k = 0; k < 30; k += 1) { const p = wayAt((k + 0.3 + 0.4 * h(k, 61)) / 30), side = (k % 2 ? 1 : -1) * (p.half * 0.86 + 0.25 * h(k, 62)); put(`buds${Math.floor(h(k, 63) * 2.4)}`, [p.x + p.out[0] * side, p.z + p.out[1] * side], k, { y: 1.0, size: 0.8 + 0.7 * h(k, 64) }); if (k % 3 === 0) glow(p.x + p.out[0] * side, 1.2, p.z + p.out[1] * side, h(k, 63) > 0.84 ? HUE.gold : HUE.teal, 1.5); }
// Threads of light under the roof, thickest over the inner pool; the crystals over it; and the day that falls in from above.
for (let k = 0; k < 26; k += 1) { const z = -14 + 32 * h(k, 71), w = through(HALL.wide, z), x = (h(k, 72) - 0.5) * 1.35 * w, c = Math.min(1, Math.abs(x / w)) ** (1 / 0.74); put(`threads${k % 3}`, [x, z], k, { y: through(HALL.high, z) * Math.sqrt(1 - c * c) ** 0.88 - 1.4, size: 1 + 0.6 * h(k, 73) }); }
for (let k = 0; k < 11; k += 1) { const a = k * 2.39996, o = 3.4 + 5.2 * Math.sqrt(k / 11); put(`threads${k % 3}`, [POOL[0] + Math.cos(a) * o, POOL[1] + Math.sin(a) * o], k, { y: 11.4 * Math.sqrt(1 - Math.min(0.92, (o / 11.5) ** 2)) - 0.5, size: 0.9 + 0.5 * h(k, 74) }); }
for (const t of [0.06, 0.18, 0.36, 0.44, 0.53, 0.62, 0.71, 0.80, 0.88]) { const p = wayAt(t); glow(p.x, 4, p.z, "#a8c8c4", 1.5); }
for (const t of [0.30, 0.42, 0.55, 0.66, 0.78]) { const p = wayAt(t); put("threads2", [p.x + p.out[0] * 1.6, p.z + p.out[1] * 1.6], t * 9, { y: 5.0, size: 0.9 }); }
put("chimes", POOL, 0.4, { y: 0 }); glow(POOL[0], 4.5, POOL[1], "#e4f4ff", 3.4); glow(POOL[0] + 1, 1, POOL[1] - 1, "#59d8ff", 2.2);
for (let k = 0; k < 9; k += 1) { const a = k * 0.698, x = POOL[0] + 3.2 * Math.cos(a), z = POOL[1] + 3.2 * Math.sin(a); put(`vine${k % 3}`, [x, z], -a - 1.57, { y: hillAt(x, z, -9) + 0.3 - 3 * h(k, 81), size: 1.1 + 0.6 * h(k, 82) }); }
// Vines round the mouth and at the hall's edges; stones that hang and stand; boulders at the water.
for (let k = 0; k < 24; k += 1) { const a = (0.10 + 0.80 * ((k + 0.5 * h(k, 1)) / 23)) * Math.PI, wide = through(HALL.wide, HALL.from), high = through(HALL.high, HALL.from), c = Math.cos(a); put(`vine${k % 3}`, [Math.sign(c) * Math.abs(c) ** 0.74 * (wide - 0.6), HALL.from - 0.4 + 2.5 * h(k, 2)], (h(k, 3) - 0.5) * 0.8, { y: high * Math.sin(a) ** 0.88 + 0.4, size: 0.8 + 0.7 * h(k, 4) }); }
for (let k = 0; k < 34; k += 1) { const z = -12 + 32 * h(k, 11), w = through(HALL.wide, z), x = (h(k, 12) - 0.5) * 1.5 * w, high = through(HALL.high, z), c = Math.min(1, Math.abs(x / w)) ** (1 / 0.74); put(`drip${k % 2}`, [x, z], k, { y: high * Math.sqrt(1 - c * c) ** 0.88 - 0.6, size: 0.7 + 1.1 * h(k, 13) }); }
for (const [x, z, size] of [[-20.5, 11.5, 0.8], [14.8, 17.6, 0.9], [-2, 22.6, 1.1], [44.8, 60, 0.6], [30.6, 52, 0.7]]) put("drip2", [x, z], x, { y: 0.9, size });
for (const [k, [x, z, size, y]] of [[-22, -27, 5.2, -1.5], [22.6, -28.5, 5.6, -1.6], [27, -26.4, 3.4, 0.4], [18.2, -25.6, 2.7, -0.3], [-27.2, -25.4, 3.2, 0], [-24.5, -16, 3.4, -1], [16.8, -21, 2.6, -0.2], [15.4, -13.6, 1.6, 0], [13.6, -2.4, 1.3, 0], [9.8, 5.0, 1.2, 0.1], [-6.4, 5.6, 1.1, 0.1], [-19, 3.6, 2.2, -0.4], [2.5, 6.6, 0.8, 0.3], [-15.4, 8, 1.1, 0.4], [17.6, 15.6, 1.8, 0.6], [-27, -33.5, 4, -2], [29, -36, 3.4, -2]].entries()) put(`boulder${k % 3}`, [x, z], k * 1.7, { y, size });
// (Worn stones all along the water's edge, where the ledge falls off.)
const edge = (from, to, many, own) => { for (let k = 0; k < many; k += 1) { const t = (k + 0.7 * h(k, own)) / many, a = from(t), b = to(t); let lo = 0, hi = 1; for (let n = 0; n < 9; n += 1) { const m = (lo + hi) / 2; if (floorAt(a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m) < 0.45) lo = m; else hi = m; } const big = 0.45 + 0.75 * h(k, own + 1) ** 2; put(`boulder${Math.floor(3 * h(k, own + 2))}`, [a[0] + (b[0] - a[0]) * lo, a[1] + (b[1] - a[1]) * lo], k * 2.3, { y: 0.52 - big * 0.42, size: big }); } };
edge((t) => [-24 + 37 * t, -1], (t) => [-24 + 37 * t, 12], 30, 31); edge((t) => [8, -26 + 28 * t], (t) => [23, -26 + 28 * t], 20, 41); edge(() => POOL, (t) => [POOL[0] + 8 * Math.cos(t * 6.283), POOL[1] + 8 * Math.sin(t * 6.283)], 17, 51);
for (let k = 0; k < 26; k += 1) { const t = k / 26, a = [[-20 + 34 * t, 16 + 5 * h(k, 5)], [18 + 6 * h(k, 6), -25 + 16 * t]][k % 2]; if (hallOff(a[0], a[1]) > -1.4 || passageOff(a[0], a[1]) < 1.5) continue; put(["songvase0", "songvase1", "songplume0", "songplume1"][Math.floor(h(k, 7) * 4)], a, k, { y: 0.95, size: 0.45 + 0.4 * h(k, 8) }); }
// The wood on the hill goes on over the cave (there the hill is laid over it, so the trees are put there one by one).
for (let k = 0; k < 150; k += 1) { const x = -40 + 104 * h(k, 21), z = -25 + 97 * h(k, 22), off = Math.min(hallOff(x, z), passageOff(x, z)); if (off > 4.6 || shaftOff(x, z) < 7) continue; const y = hillAt(x, z, -9), big = h(k, 23); put(big < 0.42 ? `songloft${k % 3}` : `songmound${k % 3}`, [x, z], k, { y: y - 0.4, size: big < 0.42 ? 0.45 + 0.5 * h(k, 24) : 0.9 + 0.8 * h(k, 24) }); }
export const LANDING = [-1.5, 9.4];
// (The boat on the water before one is the one that one takes: doings/liss/singing-hollow.js.)
glow(-8, 1, -2, "#3fe8dc", 1.0);

const NEEDLES = [[-86, -178, 17, 62], [-62, -236, 21, 88], [-128, -262, 24, 80], [-14, -352, 20, 58], [70, -262, 16, 56], [122, -206, 20, 88], [52, -330, 18, 74], [168, -286, 26, 104], [-140, -148, 22, 66], [-118, -280, 26, 90], [20, -520, 28, 80], [160, -300, 28, 100], [-210, -240, 26, 78], [190, -150, 22, 70], [96, -400, 28, 90], [-60, -420, 30, 96], [170, 40, 20, 64], [-150, 60, 22, 70], [-120, 160, 18, 52], [130, 170, 24, 72]];
const { dusk, night } = hoursOf({ way: 338, moon: [38, 334] }), HOURS = { dusk: { ...dusk, glow: (dusk.glow || [1, 1, 1]).map((v) => v * 4) }, night: { ...night, glow: [6.4, 6.4, 6.4] } };
export default {
  ...home, laid: PIECES, name: "The Singing Hollow", seed: SEED, base: -24, kit: "hollow", towns: null, finds: grown(finds), skins: ["sand", "grass", "rock", "gravel"],
  wildlife: HOLLOW,
  land: [{ shape: "rolling", high: 5, wide: 220 }, { shape: "isle", at: [16, 26], wide: 84, long: 1.1, rough: 0.4, high: 12, hill: 40, beach: 10, shelf: [46, 3.6], bays: [[-1.75, 0.5, 0.5]] }, { shape: "isle", at: [92, -150], wide: 26, long: 1.6, turn: 0.2, rough: 0.4, high: 2, hill: 30, beach: 12, shelf: [30, 2.6] }, { shape: "needles", all: NEEDLES }, { shape: "hollow" }],
  ...HOURS, lights: { byDay: true, all: lights, over: [-46, -46, 74, 74] },
  start: { x: LANDING[0], z: LANDING[1], turn: 0.1 },
  sea: { at: 0, colour: "#149a96", drink: [0.20, 0.034, 0.026], foam: "#ffffff", ledge: 1, calm: [14, 18, 54] },
  sky: { ...home.sky, docks: { at: placeOf("singing-hollow").at }, glow: [5.4, 5.4, 5.4], light: { colour: "#ffe6c0", strong: 5.2, from: [38, 288] }, suns: [{ from: [36, 16], colour: "#8fc4ff", wide: 0.034 }, { from: [31, 24], colour: "#a6ffc4", wide: 0.024 }] },
  ground: [
    { colours: ["#e6d6b0", "#f6ecd2"], wide: 34 },
    { skin: "gravel", colours: ["#4f8a74", "#86ab86"], below: [-0.8, -2.0], patch: [18, 0.40, 0.56], much: 0.75 },
    { skin: "grass", colours: ["#24505a", "#5a9092"], above: [1.5, 3.4], wide: 22 },
    { skin: "rock", colours: ["#8a8068", "#d3c7a8"], steep: [0.24, 0.40], bands: 1.5 },
    { skin: "rock", colours: ["#46602c", "#6f8440"], steep: [0.22, 0.34], patch: [13, 0.50, 0.60], much: 0.8 },
    { skin: "rock", colours: ["#4a4a3e", "#6b6a58"], below: [2.2, 0.6], steep: [0.24, 0.36], much: 0.8 },
    { skin: "rock", colours: ["#6d7a6c", "#a3ab92"], where: [4, "in"] }, { skin: "rock", colours: ["#6b6758", "#a39a82"], where: [4, "in"], above: [0.1, 0.7] },
  ],
  dyes: { ...home.dyes, leaf: ["#26491f", "#6a8f3c"], grass: ["#38551f", "#86a04a"] },
  grows: [
    { net: "tall", shape: "songchime", kinds: 2, every: 8, above: [1.4, 7], level: 0.6, patch: [34, 0.36, 0.52], size: [0.8, 1.2], clear: 3.4, not: [4, "in"] },
    { net: "tall", shape: "songloft", kinds: 3, every: 8.5, above: [3.2, 125], level: 1.1, patch: [60, 0.26, 0.42], size: [0.5, 1.1], clear: 3, not: [4, "in"] },
    { net: "tall", shape: "songfringe", kinds: 2, every: 6, above: [5, 100], steep: 1.2, patch: [30, 0.42, 0.56], size: [0.9, 2.2], not: [4, "in"] },
    { net: "mid", shape: "songmound", kinds: 3, every: 4.4, above: [1.8, 110], level: 0.95, patch: [50, 0.34, 0.46], size: [0.65, 1.35], sink: 0.12, not: [4, "in"] },
    { net: "mid", shape: "songplume", kinds: 2, every: 3.4, above: [1.9, 110], level: 1.2, patch: [30, 0.40, 0.56], size: [0.7, 1.7], not: [4, "in"] },
    { net: "mid", shape: "coral", every: 3.6, above: [-7, -1.4], patch: [16, 0.46, 0.58], size: [0.4, 1.1] },
    { net: "low", shape: "songpads", every: 1.1, above: [1.4, 110], level: 0.8, patch: [40, 0.38, 0.52], size: [0.8, 1.5], not: [4, "in"] },
    { net: "low", shape: "songfrill", every: 2.7, above: [1.6, 90], level: 0.7, patch: [18, 0.52, 0.64], size: [0.8, 1.5], not: [4, "in"] },
  ],
};
