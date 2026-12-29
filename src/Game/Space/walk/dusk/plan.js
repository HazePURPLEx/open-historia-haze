/*! Open Historia — the floating town of the Velune: what stands where © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Nothing in the game opens this yet. Pure, metres, x east and z south. A round island that floats in endless dusk, its ground level at 0. In the middle burns the First Lamp over the
// floor they dance on; round it two rings of lantern houses with a street between them, and a walk along the edge. Four ways cross the rings; the south one goes out to a landing.
import { hash } from "../../ground/land.js";

export const TURN = Math.PI * 2, FLOOR = 35, WAY = 3.8, STREET = Object.freeze([61, 67]), EDGE_WALK = Object.freeze([91, 98]), RIM = 99, EDGE = 140, LAMP = Object.freeze([0, 31, 0]);
export const LANDING = Object.freeze({ z: 122, r: 9.5 });
/** A place `r` from the middle, `a` round from the north to the right. */
export const at = (r, a) => [Math.sin(a) * r, -Math.cos(a) * r];
/** Houses: { x, z, turn (their doors look that way), kind, s }. The inner ring looks to the lamp, the outer one to the street. Kinds: 0 to 2 lantern houses, 3 a watch
 * tower with a lantern on top, 4 a hall, 5 a workshop where silk hangs to dry, 6 a house like a cocoon, 7 a low one with its wings spread. */
const INNER = [4, 0, 4, 0], BESIDE = [1, 6, 7, 1, 6, 1, 7, 6], OUTER = [5, 2, 1, 6, 0, 5, 2, 7, 6, 1, 5, 2, 7, 2, 0, 5];
/** How far each kind's door is from its middle. */
export const DOOR = Object.freeze([4.9, 4.6, 4.3, 2.2, 7.6, 6, 3.7, 4.4]);
export const HOUSES = Object.freeze([
  ...Array.from({ length: 12 }, (_, n) => { const q = Math.floor(n / 3), a = (q / 4) * TURN + [0.29, 0.785, 1.28][n % 3], [x, z] = at(49.5, a); return { x, z, turn: a + Math.PI, kind: n % 3 === 1 ? INNER[q] : BESIDE[q * 2 + (n % 3 ? 1 : 0)], s: 0.96 + 0.1 * hash(n, 1, 91) }; }),
  ...Array.from({ length: 20 }, (_, n) => { const q = Math.floor(n / 5), k = n % 5, a = (q / 4) * TURN + 0.168 + k * 0.3087, [x, z] = at(79, a); return { x, z, turn: a + Math.PI, kind: k === 2 ? 3 : OUTER[q * 4 + (k > 2 ? k - 1 : k)], s: 0.92 + 0.12 * hash(n, 2, 91) }; }),
].map((one) => Object.freeze(one)));
/** Poles the strings of lamps go to, round the floor: { x, z, a }. */
export const POLES = Object.freeze(Array.from({ length: 16 }, (_, n) => { const a = ((n + 0.5) / 16) * TURN, [x, z] = at(FLOOR + 1.6, a); return Object.freeze({ x, z, a }); }));
/** Lamps beside the ways, the street and the edge: { x, z, turn }. */
export const LAMPS = Object.freeze([
  ...[0, 1, 2, 3].flatMap((q) => [44, 56, 73, 86].flatMap((r) => [-1, 1].map((s) => [r, (q / 4) * TURN + (s * (WAY + 0.8)) / r, (q / 4) * TURN - (s * Math.PI) / 2]))), ...Array.from({ length: 24 }, (_, n) => [STREET[0] - 0.7, ((n + 0.5) / 24) * TURN, ((n + 0.5) / 24) * TURN]), ...Array.from({ length: 24 }, (_, n) => [RIM - 1.7, ((n + 0.5) / 24) * TURN, ((n + 0.5) / 24) * TURN + Math.PI]),
].map(([r, a, turn]) => { const [x, z] = at(r, a); return Object.freeze({ x, z, turn }); }).concat([-1, 1].flatMap((s) => [[WAY + 0.35, 106], [8.0, 125.4]].map(([x, z]) => Object.freeze({ x: s * x, z, turn: -s * Math.PI / 2 })))));
/** Other islands of the town, near and far: { x, y, z, turn, s }. */
export const ISLANDS = Object.freeze(Array.from({ length: 13 }, (_, n) => { const a = n * 2.39996 + 0.5, r = 210 + 46 * n, [x, z] = at(r, a); return Object.freeze({ x, z, y: -34 + 78 * hash(n, 3, 92), turn: TURN * hash(n, 4, 92), s: 0.75 + 0.7 * hash(n, 5, 92) }); }));
const bridge = (x, z) => Math.hypot(x, z - LANDING.z) <= LANDING.r || (Math.abs(x) <= WAY && z > 0 && z < LANDING.z);
/** How high somebody stands there; off the edge there is nothing, and the rail holds him. */
export const groundOf = (x, z) => (Math.hypot(x, z) <= RIM || bridge(x, z) ? 0 : -80);
/** Whether nothing may grow there: ways, places and what is built. */
export const kept = (x, z, room = 0) => {
  const r = Math.hypot(x, z); if (r < FLOOR + 3 + room || r > EDGE_WALK[0] - 0.6 - room || (r > STREET[0] - 1.4 - room && r < STREET[1] + 0.6 + room) || Math.min(Math.abs(x), Math.abs(z)) < WAY + 1.2 + room) return true;
  return HOUSES.some((one) => { const [dx, dz] = at(1, one.turn), along = (x - one.x) * dx + (z - one.z) * dz, side = Math.abs((x - one.x) * dz - (z - one.z) * dx); return Math.hypot(one.x - x, one.z - z) < (one.kind === 3 ? 4.2 : DOOR[one.kind] + (one.kind === 5 ? 6.8 : 2.5)) + room || (along > 0 && along < 14 && side < 1.9 + room); });
};
