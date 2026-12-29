/*! Open Historia — the cities of the great peoples: which picture each is, and where one comes in © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// By the people's name (runtime/space/age/greatCities.js). A city is fetched only as he goes in. `from`: where he comes in; `rings`: how far from the middle its people go about;
// `lit`: its lamps burn day and night (its `hourAt` changes what comes from above), else day and night are the clock's. `lights`: how much more of the light round them its people take, where it is dark. All of them lie round their middle, x east and z south.
const NORTH = 0;
export const STREETS = Object.freeze({
  kessari: Object.freeze({ made: async (how) => (await import("../walk/brass/scene.js")).createBrass(how), from: { x: 0, z: 95, turn: NORTH }, rings: [62, 30], lit: false }),
  naiun: Object.freeze({ made: async (how) => (await import("../walk/deep/scene.js")).createDeep(how), from: { x: 0, z: 100, turn: NORTH }, rings: [82.5, 34], lit: true, lights: 2.4 }),
  velune: Object.freeze({ made: async (how) => (await import("../walk/dusk/scene.js")).createVelune(how), from: { x: 0, z: 118, turn: NORTH }, rings: [64, 26], lit: true }),
});
// Two are on the road he comes in by: [how far on, how far beside its middle].
const ROAD = [[7, 1.8], [16, -2]];
/** Where each of `rows` begins: two on the road, the others by twos on each ring in turn, the nearest to where he comes in first. Two pairs of three stand and talk to each other (`other`: which of the rows), the third goes about, each its own way. */
export const placed = (rows, { from, rings }) => rows.map((row, i) => {
  const road = ROAD[i], n = i - ROAD.length; if (road) return { ...row, x: from.x + road[1], z: from.z - road[0], turn: i * 1.7 };
  const two = Math.floor(n / 2), one = n % 2 ? 1 : -1, k = Math.floor(two / rings.length), r = rings[two % rings.length], stays = two % 3 !== 2, a = Math.PI + (k % 2 ? 1 : -1) * (0.12 + k * 0.5) + (two % rings.length) * 0.2 + one * (stays ? 0.7 / r : 0.14);
  // (Each looks at the other: along the ring.)
  return { ...row, ...(stays && i + (n % 2 ? -1 : 1) < rows.length ? { stays, other: i + (n % 2 ? -1 : 1) } : {}), x: Math.sin(a) * r, z: -Math.cos(a) * r, turn: Math.atan2(-one * Math.cos(a), -one * Math.sin(a)) };
});
