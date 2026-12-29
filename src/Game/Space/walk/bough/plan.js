/*! Open Historia — the town of the green Liss in the branches: what stands where © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Nothing in the game opens this yet. Pure, metres, x east and z south. A wood of trees as thick as houses are long; the town lies on their boughs, 70 metres above the ground, its own
// level at 0. Round the eldest tree runs a court; one bough as broad as a street goes south from it to the second tree, with houses that grew on both its sides, and two bridges go to two more.
import { hash } from "../../ground/land.js";

export const TURN = Math.PI * 2, GROUND = -70, HALF = 7.2, COURT = 31, RAIL = 1.1;
/** A place `r` from the middle, `a` round from the north to the right. */
export const at = (r, a) => [Math.sin(a) * r, -Math.cos(a) * r];
/** The great trees one can walk to: { x, z, R (how thick at the town's level), ledge (how far out its floor goes), high }. The first is the eldest. */
export const TREES = Object.freeze([{ x: 0, z: 0, R: 13.5, ledge: COURT, high: 150 }, { x: -16, z: 158, R: 9.5, ledge: 23, high: 125 }, { x: 118, z: -34, R: 8.6, ledge: 19, high: 118 }, { x: -112, z: -58, R: 9.0, ledge: 20, high: 122 }].map((one) => Object.freeze(one)));
/** The middle of the street, t from 0 at the court to 1 at the second tree: [x, z], and which way it runs there. */
export const street = (t) => { const z = 26 + 114 * t; return [-16 * t * t * (3 - 2 * t) + 9.5 * Math.sin(t * Math.PI), z]; };
export const along = (t) => { const [ax, az] = street(t - 1e-3), [bx, bz] = street(t + 1e-3), l = Math.hypot(bx - ax, bz - az); return [(bx - ax) / l, (bz - az) / l]; };
/** A place on the street: `off` metres to the right of its middle for whoever walks south. */
export const beside = (t, off) => { const [x, z] = street(t), [dx, dz] = along(t); return [x - dz * off, z + dx * off]; };
/** The bridges: from the court to the third and the fourth tree. */
export const BRIDGES = Object.freeze([2, 3].map((n) => { const { x, z, ledge } = TREES[n], l = Math.hypot(x, z); return Object.freeze({ from: Object.freeze([(x / l) * (COURT - 1), (z / l) * (COURT - 1)]), to: Object.freeze([x - (x / l) * (ledge - 1), z - (z / l) * (ledge - 1)]), half: 2.3 }); }));
/** Houses along the street: { t, side, R, h, x, z, turn (their doors look that way), kind }. */
export const HOUSES = Object.freeze([[0.10, 1], [0.17, -1], [0.27, 1], [0.35, -1], [0.45, 1], [0.54, -1], [0.63, 1], [0.72, -1], [0.81, 1], [0.89, -1]].map(([t, side], n) => { const R = 3.3 + 1.9 * hash(n, 1, 241), [x, z] = beside(t, side * (HALF + R * 0.72)), [dx, dz] = along(t); return Object.freeze({ t, side, R, h: 10.5 + 9 * hash(n, 2, 241), x, z, turn: Math.atan2(dz * side, dx * side), kind: n % 5 }); }));
const onBridge = (x, z) => BRIDGES.some(({ from, to, half }) => { const dx = to[0] - from[0], dz = to[1] - from[1], ll = dx * dx + dz * dz, t = ((x - from[0]) * dx + (z - from[1]) * dz) / ll; return t > -0.02 && t < 1.02 && Math.abs((x - from[0]) * dz - (z - from[1]) * dx) / Math.sqrt(ll) < half; });
const onStreet = (x, z) => { const t = (z - 26) / 114; return t > 0 && t < 1 && Math.abs(x - street(t)[0]) * Math.abs(along(t)[1]) < HALF; };
/** How high somebody stands there; off the boughs there is nothing, and the rail holds him. */
export const groundOf = (x, z) => (TREES.some((one) => Math.hypot(x - one.x, z - one.z) < one.ledge) || onStreet(x, z) || onBridge(x, z) ? 0 : GROUND);
/** The wood round the town: trees nobody can walk to. { x, z, R, high, a, kind }. */
export const WOOD = Object.freeze((() => { const out = [], clear = (x, z, r) => TREES.every((one) => Math.hypot(one.x - x, one.z - z) > 46 + r) && out.every((one) => Math.hypot(one.x - x, one.z - z) > 30 + r + one.R) && !(z > 0 && z < 175 && Math.abs(x) < 52) && !(Math.abs(x) < 140 && z < 0 && z > -76 && Math.abs(x) > 24 && Math.abs(x) < 104); for (let n = 0; n < 900 && out.length < 190; n += 1) { const r = 70 + 800 * hash(n, 1, 242) ** 0.8, [x, z] = at(r, TURN * hash(n, 2, 242)), R = 5 + 6 * hash(n, 3, 242) ** 1.5; if (clear(x, z, R)) out.push(Object.freeze({ x, z, R, high: 95 + 50 * hash(n, 4, 242), a: TURN * hash(n, 5, 242), kind: n % 3 })); } return out; })());
