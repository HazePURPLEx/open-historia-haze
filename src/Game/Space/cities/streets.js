/*! Open Historia — the cities of the great peoples: which picture each is, and where one comes in © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// By the people's name (runtime/space/age/greatCities.js). A city is fetched only as he goes in. `from`: where he comes in; `rings`: how far from the middle its people go about;
// `lit`: its lamps burn day and night (its `hourAt` changes what comes from above), else day and night are the clock's. All of them lie round their middle, x east and z south.
const NORTH = 0;
export const STREETS = Object.freeze({
  kessari: Object.freeze({ made: async (how) => (await import("../walk/brass/scene.js")).createBrass(how), from: { x: 0, z: 95, turn: NORTH }, rings: [62, 30], lit: false }),
  naiun: Object.freeze({ made: async (how) => (await import("../walk/deep/scene.js")).createDeep(how), from: { x: 0, z: 100, turn: NORTH }, rings: [82.5, 34], lit: true }),
  velune: Object.freeze({ made: async (how) => (await import("../walk/dusk/scene.js")).createVelune(how), from: { x: 0, z: 118, turn: NORTH }, rings: [64, 26], lit: true }),
});
// Two are on the road he comes in by: [how far on, how far beside its middle].
const ROAD = [[7, 1.8], [16, -2]];
/** Where each of `rows` begins: two on the road, the others by turns on each ring, the nearest to where he comes in first. */
export const placed = (rows, { from, rings }) => rows.map((row, i) => { const road = ROAD[i], n = i - ROAD.length; if (road) return { ...row, x: from.x + road[1], z: from.z - road[0], turn: i * 1.7 }; const k = Math.floor(n / rings.length), a = Math.PI + (k % 2 ? 1 : -1) * (0.12 + k * 0.42) + (n % rings.length) * 0.2, r = rings[n % rings.length]; return { ...row, x: Math.sin(a) * r, z: -Math.cos(a) * r, turn: n * 1.7 }; });
