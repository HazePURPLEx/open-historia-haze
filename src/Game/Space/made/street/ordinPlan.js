/*! Open Historia — made worlds: where everything stands in the trial street of the Ordin © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. Metres. The street runs along z: to the north (-z) it goes on into the haze, to the south it opens into the square with the tree of light. West is the tram, east the armoury.
/** The street between its two walls, and how far one may walk in it. From `sight` on the walls stand `back` by so much, and one sees the city. */
export const STREET = Object.freeze({ west: -9.6, kerb: -4.95, east: 5.6, north: -58, mouth: 6, sight: -61, back: 15 });
/** The square, and the slab the tree floats over: [half as wide, half as deep, how high]. */
export const SQUARE = Object.freeze({ x: 34, z0: 6, z1: 82, gallery: 29, deck: 6.6 }), TREE = Object.freeze({ x: 0, z: 46, slab: [13, 9, 0.55], foot: 1.0 });
/** The tram: its middle, where its first car begins (the nose goes `nose` farther), how long a car is, where the doors of a car are (from its front), half as wide as a door, half as wide and as high as the car. */
export const TRAM = Object.freeze({ x: -6.75, z: -3.6, nose: 2.9, car: 13, cars: 3, half: 1.75, high: 4.0, doors: [2.3, 9.1], door: 1.0 });
/** The armoury's window: from where to where, how wide one bay is, how deep, from how high to how high; its counter, and how far that comes out: [from, to]. */
export const ARMOURY = Object.freeze({ z0: -2, z1: -50, bay: 2.4, deep: 2.1, low: 0.78, high: 5.0, counter: [-7.4, -13.4], out: [-2.05, -1.2] });
/** Bridges over the street: [z, how high one walks on them, half as long]. */
export const BRIDGES = Object.freeze([[-47, 9.2, 7.6], [-88, 12.4, 26], [-140.6, 10.6, 26], [-215, 15, 30], [-310, 11, 30]]);
/** Roofs the rain doesn't come through: [x0, z0, x1, z1, how high]. */
export const ROOFS = Object.freeze([
  [TRAM.x - TRAM.half + 0.05, TRAM.z - TRAM.car * TRAM.cars, TRAM.x + TRAM.half - 0.02, TRAM.z, TRAM.high - 0.1], [STREET.east - 1.5, ARMOURY.z1 - 4, 40, 6, 5.1],
  [-60, SQUARE.z0, -SQUARE.gallery + 0.9, SQUARE.z1, SQUARE.deck - 0.1], [SQUARE.gallery - 0.9, SQUARE.z0, 60, SQUARE.z1, SQUARE.deck - 0.1], ...BRIDGES.slice(0, 3).map(([z, y]) => [STREET.west, z - 1.9, STREET.east, z + 1.9, y - 0.2]),
]);
/** Where one stands best: [x, z, which way he looks (0 north), how far up]. */
export const PLACES = Object.freeze({ street: Object.freeze({ x: -1.9, z: 1.1, turn: 0.10, up: 0.045 }), tree: Object.freeze({ x: 0.4, z: 9.5, turn: Math.PI, up: 0.13 }), back: Object.freeze({ x: 0.4, z: -54, turn: Math.PI, up: 0.05 }) });
/** The way the soldiers go, over and over: out of the haze, round the tree, and back into it. */
export const ROUND = Object.freeze([[1.05, -175], [1.05, -120], [1.05, -60], [1.05, -20], [1.05, 4], [9, 20], [19, 34], [20.5, 48], [14, 63], [0, 67], [-14, 63], [-20.5, 48], [-19, 34], [-9, 20], [-1.1, 4], [-1.1, -20], [-1.1, -60], [-1.1, -120], [-1.1, -175]]);
const TREEWARD = (x, z) => Math.atan2(TREE.x - x, TREE.z - z);
/** Who stands where: [body, x, z, which way he looks (0: to +z), how high]. Bodies: ordinFolk.js `BODIES`. */
export const STANDING = Object.freeze([
  // In the square, in twos and threes, all of them turned to the tree.
  ...[["host", 2.5, 12.6], ["keeper", -3.0, 14.0], ["bearer", 7.4, 26.2], ["keeper", 6.3, 26.9], ["host", -7.6, 27.4], ["keeper", -8.8, 27.0], ["keeper", 11.9, 31.4], ["host", 12.9, 32.0], ["host", -12.4, 31.8], ["bearer", -13.4, 32.7], ["keeper", 3.6, 33.6], ["host", -4.6, 33.9], ["keeper", 16.3, 41.5], ["host", 16.4, 42.7], ["host", -16.2, 40.2], ["keeper", -16.5, 51.4], ["bearer", 15.6, 52.6], ["keeper", -11.5, 59.3], ["host", -10.4, 59.9], ["host", 3.2, 60.2], ["keeper", 9.8, 59.6], ["host", -26.6, 22.4], ["keeper", -26.9, 23.5], ["keeper", 27.0, 46.3], ["host", 26.8, 47.4], ["bearer", 26.7, 31.2]].map(([who, x, z]) => [who, x, z, TREEWARD(x, z), 0]),
  // Above on the galleries, at the rail.
  ...[["keeper", 1, 18.6], ["keeper", 1, 19.5], ["host", 1, 20.3], ["host", 1, 34.4], ["keeper", 1, 35.3], ["keeper", 1, 51.0], ["keeper", -1, 17.1], ["host", -1, 18.0], ["keeper", -1, 26.4], ["host", -1, 27.2], ["keeper", -1, 28.1], ["host", -1, 43.5], ["keeper", -1, 57.2], ["host", -1, 58.1]].map(([who, s, z]) => [who, s * (SQUARE.gallery + 0.42), z, TREEWARD(s * SQUARE.gallery, z), SQUARE.deck]),
  // On the bridges.
  ...BRIDGES.slice(0, 3).flatMap(([z, y, half], k) => [["keeper", -0.62, 0.1], ["host", -0.52, -0.2], ["keeper", 0.05, 0.3], ["keeper", 0.42, -0.1], ["host", 0.53, 0.2]].map(([who, at, turn]) => [who, (STREET.west + STREET.east) / 2 + at * half * (k ? 0.55 : 0.9), z + 1.42, turn, y])),
  // In the tram, and behind the counter.
  ["keeper", TRAM.x + 0.92, TRAM.z - 2.75, -2.6, 0.006], ["host", TRAM.x - 0.02, TRAM.z - 8.35, 1.2, 0.006], ["keeper", TRAM.x + 0.1, TRAM.z - 16.1, -1.9, 0.006], ["host", TRAM.x + 0.65, TRAM.z - 22.6, 2.9, 0.006], ["keeper", TRAM.x, TRAM.z - 30.2, 0.4, 0.006], ["clerk", STREET.east - 0.66, (ARMOURY.counter[0] + ARMOURY.counter[1]) / 2 - 1.45, -Math.PI / 2, 0],
]);
/** The ways of those who walk, over and over: [way, [[body, where on it (0 to 1)], …]]. Far apart, and nobody hurries. */
export const WALKS = Object.freeze([
  [[[-3.9, -175], [-3.9, -120], [-3.9, -60], [-3.9, -20], [-3.9, -7], [-4.1, 1], [-6.6, 6.6], [-12, 13], [-24.6, 25], [-25.4, 48], [-24.8, 70], [-23.9, 71.5], [-23.0, 70], [-23.2, 48], [-22.2, 28], [-10.4, 16.0], [-5.0, 9.0], [-2.85, 2], [-2.75, -7], [-2.75, -20], [-2.75, -60], [-2.75, -120], [-2.75, -175]], [["host", 0.3135], ["host", 0.301], ["keeper", 0.283], ["host", 0.262], ["keeper", 0.235], ["host", 0.205], ["keeper", 0.16], ["host", 0.405], ["keeper", 0.47], ["host", 0.53], ["keeper", 0.60], ["host", 0.645], ["keeper", 0.700], ["host", 0.722], ["keeper", 0.748], ["host", 0.775], ["keeper", 0.81], ["host", 0.87], ["keeper", 0.93], ["host", 0.05]]],
  [[[24.9, 16], [25.2, 40], [25.4, 64], [25.1, 69.4], [23.7, 71.4], [22.3, 69.4], [22.1, 64], [23.0, 46], [22.6, 30], [22.9, 16], [23.9, 13.8]], [["keeper", 0.08], ["host", 0.27], ["keeper", 0.52], ["host", 0.74], ["host", 0.785]]],
]);
