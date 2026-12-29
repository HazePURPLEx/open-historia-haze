/*! Open Historia — the city the Ordin keep, from pole to pole: where everything stands © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One plan for a whole world: squares of the same size, streets of the same width, and heights that go by one rule. Every light is on and every street is swept, for builders who never came back. Nothing here is left to chance.
// Metres; x east, z south; turns from the north to the right. Pure.

/** A square with its street: how far to the next, how wide the square itself is, and half the avenue between the first two. */
export const PITCH = 144, SQUARE = 108, AVENUE = 36;
/** Half as wide as the water in the avenue's middle; it lies between two cross streets, and is as long as a square. */
export const WATER = 12;
/** How far the squares go on: to each side and to the north and south, in squares. Behind that there is only haze. */
export const MANY = Object.freeze({ side: 26, north: 56, south: 5 });
export const HEIGHTS = Object.freeze([74, 122, 186, 270, 372, 490]);
const twos = (n) => { let k = 0; while (n && n % 2 === 0) { n /= 2; k += 1; } return k; };
/** What stands on the square `i` from the avenue (1, 2, …) and `n` from the crossing (1, 2, …): 0 to 5 a tower of that height, "wood" or "water". A height rises by one for every time a number can be halved, so the pattern is the same from every crossing. */
export const standsAt = (i, n) => (n % 8 === 4 && i % 2 === 1 ? "wood" : n % 8 === 0 && i % 4 === 0 ? "water" : Math.min(HEIGHTS.length - 1, twos(i) + twos(n)));
export const SQUARES = Object.freeze((() => { const out = []; for (let n = -MANY.south; n <= MANY.north; n += 1) { if (!n) continue; const z = -Math.sign(n) * (Math.abs(n) - 0.5) * PITCH; for (let i = 1; i <= MANY.side; i += 1) for (const side of [-1, 1]) out.push(Object.freeze({ what: standsAt(i, Math.abs(n)), x: side * (AVENUE + SQUARE / 2 + (i - 1) * PITCH), z, turn: 0 })); } return out; })());
const along = (by, from, to) => Array.from({ length: Math.floor((from - to) / by) + 1 }, (_, n) => from - n * by);
/** The lamps along the water, and the machines at their posts between them, face to face over it. */
export const LAMPS = Object.freeze(along(18, 279, -2200).flatMap((z) => [-1, 1].map((side) => Object.freeze({ x: side * 15, z, turn: side < 0 ? Math.PI / 2 : -Math.PI / 2 }))));
export const POSTS = Object.freeze(along(36, 288, -720).flatMap((z) => [-1, 1].map((side) => Object.freeze({ x: side * 17, z, turn: side < 0 ? Math.PI / 2 : -Math.PI / 2 }))));
/** Whether a place lies in the water. */
export const inWater = (x, z) => { const t = (((z % PITCH) + PITCH) % PITCH); return Math.abs(x) < WATER && t > (PITCH - SQUARE) / 2 && t < (PITCH + SQUARE) / 2; };
export const groundOf = () => 0, EDGE = 640;
