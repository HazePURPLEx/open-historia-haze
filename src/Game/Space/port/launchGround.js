/*! Open Historia — the ground of his launch site on the Earth, its roads, and what stands and drives there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The land of the place itself, levelled, with concrete only where a rocket is handled: before the hall, round the pad and on the broad way between them. Everything goes into walk/shapes.js builders. Metres, as launchPlan.js has them.
import { hash } from "../ground/land.js";
import { MADE } from "../streets/houses.js";
import { KIND, rounded } from "../walk/shapes.js";
import { crate, fence, lorry, mastAt, strip } from "./build.js";
import { lattice } from "./cradle.js";
import { BEAMS, BUS, COURT, GATE, HOUSE, LANDS, MAIN, OVER_IT, PAD, RAMP_FOOT, STORE, TALL } from "./launchPlan.js";
import { FIELD, ROAD_FROM } from "./plan.js";
import { PORT } from "./stuff.js";

const { metal, panel, tinted } = KIND, DARK = "#23272b", STEEL = "#8b9096", GREY = "#5d646b", WHITE = "#e4e2db", YELLOW = "#c08a24", TAR = "#4a4947", TURN = Math.PI * 2;
const ring = (x, z, r, k = 72) => Array.from({ length: k }, (_, m) => { const a = (m / k) * TURN; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });
/** A road with a pale line down both sides and a broken one along its middle. */
const way = (b, x0, z0, x1, z1, wide = 9, y = 0.05) => {
  const l = Math.hypot(x1 - x0, z1 - z0), u = [(x1 - x0) / l, (z1 - z0) / l], n = [-u[1], u[0]], at = (s, o) => [x0 + u[0] * s + n[0] * o, z0 + u[1] * s + n[1] * o]; b.sheet((p, q) => { const [x, z] = at(q * l, (p - 0.5) * wide); return [x, y, z]; }, 2, Math.ceil(l / 12), MADE.road, TAR, { skin: (p, q) => [q * l, (p - 0.5) * wide] });
  for (const s of [-1, 1]) strip(b, ...at(0, s * (wide / 2 - 0.35)), ...at(l, s * (wide / 2 - 0.35)), 0.16, y + 0.03, WHITE); for (let s = 4; s < l - 6; s += 9) strip(b, ...at(s, 0), ...at(s + 4, 0), 0.14, y + 0.03, WHITE);
};
/** All that lies flat: the land, the concrete, the roads and their paint. */
export const launchField = (b, its) => {
  const { w: W, d: D, r } = FIELD, slab = (line, hex = its.field, y = 0.07) => b.flat(line, y, PORT.field, hex, { luck: 0 }), edge = rounded(0, 0, W, D, r, 0, 14); b.flat(edge, 0, PORT.soil, its.soil, { luck: 0 }).band(rounded(0, 0, W + 16, D + 16, r + 16, 0, 14), edge, -0.55, PORT.soil, its.soil);
  way(b, -W + 46, MAIN, W - 40, MAIN, 11); way(b, GATE, D, GATE, MAIN + 5.5, 11); way(b, TALL.x + 10, MAIN - 5.5, TALL.x + 10, -10, 12); way(b, PAD.x + 40, MAIN - 5.5, PAD.x + 40, -8, 10); way(b, STORE.x, MAIN - 5.5, STORE.x, STORE.z + 22, 7); way(b, GATE + 5.5, COURT.z, COURT.x - COURT.w + 2, COURT.z, 8); LANDS.forEach(([x, z]) => way(b, x, z > MAIN ? MAIN + 5.5 : MAIN - 5.5, x, z > MAIN ? z - 29 : z + 29, 8));
  slab(rounded(TALL.x + 14, TALL.z + 13, 100, 72, 12, 0, 8)); slab(ring(PAD.x, PAD.z, 88)); slab(rounded(STORE.x + 56, STORE.z, 116, 25, 6, 0, 5), "#8c887d"); slab(rounded(COURT.x, COURT.z, COURT.w, COURT.d, 7, 0, 5), "#53514e");
  // The broad way a rocket is brought along, with its edges painted, and the ring round the pad nobody crosses when one is being filled.
  b.sheet((u, v) => [TALL.x + 110 + v * (RAMP_FOOT - TALL.x - 98), 0.09, PAD.z + (u - 0.5) * 34], 2, 14, PORT.field, "#a39b8b", { luck: 0, skin: (u, v) => [TALL.x + 110 + v * (RAMP_FOOT - TALL.x - 98), PAD.z + (u - 0.5) * 34] }); for (const s of [-1, 1]) strip(b, TALL.x + 112, PAD.z + s * 15.6, RAMP_FOOT, PAD.z + s * 15.6, 0.5, 0.12, YELLOW); b.band(ring(PAD.x, PAD.z, 84.6), ring(PAD.x, PAD.z, 83.6), 0.11, PORT.line, "#a8502c");
  for (const [row, turn] of COURT.rows) for (let n = 0; n <= COURT.many; n += 1) { const x = COURT.x - (COURT.many * 3) / 2 + n * 3, z = COURT.z + row; strip(b, x, z, x, z + turn * 5.2, 0.1, 0.1, WHITE); }
};
/** Its masts with lamps, the short ones that shine up at the rocket, and the wire round it all. */
export const launchLampsUp = (b, its) => {
  for (const [x, z] of OVER_IT) mastAt(b, its, x, z); for (const [u, v, y] of BEAMS) { const x = PAD.x + u, z = PAD.z + v, a = Math.atan2(-v, -u); b.box(x, z, 1.5, 1.5, 0, 0.8, PORT.field, its.pit); lattice(b, [x, 0.6, z], [x, y - 1.4, z], 1.3, its.steel, { bay: 1.6, r: 0.07, w2: 0.9 }); for (let n = -1; n <= 1; n += 1) for (const h of [0, 1.1]) { const px = x - Math.sin(a) * n * 1.15, pz = z + Math.cos(a) * n * 1.15; b.box(px, pz, 0.35, 0.5, y - 1.4 + h, y - 0.45 + h, metal, DARK, { turn: a }).box(px + Math.cos(a) * 0.36, pz + Math.sin(a) * 0.36, 0.03, 0.42, y - 1.32 + h, y - 0.53 + h, MADE.lit, "#f4f6ff", { turn: a }); } } fence(b, FIELD, [GATE, 16]);
};
// Wheels on the ground, turned about y by `a`.
const wheels = (b, x, z, a, us, half, r) => { const c = Math.cos(a), s = Math.sin(a), P = (u, v) => [x + c * u - s * v, r + 0.07, z + s * u + c * v]; for (const u of us) for (const v of [-1, 1]) b.bar(P(u, v * (half - 0.45)), P(u, v * half), r, metal, "#1b1c1d", { sides: 16 }).bar(P(u, v * (half + 0.01)), P(u, v * (half + 0.03)), r * 0.5, metal, "#a5a7a4", { sides: 12 }); };
/** A lorry with a long tank on it. */
const tanker = (b, x, z, a, n) => { lorry(b, x, z, a, n, false); const c = Math.cos(a), s = Math.sin(a), P = (u, y) => [x + c * u, y, z + s * u]; b.bar(P(-7.6, 2.55), P(4.2, 2.55), 1.18, panel, "#dfddd5", { sides: 26 }).bar(P(-8.0, 2.55), P(-7.6, 2.55), 0.8, panel, "#dfddd5", { sides: 26, r2: 1.18 }).bar(P(4.2, 2.55), P(4.6, 2.55), 1.18, panel, "#dfddd5", { sides: 26, r2: 0.8 }); for (const u of [-5.4, -1.7, 2]) b.bar(P(u, 2.55), P(u + 0.14, 2.55), 1.21, metal, "#7d98a3", { sides: 26 }); for (const u of [-4, 0]) b.bar(P(u, 3.7), P(u, 3.95), 0.36, metal, STEEL, { sides: 12 }); };
/** A crane on tracks that has set something down by the pad. */
const crane = (b, x, z, a, its) => {
  const c = Math.cos(a), s = Math.sin(a), P = (u, y, v = 0) => [x + c * u - s * v, y, z + s * u + c * v], put = (u, v, w, d, y0, y1, kind, hex, more = {}) => { const [px, , pz] = P(u, 0, v); b.box(px, pz, w, d, y0, y1, kind, hex, { turn: a, ...more }); }, RED = "#a4452a"; for (const v of [-3.1, 3.1]) { put(0, v, 4.6, 0.65, 0.1, 1.5, metal, DARK, { r: 0.6 }); for (let n = -4; n <= 4; n += 1) put(n * 1.0, v, 0.08, 0.72, 1.46, 1.56, metal, GREY); }
  put(0, 0, 2.2, 2.6, 0.7, 1.6, PORT.steel, GREY); put(-1.6, 0, 3.8, 1.75, 1.8, 4.0, PORT.steel, RED, { r: 0.2 }); put(2.6, 1.3, 1.1, 0.8, 1.9, 4.3, tinted, "#26343a", { r: 0.15 }); for (let n = 0; n < 4; n += 1) put(-5.6, 0, 0.7, 2.0, 1.8 + n * 0.62, 2.36 + n * 0.62, PORT.field, GREY); lattice(b, P(1.8, 2.2), P(26, 52), 1.7, RED, { bay: 2.1, r: 0.09, w2: 0.8 }); lattice(b, P(-1, 4), P(-6, 13), 1.2, RED, { bay: 2, r: 0.07, w2: 0.6 });
  for (const v of [-0.4, 0.4]) b.bar(P(-6, 13, v), P(26, 52, v), 0.04, metal, DARK, { sides: 4 }).bar(P(-6, 13, v), P(-5, 3.6, v), 0.04, metal, DARK, { sides: 4 }).bar(P(26.3, 52, v * 0.5), P(26.3, 9, v * 0.5), 0.03, metal, DARK, { sides: 4 }); const [hx, , hz] = P(26.3, 0); b.box(hx, hz, 0.4, 0.4, 7.4, 9, metal, YELLOW); for (const u of [-2.4, 2.4]) b.bar([hx, 7.4, hz], [hx + c * u, 4.4, hz + s * u], 0.025, metal, DARK, { sides: 4 }); crate(b, hx, hz, a, 1.8, 9);
};
/** What drives and stands about. `lying`: a stage lies before the hall on its trailer. */
export const launchThings = (b, its) => {
  for (const [x, z, turn, n] of [[-150, MAIN + 2.8, 0, 1], [60, MAIN - 2.8, Math.PI, 2], [222, MAIN + 2.8, 0, 6]]) lorry(b, x, z, turn, n, n % 4 !== 1); for (let n = 0; n < 3; n += 1) tanker(b, STORE.x + 14 + n * 1.2, STORE.z + 19 - n * 0.1 + (n - 2) * 4.6, 0, n * 3 + 1); tanker(b, PAD.x + 50, PAD.z + 62, 0.5, 4); crane(b, PAD.x + 62, PAD.z + 34, 2.75, its);
  // The trailer under the stage.
  { const { x, z, long } = BUS; b.box(x, z, long / 2, 1.5, 1.2, 1.9, PORT.steel, "#b9862a").box(x, z, long / 2, 1.0, 1.9, 2.05, metal, DARK); wheels(b, x, z, 0, Array.from({ length: 16 }, (_, n) => -long / 2 + 3 + n * 1.5 + (n > 7 ? long - 28.5 : 0)), 1.9, 0.62); for (const u of [-13, 11]) { b.box(x + u, z, 0.7, 3.4, 1.9, 2.7, PORT.steel, YELLOW); for (const s of [-1, 1]) b.box(x + u, z + s * 3.1, 0.7, 0.35, 2.6, 5.0, PORT.steel, YELLOW); } lorry(b, x + long / 2 + 9.4, z, 0, 7, false); }
  // Boxes and drums where they were put down, by the shops at the foot of the hall and by the store.
  for (let n = 0; n < 9; n += 1) { const k = hash(n, 5, 171), tall = 1 + Math.floor(hash(n, 6, 172) * 2.7); for (let y = 0; y < tall; y += 1) crate(b, TALL.x + 78 + (n % 3) * 7.2 + k, TALL.z + 62 - Math.floor(n / 3) * 4.4, (k - 0.5) * 0.05, 0.1 + y * 2.6, n * 5 + y); } for (let n = 0; n < 24; n += 1) { const px = STORE.x + 88 + (n % 6) * 1.0, pz = STORE.z + 19 - Math.floor(n / 6) * 1.0, r = 0.42; b.lathe(px, pz, [[0.07, r], [0.12, r + 0.03], [0.37, r], [0.67, r + 0.03], [0.69, r], [1.02, r], [1.07, r + 0.02], [1.09, 0.01]], metal, n % 5 ? "#3d5a63" : "#8f4a34", { sides: 14 }); }
  // A gate where the road comes in: two posts of what the place builds with, a beam over the road and the hut of whoever opens it.
  for (const s of [-1, 1]) b.box(GATE + s * 9.4, ROAD_FROM - 6, 1.7, 1.7, 0, 9.5, ...its.wall).box(GATE + s * 9.4, ROAD_FROM - 6, 2.0, 2.0, 9.5, 10.2, ...its.base).box(GATE + s * 9.4, ROAD_FROM - 6, 1.95, 1.95, 0, 1, ...its.base); b.box(GATE, ROAD_FROM - 6, 9, 0.45, 7.3, 8.7, PORT.steel, its.trim); b.box(GATE + 15.6, ROAD_FROM - 7, 2.6, 2.2, 0, 3.0, ...its.wall).box(GATE + 15.6, ROAD_FROM - 7, 3.2, 2.9, 3.0, 3.35, ...its.base).box(GATE + 12.95, ROAD_FROM - 7, 0.08, 1.5, 1.2, 2.5, tinted, "#26343a"); b.bar([GATE + 6.6, 1.1, ROAD_FROM - 10], [GATE + 0.4, 1.1, ROAD_FROM - 10], 0.07, metal, "#c8452c", { sides: 8 });
};
export const launchTrees = (kind) => (kind === "mild" ? [...Array.from({ length: 9 }, (_, n) => [HOUSE.x - 40 + n * 10, COURT.z + COURT.d + 5]), ...Array.from({ length: 11 }, (_, n) => [GATE - 11, 48 + n * 18]), ...Array.from({ length: 26 }, (_, n) => { const a = hash(n, 1, 173), c = hash(n, 2, 173); return n % 2 ? [-340 + a * 270, 70 + c * 150] : [110 + a * 150, 90 + c * 130]; })] : []);
