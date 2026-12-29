/*! Open Historia — the city the Ordin keep, from pole to pole: where everything stands © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One plan for a whole world: blocks of the same size, streets of the same width, and heights that go by one rule, so that the city looks the same from every crossing. Nothing here is left to chance. At the end of the avenue
// hangs the core, the great dark ball that thinks for all of them. Metres; x east, z south; turns from the north to the right. Pure.

/** A block with its street: how far to the next, how wide the block itself is, and half the avenue between the first two. */
export const PITCH = 126, BLOCK = 98, AVENUE = 33;
/** How far the blocks go on: to each side and to the north and south. Behind that there is only haze. */
export const MANY = Object.freeze({ side: 15, north: 30, south: 22 });
/** The core: where it hangs, how high its middle is and how big it is; nothing else stands within `free`. */
export const CORE = Object.freeze({ z: -1900, y: 640, r: 330, free: 560 });
/** The great tower at the other end of the avenue (spire.js), and how much ground is kept free round it. */
export const SPIRE = Object.freeze({ z: 8 * PITCH, free: 262 });
const twos = (n) => { let k = 0; while (n && n % 2 === 0) { n /= 2; k += 1; } return k; };
/** How important the block `i` from the avenue (1, 2, …) and `n` from the crossing (1, 2, …) is: one more for every time a number can be halved. */
export const rankOf = (i, n) => Math.min(5, twos(i) + twos(n) + (i === 1 && n % 4 === 2 ? 1 : 0));
const middle = (i) => AVENUE + BLOCK / 2 + (i - 1) * PITCH, blocks = (() => { const out = []; for (let n = -MANY.south; n <= MANY.north; n += 1) { if (!n) continue; for (let i = 1; i <= MANY.side; i += 1) for (const side of [-1, 1]) { const x = side * middle(i), z = -Math.sign(n) * (Math.abs(n) - 0.5) * PITCH; if (Math.hypot(x, z - CORE.z) > CORE.free && Math.hypot(x, z - SPIRE.z) > SPIRE.free) out.push({ x, z, i, n: Math.abs(n), side, rank: rankOf(i, Math.abs(n)) }); } } return out; })();
/** What stands on the blocks. `kind`: which of built.js KINDS, or an obelisk; `tall`: how high an obelisk is, against the others. */
export const STANDING = Object.freeze(blocks.flatMap(({ x, z, i, n, side, rank }) => {
  const turn = side > 0 ? -Math.PI / 2 : Math.PI / 2, put = (kind, dx, dz, tall = 1) => Object.freeze({ kind, x: x + dx * side, y: 5, z: z + dz, turn, tall }), pick = (i * 3 + n * 5) % 7;
  if (i === 1 && n % 4 === 2) return [put("obelisk", 6, 0, 0.92 + 0.12 * ((n >> 2) % 3))];
  if (rank >= 4) return [(i + n) % 2 ? put("obelisk", 0, 0, 1 + 0.12 * (rank - 4)) : put("split", 0, 0)];
  if (rank === 3) return [put(["split", "cross", "blade"][pick % 3], 0, 0), put("low", 30, -32), put("low", 30, 32)];
  if (rank === 2) return pick % 2 ? [put("blade", -18, 0), put("steps", 26, 22), put("low", 26, -26)] : [put("twin", 0, 0)];
  if (rank === 1) return [put(["steps", "cross", "twin", "steps"][pick % 4], -20, pick % 2 ? 20 : -20), put("shaft", 24, pick % 2 ? -24 : 24), put("low", -24, pick % 2 ? -28 : 28), put("low", 25, pick % 2 ? 26 : -26)];
  return [put("steps", -25, -24), put("low", -25, 25), put(pick % 3 ? "shaft" : "drums", 25, 25), put("low", 24, -25)];
}));
export const BLOCKS = Object.freeze(blocks.map(({ x, z }) => Object.freeze({ x, z, turn: 0 })));
/** The raised roads: along the avenue on both sides, from one z to the other, and over every fourth street across it. */
export const ROADS = Object.freeze({ x: 23.5, y: 21, wide: 4.6, from: 6 * PITCH, to: -11 * PITCH, across: Object.freeze([-6, -2, 2, 6, 10, 14].map((k) => -k * PITCH)), high: 34 });
/** What flies, in lines: { x, or z for those across the avenue, y: how high, by: how far apart, way: 1 north or east, -1 back }. All go on at one speed, `FAST` metres a second. */
export const LINES = Object.freeze([[-9, 46, 34, 1], [9, 46, 34, -1], [-9, 92, 34, 1], [9, 92, 34, -1], [0, 150, 68, 1]].map(([x, y, by, way]) => Object.freeze({ x, y, by, way, from: 910, long: 2550 })).concat([4, 0, -4, -8, -12].flatMap((k) => [1, -1].map((way) => Object.freeze({ z: k * PITCH - 6 * way, y: 66, by: 42, way, from: 1200, long: 2400 }))))), FAST = 24;
/** The machines on the avenue: companies of sixteen on each side, `by` metres from one to the next, in two files, one step apart; they go north on the west side and south on the east side, out of the great tower and into the core. */
export const MARCH = Object.freeze({ files: Object.freeze([13.5, 16.5]), deep: 8, step: 2.6, by: 63, from: 918, to: -1728 });
export const groundOf = () => 0, EDGE = 640;
