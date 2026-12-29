/*! Open Historia — the city of the Naiun on the floor of a dark sea: what stands where, and how deep the ground lies © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Nothing in the game opens this yet. Pure, metres, x east and z south; the city's floor lies level at 0. In the middle stands the great tree of the Naiun with the hall of both thrones
// between its roots, round it the court, then a ring of smaller trees with homes in them, then homes on the ground. In the south the floor ends at the black trench.
import { hash, mix, step } from "../../ground/land.js";

export const TURN = Math.PI * 2, HALL = 12, COURT = 42, WAY = 3.6, RING = Object.freeze([80, 85]), RIM = 104, EDGE = 170, HEART = Object.freeze([0, 34, 0]);
/** The way south out of the city, and the round place at its end over the trench. */
export const LOOKOUT = Object.freeze({ z: 124, r: 8 }), TRENCH = 131;
/** A place `r` from the middle, `a` round from the north to the right. */
export const at = (r, a) => [Math.sin(a) * r, -Math.cos(a) * r];
/** The trees round the court: { x, z, turn, kind }. */
export const TREES = Object.freeze(Array.from({ length: 8 }, (_, n) => { const a = ((n + 0.5) / 8) * TURN, r = 65 + 3.5 * (hash(n, 1, 61) - 0.5), [x, z] = at(r, a); return Object.freeze({ x, z, turn: a + (hash(n, 2, 61) - 0.5) * 0.9, kind: [0, 1, 2, 1, 0, 2, 1, 2][n] }); }));
/** Homes on the ground, their doors to the ring: { x, z, turn }. */
export const HOMES = Object.freeze(Array.from({ length: 12 }, (_, n) => { const a = ((n + 0.5) / 12) * TURN, [x, z] = at(94, a); return Object.freeze({ x, z, turn: a + Math.PI, luck: hash(n, 3, 62) }); }));
/** More of the city, further out in the dark: seen, not walked to. */
export const BEYOND = Object.freeze(Array.from({ length: 15 }, (_, n) => { const a = -2.35 + (4.7 * (n + 0.5)) / 15 + 0.1 * (hash(n, 4, 63) - 0.5), r = 150 + 75 * hash(n, 5, 63) + (n % 3) * 32, [x, z] = at(r, a); return Object.freeze({ x, z, turn: TURN * hash(n, 6, 63), kind: n % 3 }); }).concat([[-58, 182, 0.4, 1], [-12, 196, 2, 2], [30, 178, 3.4, 0], [74, 204, 5, 2], [4, 232, 1, 1]].map(([x, z, turn, kind]) => Object.freeze({ x, z, turn, kind }))));

const soft = (x, z, seed) => { const i = Math.floor(x), j = Math.floor(z), f = x - i, g = z - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); return mix(mix(hash(i, j, seed), hash(i + 1, j, seed), a), mix(hash(i, j + 1, seed), hash(i + 1, j + 1, seed), a), b); };
const paved = (x, z) => Math.hypot(x, z - LOOKOUT.z) <= LOOKOUT.r || (Math.abs(x) <= WAY && z > 0 && z < LOOKOUT.z);
/** How high the silt lies. */
export const silt = (x, z) => {
  const r = Math.hypot(x, z), out = step(RIM, 175, r), hills = 9 * out * soft(x / 46 + 3, z / 46, 1) + 34 * step(190, 520, r) * soft(x / 150, z / 150 + 5, 2) + 1.2 * step(RIM, 125, r) * soft(x / 13, z / 13, 3);
  const line = TRENCH + 16 * (soft(x / 38 + 7, 2, 4) - 0.35) + 0.0035 * x * x * step(0, 60, Math.abs(x)) * 0.4, over = z - line, down = over > 0 ? 46 * step(0, 40, over) + 7 * soft(x / 9, z / 7, 5) * step(0, 10, over) : 0;
  const way = Math.max(step(15, 8, Math.abs(x)) * step(0, 40, z), step(20, 11, Math.hypot(x, z - LOOKOUT.z))); return -0.07 + hills * (1 - way) * (over > -30 ? step(0, -30, over) : 1) - down;
};
/** How high somebody stands there. */
export const groundOf = (x, z) => (Math.hypot(x, z) <= RIM || paved(x, z) ? 0 : silt(x, z));
/** Whether nothing may grow there: ways, places and what is built. */
export const kept = (x, z, room = 0) => {
  const r = Math.hypot(x, z); if (r < COURT + 1.2 + room || (r > RING[0] - 1 - room && r < RING[1] + 1 + room) || (r < RIM && Math.min(Math.abs(x), Math.abs(z)) < WAY + 0.9 + room) || paved(x, z) || Math.hypot(x, z - LOOKOUT.z) < LOOKOUT.r + 1 + room) return true; if (Math.abs(x) < WAY + 0.9 + room && z > 0) return true;
  return TREES.some((one) => Math.hypot(one.x - x, one.z - z) < 10.5 + room) || HOMES.some((one) => { const h = Math.hypot(one.x - x, one.z - z), [dx, dz] = at(1, one.turn); return h < 7.2 + room || (Math.abs((x - one.x) * dz - (z - one.z) * dx) < 2 + room && r < 94 && r > 80 && h < 14); });
};
/** Lamps on stalks, beside the ways: { x, z, turn (which way it leans), tall }. */
export const LAMPS = Object.freeze([
  ...Array.from({ length: 16 }, (_, n) => { const a = ((n + 0.5) / 16) * TURN; return [COURT - 1.6, a, a + Math.PI, 5.2]; }), ...[0, 1, 2, 3].flatMap((q) => [52, 62, 72, 91, 100].flatMap((r) => [-1, 1].map((s) => [r, (q / 4) * TURN + s * ((WAY + 0.8) / r), (q / 4) * TURN - s * Math.PI / 2, 4.2 + 0.5 * hash(r, s + 2, 64)]))),
  ...Array.from({ length: 24 }, (_, n) => { const a = ((n + 0.5) / 24) * TURN; return [RING[0] - 0.9, a, a, 3.9]; }),
].map(([r, a, turn, tall]) => { const [x, z] = at(r, a); return Object.freeze({ x, z, turn, tall }); }).concat([-1, 1].flatMap((s) => [[WAY + 0.7, 111], [WAY + 0.7, 116.2], [6.9, 126.6], [2.9, 130.7]].map(([x, z]) => Object.freeze({ x: s * x, z, turn: z > 120 ? Math.atan2(-s * x, z - LOOKOUT.z) : -s * Math.PI / 2, tall: 3.8 })))));
