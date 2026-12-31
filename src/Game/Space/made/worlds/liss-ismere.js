/*! Open Historia — made worlds: Ismere, the Liss' town under glass on their cold world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Calal IV: a frozen sea under two small suns, and on it a dome like a shell, a hundred and fifty metres out to its rim, with a warm green town in it: a canal between two streets of the capital's shell shops, the hall at its end, a garden to the west and the beds
// all of them eat from to the east. One lands under a small dome of its own and walks in through a way of glass, the ice on both sides. Metres, x east, z south, the town's floor at 0.
import { duskOf } from "../dusk.js";
import { hash } from "../noise.js";
import { bowed, SPAN } from "../kitLissIsmere.js";
import { GREAT, SMALL } from "../shellGlass.js";
import { columnsOf } from "../kitCanal.js";
import liss from "./liss.js";

const TURN = Math.PI * 2, SEED = 407, R = GREAT.r, marks = [], lights = [], places = [], floors = [], ways = [], panes = [], land = [];
const put = (shape, x, z, turn = 0, wide = 1, tall = wide, y = 0) => { marks.push({ shape, at: [x, z], y, turn, wide, tall }); }, light = (x, y, z, colour, strong, long = 0) => { lights.push([x, y, z, colour, strong, long]); }, round = (many, r, tell, from = 0) => { for (let k = 0; k < many; k += 1) { const a = from + (k / many) * TURN; tell(Math.sin(a) * r, -Math.cos(a) * r, a, k); } };
/** A thing somebody uses, with where they stand or sit at it, as the shape has it: [what, x, z, turn]. */
const used = (shape, x, z, turn, at) => { put(shape, x, z, turn); const c = Math.cos(turn), s = Math.sin(turn); for (const [what, a, b, t] of at) places.push({ what, at: [x + a * c - b * s, z + a * s + b * c], turn: turn + t }); };
const bench = (x, z, turn) => used("bench", x, z, turn, [["seat", -0.5, -0.05, 0], ["seat", 0.5, -0.05, 0]]), arc = (x, z, turn) => used("arcseat", x, z, turn, [-0.5, -0.17, 0.17, 0.5].map((a) => ["seat", Math.sin(a) * 5.3, Math.cos(a) * 5.3 - 5, Math.PI + a + Math.PI]));
const stall = (x, z, turn, sort) => { used("stall", x, z, turn, [["counter", -0.8, -0.95, Math.PI], ["counter", 0.75, -0.95, Math.PI], ["behind", 0.7, 1.05, 0]]); put(`goods${sort}`, x, z, turn); light(x, 2.3, z, "#ffc880", 2.4); }, talk = (x, z, many, a0 = 0) => { for (let k = 0; k < many; k += 1) { const a = a0 + (k / many) * TURN; places.push({ what: "talk", at: [x + Math.sin(a) * 0.72, z - Math.cos(a) * 0.72], turn: a + Math.PI }); } };
/** A house or a gable, with what carries its balcony. */
const built = (shape, x, z, turn) => { put(shape, x, z, turn); const c = Math.cos(turn), s = Math.sin(turn); columnsOf(shape).forEach(([a, b], k) => put("pillar", x + a * c - b * s, z + a * s + b * c, turn + (k % 2) * Math.PI)); };
const lamp = (x, z, turn = 0) => { put("lamppost", x, z, turn); light(x, 3.6, z, "#ffc081", 3.4); }, tree = (x, z, k, tall = 1.2) => { put(`tree${k % 4}`, x, z, k * 1.7, tall, tall * (0.96 + 0.12 * Math.sin(k * 2.3)), -0.1); }, bed = (x, z, k, tall = 1.25) => { put(`garden${k % 2}`, x, z, k * 1.9); put(`tree${k % 4}`, x + Math.cos(k * 2.1) * 1.2, z + Math.sin(k * 2.1) * 1.2, k, tall, tall, 0.28); light(x, 1.1, z, "#ffd9a0", 1.8); };
const path = (...along) => ways.push({ shape: "path", long: 8.4, wide: 4.6, paved: true, walk: true, along: along.map(([x, z]) => [x, 0, z]) }), stroll = (wide, ...along) => ways.push({ wide, walk: true, along: along.map(([x, z]) => [x, 0, z]) });

// ---- The ice, and what is levelled in it. (Which is so many-th of these, `ground` and `grows` below ask by number.)
export const LANDING = [0, 212], DOORS = [0, R];
land.push({ shape: "downs", high: 60, wide: 1100 }, { shape: "ridges", high: 420, wide: 1500, some: 0.5 }, { shape: "plate", at: [0, 0], r: 520, y: 0.6, edge: 900 }, { shape: "rolling", high: 1.1, wide: 60 }, { shape: "blades", high: 9, wide: 62, long: 4, way: 0.5, some: 0.34, lean: 0.74 }, { shape: "crevasses", deep: 9, wide: 58, long: 8, way: 1.9, some: 0.46, half: 0.10 });
const TOWN = land.length; land.push({ shape: "plate", at: [0, 0], r: R + 7, y: -0.12, edge: 46, less: 8.5 });
land.push({ shape: "plate", at: [0, R + 34], half: [4, 30], turn: 0, y: -0.8, edge: 34 }, { shape: "plate", at: LANDING, r: SMALL.r + 2, y: -0.12, edge: 26 });
// The bed of the canal.
const NORTH = -64, SOUTH = 104, BRIDGE = 25; land.push({ shape: "plate", at: [0, (NORTH + SOUTH) / 2], half: [13.2, (SOUTH - NORTH) / 2 - 1], y: -5.6, edge: 1.2 });

// ---- The two streets. All of it is said for the west one, `off` metres from the middle of its bank towards the water; the east one is the same, turned round.
const BANK = 27, SIDES = [-1, 1], at = (side, off) => side * (BANK - off), looks = (side) => (side < 0 ? Math.PI / 2 : -Math.PI / 2), FRONT = -12;
for (const [k, side] of SIDES.entries()) ways.push({ shape: "bankwest", long: 40.4, wide: 24, paved: true, square: true, along: (k ? [NORTH - 4, 20, SOUTH + 4] : [SOUTH + 4, 20, NORTH - 4]).map((z) => [side * BANK, 0, z]) });
ways.push({ shape: "canal", long: 40.4, wide: 28, along: [[0, -1.75, SOUTH], [0, -1.75, 20], [0, -1.75, NORTH]] }); put("canalend", 0, SOUTH - 0.2, Math.PI); put("canalend", 0, NORTH + 0.2, 0);
for (const side of SIDES) { stroll(7, [at(side, -5.6), SOUTH], [at(side, -5.6), 20], [at(side, -5.6), NORTH]); stroll(3, [at(side, 10), SOUTH - 2], [at(side, 10), 62], [at(side, 10), BRIDGE]); stroll(3, [at(side, 10), BRIDGE], [at(side, 10), -20], [at(side, 10), NORTH + 2]); }
// Houses of two storeys with shops in them; in the middle a gap on both sides, where the bridge and the ways to the gardens are.
for (const side of SIDES) for (const [from, to] of [[SOUTH, 33], [17, NORTH + 10]]) ways.push({ wide: 23, paved: true, own: true, along: [[side * 50, 0, from], [side * 50, 0, (from + to) / 2], [side * 50, 0, to]] });
const HOUSES = [88, 68, 48, 2, -18, -38], KINDS = [["tea", 0, "#ffc98a"], ["medicine", 0, "#b8f0e4"], ["library", 3.05, "#ffc384"], ["glass", -2.95, "#9fe8e0"], ["garden", 0, "#e4efc4"], ["pearls", 3.05, "#ffdcb0"], ["music", -2.95, "#ffba7c"], ["shipyard", 0, "#9fdcf0"]], units = []; let nth = 0;
for (const side of SIDES) for (const [k, z] of HOUSES.entries()) {
  const x = at(side, FRONT), turn = looks(side); built(`house${(k + (side > 0 ? 1 : 0)) % 3}`, x, z, turn); put("rear", x, z, turn); const flip = (k + (side > 0 ? 1 : 0)) % 2; put(`roof${flip}`, x + (flip ? side * 22 : 0), z, turn + (flip ? Math.PI : 0), 1, 1, 10.32);
  for (const q of [0, 1]) { const [name, door, glow] = KINDS[(nth * 3 + (side > 0 ? 2 : 0)) % 8], a = z + side * (q ? -5 : 5); nth += 1; units.push([name, x, a, turn]); light(x + side * (q ? -2.6 : 3.4), q ? 4.6 : 4.2, a, glow, q ? 1.5 : 3.4, q ? 16 : 14); if (!q) places.push({ what: "door", at: [x + side * 1.5, a + side * door], turn: -turn }); }
  for (const d of [-1, 1]) if (!HOUSES.includes(z + d * 20)) { built(d * side < 0 ? "gable0" : "gable1", x, z, turn); light(x + side * 8, 7, z + d * 18, "#ffd9a0", 1.6, 8); }
}
// The long bed between promenade and water: shell shops in it, trees, lamps, benches; it leaves the way to the bridge open.
const open = (z) => Math.abs(z - BRIDGE) < 6, KIOSKS = { "-1": [[79, "shellfood"], [55, "shellvases"], [-9, "shelljewels"], [-37, "shellfood"]], 1: [[67, "shelljewels"], [43, "shellfood"], [3, "shellvases"], [-25, "shellfood"]] };
for (const side of SIDES) {
  const shops = KIOSKS[side], by = (z, far) => shops.some(([a]) => Math.abs(a - z) < far), there = (z) => z < SOUTH - 5 && z > NORTH + 5 && !open(z) && !by(z, 4), turn = side < 0 ? 0 : Math.PI;
  for (const [z, shape] of shops) { put(shape, at(side, 3.8), z, side < 0 ? Math.PI / 2 : -Math.PI / 2); light(at(side, -0.2), 2.2, z, "#ffc081", 3.4); talk(at(side, -1.6), z + 1.4, 2, z); }
  for (let z = SOUTH - 5, n = 0; z > NORTH; z -= 4, n += 1) { if (there(z)) put(`strip${(n * 5 + (side > 0 ? 1 : 0)) % 3}`, at(side, 5), z, turn + (n % 2 ? Math.PI : 0)); if (there(z) !== there(z + 4)) put("stripend", at(side, 5), z + 2); }
  for (let z = SOUTH - 9, n = 0; z > NORTH + 6; z -= 6.2, n += 1) { if (open(z)) continue; const free = !by(z, 5.4); if (n % 3 === 0 && free) { tree(at(side, 4.6), z, n + (side > 0 ? 2 : 0), 1.15 + 0.2 * Math.sin(n * 2)); light(at(side, 4.6), 0.9, z, "#ffd2a0", 1.8); } if (n % 3 === 1 && free) bench(at(side, 1.1), z, side < 0 ? -Math.PI / 2 : Math.PI / 2); if (n % 2 === 0) lamp(at(side, 1.6), z + 2.9, looks(side)); if (n % 3 === 2) talk(at(side, -5 - (n % 2) * 2), z, 2 + (n % 2), n); if (n % 4 === 1) places.push({ what: "view", at: [at(side, 11), z], turn: side < 0 ? Math.PI / 2 : -Math.PI / 2 }); }
  for (let z = SOUTH - 2; z > NORTH; z -= 4) if (Math.abs(z - BRIDGE) > 4.6) put("waterrail", at(side, 11.75), z, Math.PI / 2); put("waterrail", at(side, 11.75), BRIDGE - 5, Math.PI / 2);
  for (const [from, to] of [[SOUTH, BRIDGE], [BRIDGE, NORTH]]) for (let z = from - 4; z > to; z -= 8) put("shelf", side * 13, z, side < 0 ? 0 : Math.PI);
  for (const z of HOUSES) for (const d of [0, 10]) if (d === 0 || HOUSES.includes(z + 20)) put("planter", at(side, -10.3), z + d);
  light(at(side, 12), 0.5, 20, "#ffc880", 1.1, 160); light(at(side, -11), 1.2, 20, "#ffcf96", 0.7, 150);
}
put("bow", 0, BRIDGE); ways.push({ wide: 5, walk: true, paved: true, own: true, along: [[-SPAN - 4, 0, BRIDGE], ...Array.from({ length: 17 }, (_, k) => { const x = -SPAN + (k * SPAN) / 8; return [x, bowed(x), BRIDGE]; }), [SPAN + 4, 0, BRIDGE]] }); light(0, 3, BRIDGE, "#ffc880", 1.2, 6);
for (const [x, z, turn] of [[-5.4, 58, 0.06], [5.6, -14, 3.2], [-6.2, -44, 0.1]]) put("boat", x, z, turn, 1, 1, -1.75);

// ---- The place inside the door: the watch on one side, trees on both.
const DOOR = [0, 127]; floors.push({ name: "the door", at: DOOR, r: 20 }); put("hinge", 0, R); panes.push({ shell: GREAT, at: [0, 0] }); put("bigshell", 0, 0);
ways.push({ wide: 5, walk: true, paved: true, own: true, along: [[0, 0, R + 4], [0, 0, R - 2], [0, 0, 140]] }); put("watch", -9.5, 139, 2.6); light(-8.6, 3, 137.6, "#ffcf96", 3); places.push({ what: "talk", at: [-8.1, 136.4], turn: 0.4 }, { what: "talk", at: [-7.5, 135.1], turn: 3.5 });
for (const [x, z, k] of [[-13.5, 124, 2], [13.5, 124, 1], [11, 138, 0]]) bed(x, z, k, 1.35); for (const [x, z] of [[-6, 143], [6, 143], [-17, 133], [17, 133]]) lamp(x, z); arc(9.5, 116.5, 2.6); talk(4, 126, 3, 0.4); talk(-5, 119, 2, 1.4); light(0, 2.6, R - 4, "#ffc888", 3.6);

// ---- The hall at the end of the canal, and the market before it.
const HALL = [0, -98]; floors.push({ name: "the hall", at: HALL, r: 35 }); const COURT = [0, -107]; put("smallshell", ...COURT); panes.push({ shell: SMALL, at: COURT }); put("hinge", 0, COURT[1] + SMALL.r, 0, 1.12); light(0, 4, COURT[1] + SMALL.r + 4, "#ffc888", 4); light(0, 3, COURT[1] + SMALL.r, "#ffcf96", 3);
put("orrery", ...COURT); light(0, 5, COURT[1], "#ffe0b0", 3); round(8, 10, (x, z, a, k) => { if (k !== 4) stall(COURT[0] + x, COURT[1] + z, a + Math.PI, k % 3); }); round(6, 17.5, (x, z, a, k) => { if (k !== 3) { if (k % 2) arc(COURT[0] + x * 0.95, COURT[1] + z * 0.95, a + Math.PI); else bed(COURT[0] + x, COURT[1] + z, k + 1, 1.1); } }); talk(3, -101, 3); talk(-4.4, -112, 2, 1);
for (const [k, a] of [2.02, 2.42, 3.86, 4.26].entries()) stall(HALL[0] + Math.sin(a) * 27, HALL[1] - Math.cos(a) * 27, a + Math.PI, k % 3);
for (const [k, a] of [1.72, 4.56].entries()) bed(HALL[0] + Math.sin(a) * 28, HALL[1] - Math.cos(a) * 28, k + 1, 1.4); for (const a of [1.9, 2.72, 3.56, 4.38]) lamp(HALL[0] + Math.sin(a) * 31.5, HALL[1] - Math.cos(a) * 31.5); talk(-6, -76, 3); talk(9, -80, 2, 1); talk(-13, -79, 3, 2); talk(15, -80, 2, 0.6);

// ---- The garden, west; the beds the town eats from, east; ways to both, and homes round them.
const GARDEN = [-101, BRIDGE], FOOD = [101, BRIDGE]; for (const [name, [x, z]] of [["the garden", GARDEN], ["the beds", FOOD]]) floors.push({ name, at: [x, z], r: 24 });
path([-38, BRIDGE], [-58, BRIDGE], [-78, BRIDGE]); path([38, BRIDGE], [58, BRIDGE], [78, BRIDGE]); for (const s of SIDES) for (const x of [46, 70]) { lamp(s * x, BRIDGE - 3.2); lamp(s * (x + 6), BRIDGE + 3.2, Math.PI); }
put("pool", ...GARDEN, 0, 8, 1); light(GARDEN[0], 1.6, GARDEN[1], "#4fe0d8", 2.2); round(6, 14.5, (x, z, a, k) => { if (k !== 1) arc(GARDEN[0] + x, GARDEN[1] + z, a + Math.PI); }, 0.52); round(7, 20, (x, z, a, k) => bed(GARDEN[0] + x, GARDEN[1] + z, k + 1, 1.5), 1.05 + TURN / 14); for (const a of [0.6, 1.7, 2.8, 3.9, 5.0]) places.push({ what: "pool", at: [GARDEN[0] + Math.sin(a) * 9.2, GARDEN[1] - Math.cos(a) * 9.2], turn: a + Math.PI }); talk(GARDEN[0] + 17, GARDEN[1] + 2, 3);
for (let k = 0; k < 6; k += 1) for (const s of SIDES) { const x = FOOD[0] - 13.5 + k * 5.4, z = FOOD[1] + s * 8.2; put(`crop${(k + (s > 0 ? 1 : 0)) % 3}`, x, z, Math.PI / 2); light(x, 2.1, z, "#ffe0b0", 2.2, 9); if (k < 5) places.push({ what: "talk", at: [x + 1.5, z - 2], turn: -Math.PI / 2 }); } for (const s of SIDES) lamp(FOOD[0] - 19.5, FOOD[1] + s * 7); talk(FOOD[0] - 16.8, FOOD[1] + 1, 2);
// (Homes: shells with a round window or two, in their own green; each looks to the way that leads by.)
const HOMES = [[-84, 74, 2.0], [-100, 62, 2.3], [-112, -8, 0.9], [-97, -22, 0.7], [-82, -36, 1.0], [84, 74, -2.0], [100, 62, -2.3], [112, -8, -0.9], [97, -22, -0.7], [82, -36, -1.0], [-78, 92, 2.0], [78, 92, -2.0]];
for (const [k, [x, z, turn]] of HOMES.entries()) { put(`home${k % 3}`, x, z, turn, 6.2 + (k % 3) * 0.5, 6.6 + (k % 2)); const fx = x + Math.sin(turn) * 8, fz = z - Math.cos(turn) * 8; light(fx, 2.4, fz, "#ffc27a", 2.6); put("lantern", fx + 1.8, fz, 0); }
for (const s of SIDES) { path([s * 70, BRIDGE + 4], [s * 72, 60], [s * 69, 98]); path([s * 70, BRIDGE - 4], [s * 74, -14], [s * 68, -52], [s * 36, -84]); stroll(4, [s * 69, 98], [s * 40, 106], [s * 19, 121]); path([s * 66, 100], [s * 40, 108], [s * 19, 122]); for (const [x, z] of [[75, 44], [75.5, 78], [77, 0], [74.5, -38], [55, 101]]) lamp(s * x, z); }
// Trees on the grass, wherever nothing else is.
{ const lines = ways.filter((one) => one.paved || one.walk), off = (x, z) => Math.min(...lines.map(({ along, wide }) => Math.min(...along.slice(1).map(([bx, , bz], k) => { const [ax, , az] = along[k], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - ax - dx * t, z - az - dz * t) - wide / 2; }))), ...floors.map(({ at: [a, b], r }) => Math.hypot(x - a, z - b) - r));
  for (let k = 0, n = 0; k < 420 && n < 74; k += 1) { const a = k * 2.39996, r = 8 + 6.9 * Math.sqrt(k), x = Math.sin(a) * r * 1.0, z = -Math.cos(a) * r; if (r > R - 9 || off(x, z) < 2.6 || (Math.abs(x) < 66 && z < 108 && z > -72 && Math.abs(x) > 12 && !(Math.abs(z - BRIDGE) < 8)) || Math.abs(x) < 15 || marks.some(({ shape, at: [c, d] }) => (/^home|^hall/.test(shape) ? Math.hypot(c - x, d - z) < 10.5 : /^tree|^lamp/.test(shape) && Math.hypot(c - x, d - z) < 6.2))) continue; tree(x, z, k, 1.2 + 0.75 * hash(k, 3, SEED)); if (n % 4 === 0) { put("lantern", x + 1.6, z + 1.2); light(x + 1.2, 1.2, z + 1, "#ffd9a0", 1.8); } n += 1; } }

// ---- Where one lands, and the covered way over the ice.
for (let k = 0; k < 4; k += 1) put("icewalk", 0, R + 6 + k * 8); panes.push({ walk: [R + 1.8, R + 34.2] }); ways.push({ wide: 5, walk: true, paved: true, own: true, along: [[0, 0, R], [0, 0, R + 18], [0, 0, LANDING[1] - 16]] }); light(0, 2.6, R + 18, "#ffd9a8", 1.5, 32);
floors.push({ name: "the landing", at: LANDING, r: SMALL.r - 0.8 }); put("smallshell", ...LANDING, 0 + Math.PI); panes.push({ shell: SMALL, at: LANDING, turn: Math.PI }); put("pad", ...LANDING, 0, 6, 1); round(6, 16.5, (x, z, a, k) => { if (k !== 0) bed(LANDING[0] + x, LANDING[1] + z, k + 2, 1.05); }); round(6, 16.6, (x, z, a) => bench(LANDING[0] + x, LANDING[1] + z, a + Math.PI), TURN / 12); for (const s of SIDES) lamp(s * 4.6, LANDING[1] - 15.5); light(...[LANDING[0], 3, LANDING[1]], "#ffe0b8", 2.6); talk(5, LANDING[1] - 8, 2, 1);
export const SHIPS = [["ray", -48, 226, 0.9, 1.9], ["ray", 47, 222, -0.7, 2.2], ["ray", 14, 276, 0.2, 1.7]]; for (const [shape, x, z, turn, size] of SHIPS) { land.push({ shape: "plate", at: [x, z], r: 15, y: 0.2, edge: 16 }); put("pad", x, z, turn, 13, 1, 0.24); put(shape, x, z, turn, size, size, size * 0.31 + 0.7); light(x, 3, z, "#dff6f2", 2); }
// Where the frozen sea was pushed together, broken ice stands on edge: two long lines of it, one behind the town, one that passes the landing.
const trails = [[[-520, 70], [-300, 215], [-190, 262], [-95, 300], [10, 338], [160, 330], [420, 402]], [[-600, -250], [-280, -205], [-60, -232], [120, -205], [290, -140], [560, 20]]].flatMap((along, k) => [{ shape: "raft", kinds: 2, along, every: 7.5, loose: 6, size: [1.6, 5.2], sink: 0.12 }, { shape: "iceblock", kinds: 2, along, every: 3.4, loose: 9, size: [0.3, 1.7], sink: 0.3, bend: 8 + k }]);
// Other domes, far out on the ice: the same shell, smaller, with houses and towers under it.
export const OTHERS = [[-420, -190, 0.72, 2.2], [-250, -360, 0.42, 3.4], [380, -330, 0.6, 3.9], [330, 60, 0.36, 4.9], [-330, 140, 0.34, 1.3], [90, -620, 0.8, 3.2], [-760, -520, 0.9, 2.6], [820, -240, 0.8, 4.4]];
for (const [k, [x, z, size, turn]] of OTHERS.entries()) { land.push({ shape: "plate", at: [x, z], r: R * size + 4, y: 0.2, edge: 60 }); put("bigshell", x, z, turn, size, size); panes.push({ shell: GREAT, at: [x, z], turn, size }); put("hinge", x - Math.sin(turn) * R * size, z + Math.cos(turn) * R * size, turn, size * 1.2, size * 1.2); const many = Math.round(44 * size); for (let n = 0; n < many; n += 1) { const a = n * 2.4 + k, r = R * size * 0.74 * Math.sqrt((n + 0.5) / many), s = 3.4 + 2.4 * hash(n, k, SEED); put(n % 3 ? `home${n % 3}` : "garden0", x + Math.sin(a) * r, z - Math.cos(a) * r, a, n % 3 ? s : 2.4, n % 3 ? s * 1.5 : 2.4, 0.1); } }

// ---- Its sky: two small suns, a thin cold blue that is dark overhead. By night their stars, and light that hangs in veils over the ice.
const STARS = `float n_=0.;{vec3 q=floor(w*190.),f=fract(w*190.)-.5;n_=fract(sin(dot(q,vec3(12.9898,78.233,37.719)))*43758.5);c+=vec3(.80,.90,1.)*step(.9962,n_)*smoothstep(.34,.05,length(f))*smoothstep(.02,.3,w.y)*(.25+1.1*fract(n_*7919.))*MUCH;}`;
const DAY = `vec3 hangs(vec3 c,vec3 w){vec2 g=w.xz/(max(w.y,0.)+.12);float a=texture2D(grain,g*vec2(.020,.052)+seconds*.0002).r,b=texture2D(grain,g.yx*vec2(.11,.047)+.4).g;c=mix(c,rim*1.05+warm*.22,smoothstep(.52,.80,a*.7+b*.36)*smoothstep(.02,.16,w.y)*.42);${STARS.replace("MUCH", "smoothstep(.45,.95,w.y)*.35")}return c;}`;
const NIGHT = `vec3 hangs(vec3 c,vec3 w){${STARS.replace("MUCH", "1.3")}float y=max(w.y,0.),t=atan(w.x,-w.z);float f=texture2D(grain,vec2(t*.21+seconds*.0008,.31)).r+.35*(texture2D(grain,vec2(t*.83-seconds*.0013,.63)).g-.5),low=.10+.30*f,ray=.70+.42*texture2D(grain,vec2(t*3.1+seconds*.002,.17)).b;float v=smoothstep(low-.06,low+.03,y)*exp(-(y-low)*6.5)*ray*smoothstep(.40,.60,f+.10*sin(t*2.+1.));c+=mix(vec3(.05,.62,.50),vec3(.10,.24,.62),clamp((y-low)*3.2,0.,1.))*v*.36*exp(-(y-low)*1.5);return c;}`;
const night = { lamps: 1, top: "#050d1c", rim: "#163246", warm: "#0a2030", far: 2600, deep: 400, light: { colour: "#a8d4ee", strong: 4.6, dim: 0.15, from: [34, 330] }, suns: [{ from: [34, 330], colour: "#000000", wide: 0.0001 }], shade: ["#3a6684", "#1a3040", 0.80], clouds: null, hangs: NIGHT, film: { bright: 1.0, shine: 0.18 } };

const lit = { all: lights, over: [-165, -150, 165, 300], byDay: true };
export const GRAVITY = 0.27 * 9.81;
export default {
  ...liss, laid: "street/liss/pieces.bin", name: "Ismere", seed: SEED, base: 0.5, kit: "ismere", towns: undefined, sea: undefined, says: undefined, wears: undefined, art: undefined, skins: ["snow", "ice", "grass", "rock"], own: { look: "ice", colours: ["#2a7288", "#b4e2ea"], drift: "#ffffff", blows: [70, 0.35] }, land, trails, panes, lights: lit,
  sky: { top: "#2c5f9c", rim: "#c4d6e2", warm: "#ffd2a0", far: 5200, deep: 420, fall: 3.0, teal: [0.006, 0.12, 0.13], light: { colour: "#ffe6c8", strong: 4.4, from: [24, 214] }, suns: [{ from: [25, 216], colour: "#8fc4ff", wide: 0.020 }, { from: [22, 209], colour: "#a6ffc4", wide: 0.015 }], shade: ["#a9c8e6", "#a8b4b4", 1.0], clouds: null, hangs: DAY, wind: 0.15 },
  night, dusk: { ...duskOf({ way: 338, stars: 0.55 }), sea: undefined, wind: 0.15, top: "#29466f", rim: "#a3a5b8", warm: "#8a5236", shade: ["#b9b3b6", "#7a6e62", 0.66] }, folk: "street", sheets: [{ at: -1.75, over: [-60, NORTH - 20, 60, SOUTH + 30], water: [-12, NORTH, 12, SOUTH] }],
  insides: { folder: "space-age/made/inside/liss/", bright: 1.6, units, halls: [], homes: [], cars: [], quay: [1, 0], rooms: "rooms" },
  ground: [
    { skin: "snow", colours: ["#c4d4e0", "#f1f6fa"], wide: 70 }, { skin: "snow", colours: ["#a9c0d2", "#d2e1ec"], patch: [190, 0.50, 0.66], much: 0.7 },
    { skin: "ice", colours: ["#5aa2b4", "#a5d8e0"], patch: [170, 0.60, 0.66], flat: [0.22, 0.10], own: 1 }, { skin: "snow", colours: ["#dce8f0", "#f8fbfd"], patch: [90, 0.55, 0.66], flat: [0.2, 0.08], much: 0.9 }, { skin: "ice", colours: ["#1f7c98", "#8fd6e2"], steep: [0.16, 0.32], own: 0.9 },
    { skin: "grass", colours: ["#3f6a34", "#7fa04e"], wide: 26, where: [TOWN, "within"], own: 0 }, { skin: "grass", colours: ["#5f8a3c", "#a3b860"], patch: [15, 0.44, 0.62], much: 0.6, where: [TOWN, "within"], own: 0 },
  ],
  dyes: { ...liss.dyes, ice: ["#3f98ae", "#cfeef4"], top: ["#dfe9f0", "#fbfdfe"], stain: ["#3a7d92", "#7fb9c8"], frost: ["#dfeef4", "#ffffff"], leaf: ["#2c5a34", "#8fae5c"], grass: ["#3f6a34", "#93b45a"] },
  grows: [
    { net: "low", shape: "grass", every: 0.9, above: [-1, 0.2], size: [0.65, 1.1], clear: 0.5, where: [TOWN, "within"] }, { net: "low", shape: "flower", every: 1.9, above: [-1, 0.2], patch: [13, 0.44, 0.58], size: [0.8, 1.4], clear: 0.7, where: [TOWN, "within"] }, { net: "mid", shape: "fern", every: 3.4, above: [-1, 0.2], patch: [19, 0.46, 0.6], size: [0.6, 1.2], clear: 1.2, where: [TOWN, "within"] }, { net: "mid", shape: "bush", every: 5, above: [-1, 0.2], patch: [24, 0.48, 0.62], size: [0.6, 1.3], clear: 1.6, where: [TOWN, "within"] },
    { net: "tall", shape: "serac", kinds: 2, every: 74, above: [-900, 900], level: 0.45, patch: [240, 0.54, 0.64], size: [3, 11], sink: 0.08, chance: 0.7, clear: 6, not: [TOWN, "within"] }, { net: "tall", shape: "iceblock", kinds: 2, every: 23, above: [-900, 900], level: 0.6, patch: [110, 0.5, 0.62], size: [0.5, 2.6], sink: 0.3, chance: 0.6, clear: 3, not: [TOWN, "within"] }, { net: "mid", shape: "iceblock", kinds: 2, every: 6, above: [-900, 900], level: 0.8, patch: [40, 0.5, 0.64], size: [0.12, 0.6], sink: 0.3, chance: 0.6, clear: 1, not: [TOWN, "within"] },
  ],
  city: { foot: 0, reach: 1000, far: 1900, every: 400, least: 1e9, districts: [{ name: "Ismere", at: [0, 0], wide: 400, high: 1, shapes: [["home0", 1]] }], marks, floors, ways, lanes: [], places, gaps: [], near: { x: 0, z: 40, r: 210 } },
};
