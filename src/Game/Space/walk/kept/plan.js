/*! Open Historia — the city the Ordin keep, from pole to pole: where everything stands © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One plan for a whole world: blocks of the same size, streets of the same width, and heights that go by one rule, so that the city looks the same from every crossing. Nothing here is left to chance. At the end of the avenue
// hangs the core, the great dark ball that thinks for all of them. Metres; x east, z south; turns from the north to the right. Pure.

/** A block with its street: how far to the next, how wide the block itself is, and half the avenue between the first two. */
export const PITCH = 126, BLOCK = 98, AVENUE = 33;
/** How far the blocks go on: to each side and to the north and south. Behind that there is only haze. */
export const MANY = Object.freeze({ side: 15, north: 30, south: 5 });
/** The core: where it hangs, how high its middle is and how big it is; nothing else stands within `free`. */
export const CORE = Object.freeze({ z: -1900, y: 640, r: 330, free: 560 });
const twos = (n) => { let k = 0; while (n && n % 2 === 0) { n /= 2; k += 1; } return k; };
/** How important the block `i` from the avenue (1, 2, …) and `n` from the crossing (1, 2, …) is: one more for every time a number can be halved. */
export const rankOf = (i, n) => Math.min(5, twos(i) + twos(n) + (i === 1 && n % 4 === 2 ? 1 : 0));
const middle = (i) => AVENUE + BLOCK / 2 + (i - 1) * PITCH, blocks = (() => { const out = []; for (let n = -MANY.south; n <= MANY.north; n += 1) { if (!n) continue; for (let i = 1; i <= MANY.side; i += 1) for (const side of [-1, 1]) { const x = side * middle(i), z = -Math.sign(n) * (Math.abs(n) - 0.5) * PITCH; if (Math.hypot(x, z - CORE.z) > CORE.free) out.push({ x, z, i, n: Math.abs(n), side, rank: rankOf(i, Math.abs(n)) }); } } return out; })();
/** What stands on the blocks. `kind`: which of built.js KINDS; `tall`: how much of its full height it has. */
export const STANDING = Object.freeze(blocks.flatMap(({ x, z, i, n, side, rank }) => {
  const turn = side > 0 ? -Math.PI / 2 : Math.PI / 2, put = (kind, dx, dz, tall, t = turn) => Object.freeze({ kind, x: x + dx * side, y: 5, z: z + dz, turn: t, tall }), pick = (i * 3 + n * 5) % 7, up = 1 + 0.06 * ((i * 5 + n * 3) % 5);
  if (i === 1 && n % 4 === 2) return [put("obelisk", 6, 0, 0.92 + 0.12 * ((n >> 2) % 3))];
  if (rank >= 4) return [put((i + n) % 2 ? "obelisk" : "split", 0, 0, 1 + 0.12 * (rank - 4))]; if (rank === 3) return [put(["split", "cross", "blade"][pick % 3], 0, 0, 0.86 * up), put("low", 30, -32, 1), put("low", 30, 32, 0.8)];
  if (rank === 2) return pick % 2 ? [put("blade", -18, 0, 0.72 * up), put("steps", 26, 22, 0.8), put("low", 26, -26, 1.2)] : [put("twin", 0, 0, 0.8 * up)];
  if (rank === 1) return [put(["steps", "cross", "twin", "steps"][pick % 4], -20, pick % 2 ? 20 : -20, 0.62 * up), put("shaft", 24, pick % 2 ? -24 : 24, 0.9 * up), put("low", -24, pick % 2 ? -28 : 28, 1.1), put("low", 25, pick % 2 ? 26 : -26, 0.75)];
  return [put("steps", -25, -24, 0.42 * up), put("low", -25, 25, 0.9 + 0.1 * (pick % 4)), put(pick % 3 ? "shaft" : "drums", 25, 25, pick % 3 ? 0.62 * up : 1), put("low", 24, -25, 1.5 - 0.15 * (pick % 3))];
}));
export const BLOCKS = Object.freeze(blocks.map(({ x, z }) => Object.freeze({ x, z, turn: 0 })));
/** The raised roads: along the avenue on both sides, and over every fourth street across it. */
export const ROADS = Object.freeze({ x: 23.5, y: 21, wide: 4.6, across: Object.freeze([-6, -2, 2, 6, 10, 14].map((k) => -k * PITCH)), high: 34 });
/** What flies, in lines: [x or null, z or null, height, spacing, direction]. */
export const LINES = Object.freeze([[-9, null, 46, 34, 1], [9, null, 46, 34, -1], [-9, null, 92, 34, 1], [9, null, 92, 34, -1], [0, null, 150, 68, 1], ...[0, -4, -8, -12].flatMap((k) => [[null, k * PITCH - 6, 66, 42, 1], [null, k * PITCH + 6, 66, 42, -1]])]);
/** The machines on the avenue: in two files on each side, one step apart, up on one side and down on the other. */
export const FILES = Object.freeze(Array.from({ length: 9 }, (_, n) => 90 - n * 63).flatMap((from) => [-1, 1].flatMap((side) => [13.5, 16.5].flatMap((x) => Array.from({ length: 8 }, (_, n) => Object.freeze({ x: side * x, y: 0, z: from - n * 2.6, turn: side < 0 ? 0 : Math.PI }))))));
export const groundOf = () => 0, EDGE = 640;
