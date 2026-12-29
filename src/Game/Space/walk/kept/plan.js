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
/** How high the blocks lie over the streets, and the steps up to each in the middle of its front: half as wide, how long, how many. */
export const TERRACE = 5, STAIR = Object.freeze({ wide: 7, long: 7, many: 14 });
/** The niches in the front of the blocks along the avenue, on each side of the steps: the first from the middle, how far to the next, how many; how deep, half as wide, and from `sill` to `high`. */
export const NICHES = Object.freeze({ from: 12, by: 4.1, many: 8, deep: 2.6, wide: 1.35, sill: 0.35, high: 3.9 });
/** The hall in the great tower, from the tower's middle: half as wide, how high, where its four arms begin (`wall`) and where the shaft does (`well`), how high that goes (`up`); and the niches in its walls. */
export const HALL = Object.freeze({ half: 18.4, high: 34, wall: 82.3, well: 30, up: 300, by: 3.4, tall: 4.3, many: 14, levels: 7, deep: 2.4, wide: 1.2 });
const twos = (n) => { let k = 0; while (n && n % 2 === 0) { n /= 2; k += 1; } return k; };
/** How important the block `i` from the avenue (1, 2, …) and `n` from the crossing (1, 2, …) is: one more for every time a number can be halved. */
export const rankOf = (i, n) => Math.min(5, twos(i) + twos(n) + (i === 1 && n % 4 === 2 ? 1 : 0));
const middle = (i) => AVENUE + BLOCK / 2 + (i - 1) * PITCH, blocks = (() => { const out = []; for (let n = -MANY.south; n <= MANY.north; n += 1) { if (!n) continue; for (let i = 1; i <= MANY.side; i += 1) for (const side of [-1, 1]) { const x = side * middle(i), z = -Math.sign(n) * (Math.abs(n) - 0.5) * PITCH; if (Math.hypot(x, z - CORE.z) > CORE.free && Math.hypot(x, z - SPIRE.z) > SPIRE.free) out.push({ x, z, i, n: Math.abs(n), side, rank: rankOf(i, Math.abs(n)) }); } } return out; })();
/** How far the foot of each building reaches from its middle: to both sides, to the front, to the back (measured from built.js); and how far from the edge of its block it stays, so that nothing hangs over the street and one can walk round it. */
const FOOT = Object.freeze({ split: [36, 27.9, 26], cross: [36, 38.9, 36], blade: [34, 20.4, 19], steps: [23, 23.5, 21], twin: [42, 25.9, 17], shaft: [13, 12, 11], low: [22.5, 22.5, 19], drums: [19.5, 18.5, 22.5] }), WITHIN = BLOCK / 2 - 1.6, inside = (v, least, most) => Math.max(least, Math.min(most, v));
/** What stands on the blocks. `kind`: which of built.js KINDS, or an obelisk; `tall`: how high an obelisk is, against the others. */
export const STANDING = Object.freeze(blocks.flatMap(({ x, z, i, n, side, rank }) => {
  const turn = side > 0 ? -Math.PI / 2 : Math.PI / 2, put = (kind, dx, dz, tall = 1) => { const [w, front, back] = FOOT[kind] || [0, 0, 0]; return Object.freeze({ kind, x: x + inside(dx, front - WITHIN, WITHIN - back) * side, y: 5, z: z + inside(dz, w - WITHIN, WITHIN - w), turn, tall }); }, pick = (i * 3 + n * 5) % 7;
  if (i === 1 && n % 4 === 2) return [put("obelisk", 6, 0, 0.92 + 0.12 * ((n >> 2) % 3))];
  if (rank >= 4) return [(i + n) % 2 ? put("obelisk", 0, 0, 1 + 0.12 * (rank - 4)) : put("split", 0, 0)];
  if (rank === 3) return [put(["split", "cross", "blade"][pick % 3], 0, 0), put("low", 30, -32), put("low", 30, 32)];
  if (rank === 2) return pick % 2 ? [put("blade", -18, 0), put("steps", 26, 22), put("low", 26, -26)] : [put("twin", 0, 0)];
  if (rank === 1) return [put(["steps", "cross", "twin", "steps"][pick % 4], -20, pick % 2 ? 20 : -20), put("shaft", 24, pick % 2 ? -24 : 24), put("low", -24, pick % 2 ? -28 : 28), put("low", 25, pick % 2 ? 26 : -26)];
  return [put("steps", -25, -24), put("low", -25, 25), put(pick % 3 ? "shaft" : "drums", 25, 25), put("low", 24, -25)];
}));
export const BLOCKS = Object.freeze(blocks.map(({ x, z, i, side }) => Object.freeze({ x, z, i, turn: side > 0 ? -Math.PI / 2 : Math.PI / 2 })));
/** The raised roads: along the avenue on both sides, from one z to the other, and over every fourth street across it. */
export const ROADS = Object.freeze({ x: 23.5, y: 21, wide: 4.6, by: 42, from: 6 * PITCH, to: -11 * PITCH, across: Object.freeze([-6, -2, 2, 6, 10, 14].map((k) => -k * PITCH)), high: 34 });
/** What flies, in lines: { x, or z for those across the avenue, y: how high, by: how far apart, way: 1 north or east, -1 back }. All go on at one speed, `FAST` metres a second. */
export const LINES = Object.freeze([[-9, 46, 34, 1], [9, 46, 34, -1], [-9, 92, 34, 1], [9, 92, 34, -1], [0, 150, 68, 1]].map(([x, y, by, way]) => Object.freeze({ x, y, by, way, from: 910, long: 2550 })).concat([4, 0, -4, -8, -12].flatMap((k) => [1, -1].map((way) => Object.freeze({ z: k * PITCH - 6 * way, y: 66, by: 42, way, from: 1200, long: 2400 }))))), FAST = 24;
/** The machines that wait in the niches along the avenue: { x, y, z, turn }, looking out over it. */
export const WAITING = Object.freeze(blocks.filter(({ i }) => i === 1).flatMap(({ x, z, side }) => Array.from({ length: NICHES.many }, (_, k) => NICHES.from + k * NICHES.by).flatMap((u) => [-u, u]).map((u) => Object.freeze({ x: x - side * (BLOCK / 2 - NICHES.deep * 0.5), y: NICHES.sill, z: z + u, turn: -side * Math.PI / 2 }))));
/** The machines on the avenue: companies of sixteen on each side, `by` metres from one to the next, in two files, one step apart; they go north on the west side and south on the east side, out of the great tower and into the core. */
export const MARCH = Object.freeze({ files: Object.freeze([13.5, 16.5]), deep: 8, step: 2.6, by: 63, from: SPIRE.z + HALL.wall - 1, to: -1731 });
const lots = new Set(blocks.map(({ i, side, z }) => `${side * i},${Math.round(z / PITCH - 0.5)}`));
/** The block round a place, or null in the street: { x, z: its middle, side, u: along its front from the middle, d: how far before its middle }. */
export const lotAt = (x, z) => { const side = x < 0 ? -1 : 1, i = Math.round((Math.abs(x) - AVENUE - BLOCK / 2) / PITCH) + 1, n = Math.round(z / PITCH - 0.5); return i > 0 && lots.has(`${side * i},${n}`) ? { x: side * middle(i), z: (n + 0.5) * PITCH, i, side, u: z - (n + 0.5) * PITCH, d: middle(i) - Math.abs(x) } : null; };
/** How high it is there: the streets are level, the blocks lie higher, and steps lead up to each. */
export const groundOf = (x, z) => { const lot = lotAt(x, z); if (!lot) return 0; const u = Math.abs(lot.u), h = BLOCK / 2, { wide, long } = STAIR; if (u < h && Math.abs(lot.d) < h && u + Math.abs(lot.d) < h * 2 - 6) return TERRACE; return u < wide && lot.d >= h && lot.d < h + long ? TERRACE * (1 - (lot.d - h) / long) : 0; };
/** How far one can walk from the crossing: to the core and all round the great tower. */
export const EDGE = 1722;
