/*! Open Historia — the cities of the great peoples: which picture each is, and where one comes in © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// By the people's name (runtime/space/age/greatCities.js). A city is fetched only as he goes in. `from`: where he comes in; `rings`: how far from the middle its people go about;
// `lit`: its lamps burn day and night (its `hourAt` changes what comes from above), else day and night are the clock's. `lights`: how much more of the light round them its people take, where it is dark. `spots`: where twos stand before the rings are filled, { x, z, and which way the two are apart: dx, dz }; `dark(city)`: how much its lamps shine, else all. `goes`: that two don't stand but go about. `within(x, z)`: how far its people go, where that is less than its floor; `home`: how far on from where he comes in those of the road go about, else 10. All of them lie round their middle, x east and z south.
import { beside, along } from "../walk/bough/plan.js";
import { along as bend, axis, LANDING, RING } from "../walk/hold/plan.js";

const NORTH = 0;
// Where people stand along the bough that is the street of the green Liss: two and two, by turns on its left and its right, from where he comes in to the court.
const BOUGH = [0.8, 0.68, 0.56, 0.42, 0.28, 0.14].map((t, n) => { const [x, z] = beside(t, n % 2 ? -3 : 3), [dx, dz] = along(t); return Object.freeze({ x, z, dx, dz }); });
// Two by two along the canyon of the Hurn: on the way up from the landing, round the ring where they fight, and down the street on both sides of the iron.
const CANYON = [[262, 5], [214, -6, true], ...[[Math.PI * 0.75, 25], [Math.PI * 1.35, 25]].map(([a, r]) => ({ x: axis(RING.z) + Math.sin(a) * r, z: RING.z - Math.cos(a) * r, dx: Math.cos(a), dz: Math.sin(a) })), [103, -4.6], [87, 4.6, true], [63, -4.6], [39, 4.6], [7, -4.6], [-17, 4.6, true], [-57, -4.6]].map((one) => { if (!Array.isArray(one)) return Object.freeze(one); const [z, off, goes = false] = one, a = bend(z); return Object.freeze({ x: axis(z) + off * Math.cos(a), z: z + off * Math.sin(a), dx: Math.sin(a), dz: -Math.cos(a), goes }); });
const two = (x, z, dx, dz, goes = false) => Object.freeze({ x, z, dx, dz, goes });
// The few of the Ouranth who are awake, on their avenue between the sleepers; and the Ordin, two and two on the middle of theirs, between the files of machines that march on both sides.
const AWAKE = [two(8, 1062, 1, 0), two(-9, 1022, 0, 1, true), two(7, 978, 0.6, 0.8)];
const KEPT = [-8, 7, -7, 8, -8, 7, -7, 8, -8, 7, -7].map((x, n) => two(x, 12 - n * 9, n % 2, 1 - (n % 2), n % 3 === 1));
export const STREETS = Object.freeze({
  kessari: Object.freeze({ made: async (how) => (await import("../walk/brass/scene.js")).createBrass(how), from: { x: 0, z: 95, turn: NORTH }, rings: [62, 33], lit: false }),
  naiun: Object.freeze({ made: async (how) => (await import("../walk/deep/scene.js")).createDeep(how), from: { x: 0, z: 100, turn: NORTH }, rings: [82.5, 34], lit: true, lights: 2.4 }),
  green: Object.freeze({ made: async (how) => { const town = (await import("../walk/bough/scene.js")).createGreen(how); await town.ready; return town; }, from: { x: -14.6, z: 137, turn: NORTH }, road: [[7, 1], [15, 3]], spots: BOUGH, rings: [27, 21], lit: true, lights: 3.4, dark: (town) => 0.4 + 0.6 * town.all.dusk.value }),
  velune: Object.freeze({ made: async (how) => (await import("../walk/dusk/scene.js")).createVelune(how), from: { x: 0, z: 118, turn: NORTH }, rings: [64, 26], lit: true }),
  // (Not on the very middle of the landing: from there, looking level, a corner of its floor lies in the plane of his eyes and can be drawn as flat stripes.)
  hurn: Object.freeze({ made: async (how) => { const { createHold, holdReady } = await import("../walk/hold/scene.js"); await holdReady(); return createHold(how); }, from: { x: axis(LANDING.z), z: LANDING.z - 1.3, turn: NORTH }, road: [[42, 2.2], [48, -4]], home: 46, spots: CANYON, rings: [], lit: false, within: (x, z) => z < 283 && z > -112 }),
  ouranth: Object.freeze({ made: async (how) => { const [{ createShell }, { marksReady }] = await Promise.all([import("../walk/shell/scene.js"), import("../walk/shell/marks.js")]); await marksReady(); return createShell(how); }, from: { x: 0, z: 1100, turn: NORTH }, spots: AWAKE, rings: [], lit: true, lights: 1.8, dark: () => 0 }),
  ordin: Object.freeze({ made: async (how) => { const [{ createKept }, { marksReady }] = await Promise.all([import("../walk/kept/scene.js"), import("../walk/kept/marks.js")]); await marksReady(); const city = createKept(how); await city.ready; return city; }, from: { x: 2, z: 33, turn: NORTH }, spots: KEPT, rings: [], lit: true, dark: () => 0, within: (x) => Math.abs(x) < 11.5 }),
});
// Two are on the road he comes in by: [how far on, how far beside its middle].
const ROAD = [[7, 1.8], [16, -2]];
/** Where each of `rows` begins: two on the road, the others by twos on each ring in turn, the nearest to where he comes in first. Two pairs of three stand and talk to each other (`other`: which of the rows), the third goes about, each its own way. Whoever `stands` has a place of their own already, and comes last. */
export const placed = (rows, { from, rings, spots = [], road: road_ = ROAD }) => rows.map((row, i) => {
  if (row.stands) return { ...row, stays: true }; const all = rows.findIndex(({ stands }) => stands), last = all < 0 ? rows.length : all, road = road_[i], n = i - road_.length; if (road) return { ...row, x: from.x + road[1], z: from.z - road[0], turn: i * 1.7 };
  const pair = Math.floor(n / 2), one = n % 2 ? 1 : -1, spot = spots[pair], two = pair - spots.length; if (spot) { const other = i - one; return { ...row, ...(!spot.goes && other < last ? { stays: true, other } : {}), x: spot.x + spot.dx * one * 0.7, z: spot.z + spot.dz * one * 0.7, turn: Math.atan2(-one * spot.dx, -one * spot.dz) }; }
  const k = Math.floor(two / rings.length), r = rings[two % rings.length], stays = two % 3 !== 2, a = Math.PI + (k % 2 ? 1 : -1) * (0.12 + k * 0.5) + (two % rings.length) * 0.2 + one * (stays ? 0.7 / r : 0.14);
  // (Each looks at the other: along the ring.)
  return { ...row, ...(stays && i + (n % 2 ? -1 : 1) < last ? { stays, other: i + (n % 2 ? -1 : 1) } : {}), x: Math.sin(a) * r, z: -Math.cos(a) * r, turn: Math.atan2(-one * Math.cos(a), -one * Math.sin(a)) };
});
/** Who has been fetched stands there with a body of its own; before that `body` is only the name of what is to be fetched. */
const stands = (row) => (row?.body && typeof row.body === "object" ? row.body : null);
/** Somebody turns to whom they talk to, once both are there. */
export const looksAt = (rows, row) => { const body = stands(row), to = stands(rows[row.other]); if (body) body.talks = to ? { x: to.x, z: to.z } : null; };
const RIM = 8;
/** How far its people go: as its row says, and whoever has a place of their own stays there (`rows`: placed's). */
export const reachOf = (streets, rows) => { const own = rows.filter(({ stands }) => stands); return (x, z) => !streets.within || streets.within(x, z) || own.some((one) => Math.hypot(one.x - x, one.z - z) < 1); };
/** Round which places its people go about, { domes, under(x, z): the nearest of them }: the road he comes in by, where twos stand, and, where it has rings, the middle and all round the wide one. */
export const homesOf = (streets) => {
  const [wide] = streets.rings, domes = [...(wide ? [{ x: 0, z: 0, open: [] }] : []), { x: streets.from.x, z: streets.from.z - (streets.home ?? 10), open: [] }, ...Array.from({ length: wide ? RIM : 0 }, (_, n) => { const a = Math.PI + (n / RIM) * Math.PI * 2; return { x: Math.sin(a) * wide, z: -Math.cos(a) * wide, open: [] }; }), ...(streets.spots || []).map(({ x, z }) => ({ x, z, open: [] }))], under = (x, z) => domes.reduce((best, one, n) => (Math.hypot(one.x - x, one.z - z) < Math.hypot(domes[best].x - x, domes[best].z - z) ? n : best), 0);
  return { domes, under };
};
/** What stands in the way, and the edge of the floor too: whoever would step off it is brought back towards `home(x, z)`. `within(x, z)`: how far they go, where that is less. Whoever asks doesn't say how high their feet are: they are on the ground there. */
export const onFloor = (solid, ground, home, within = () => true) => ({ ...solid, clear(x, z, r, y = Math.max(-1, ground(x, z)), ...more) {
  const how = [r, y, ...more], may = (px, pz) => ground(px, pz) > -1 && within(px, pz), to = solid.clear(x, z, ...how); if (may(to.x, to.z)) return to; const { x: hx, z: hz } = home(to.x, to.z), far = Math.hypot(hx - to.x, hz - to.z);
  for (let on = 0.25; on < far; on += 0.25) { const px = to.x + ((hx - to.x) / far) * on, pz = to.z + ((hz - to.z) / far) * on; if (may(px, pz)) return solid.clear(px, pz, ...how); } return { x: hx, z: hz };
} });
