/*! Open Historia — made worlds: where everything stands in the trial street of the Ordin © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. Metres. The street runs along z: to the north (-z) it goes on into the haze, to the south it opens into the square with the tree of light. West is the tram, east the armoury.
/** The street between its two walls, and how far one may walk in it. From `sight` on the walls stand `back` by so much, and one sees the city. */
export const STREET = Object.freeze({ west: -9.6, kerb: -4.95, east: 7.2, north: -58, mouth: 6, sight: -61, back: 15 });
/** The square, and the slab the tree floats over: [half as wide, half as deep, how high]. */
export const SQUARE = Object.freeze({ x: 34, z0: 6, z1: 82, gallery: 29, deck: 6.6 }), TREE = Object.freeze({ x: 0, z: 46, slab: [13, 9, 0.55], foot: 1.15 });
/** The tram: its middle, the front of its first car, how long a car is, where the doors of a car are (from its front), and half as wide as a door. */
export const TRAM = Object.freeze({ x: -6.75, z: -5.5, car: 13, cars: 3, half: 1.6, doors: [2.1, 8.9], door: 1.0 });
/** The armoury's window, its counter. */
export const ARMOURY = Object.freeze({ z0: -2, z1: -50, bay: 2.4, deep: 1.2, high: 4.9, counter: [-9.2, -15.2] });
/** Bridges over the street: [z, how high one walks on them, half as long]. */
export const BRIDGES = Object.freeze([[-47, 9.2, 8.4], [-88, 12.4, 26], [-140, 10.6, 26], [-215, 15, 30], [-310, 11, 30]]);
/** Roofs the rain doesn't come through: [x0, z0, x1, z1, how high]. */
export const ROOFS = Object.freeze([
  [TRAM.x - TRAM.half, TRAM.z - TRAM.car * TRAM.cars, TRAM.x + TRAM.half, TRAM.z, 3.4], [STREET.east - 1.5, ARMOURY.z1, 40, ARMOURY.z0, 5.1],
  [-60, SQUARE.z0, -SQUARE.gallery + 0.9, SQUARE.z1, SQUARE.deck], [SQUARE.gallery - 0.9, SQUARE.z0, 60, SQUARE.z1, SQUARE.deck], ...BRIDGES.slice(0, 3).map(([z, y]) => [STREET.west, z - 1.9, STREET.east, z + 1.9, y]),
]);
/** Where one stands best: [x, z, which way he looks (0 north), how far up]. */
export const PLACES = Object.freeze({ street: Object.freeze({ x: 0, z: -0.6, turn: -0.03, up: 0.055 }), tree: Object.freeze({ x: 0.4, z: 9.5, turn: Math.PI, up: 0.13 }), back: Object.freeze({ x: 0.4, z: -54, turn: Math.PI, up: 0.05 }) });
/** The way the soldiers go, over and over: out of the haze, round the tree, and back into it. */
export const ROUND = Object.freeze([[4.1, -175], [4.1, -120], [4.1, -60], [4.1, -20], [4.1, 4], [10, 20], [19, 34], [20.5, 48], [14, 63], [0, 67], [-14, 63], [-20.5, 48], [-19, 34], [-10, 20], [-1.9, 4], [-1.9, -20], [-1.9, -60], [-1.9, -120], [-1.9, -175]]);
