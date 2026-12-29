/*! Open Historia — which houses have a shop one can look into, and where © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One to a house, in the middle of its north or south side, wherever its front is straight for long enough. Pure, in metres (plan.js).
import { ROOM } from "./shopRoom.js";

// How far in the ground floor of a tall house stands, and how round its corners are; those that aren't here have none.
const TALL = { fins: 1.2, stone: 0.6, cream: 0, teal: 1.6, frame: 0, deco: 0, twin: 2.4 }, BACK = 1.1, NEAR_MIDDLE = 30;
/** `mid`: the middle of its plot. { x, z, turn, side }: the middle of its front on the ground, `turn` 0 looks south; or null. */
export const shopAt = (h, mid) => {
  const low = h.kind === "low", back = low ? 0 : BACK, round = low ? (h.look < 2 ? 2.4 : 0.35) : TALL[h.kind]; if (round === undefined || (low && Math.hypot(h.x - mid.x, h.z - mid.z) >= NEAR_MIDDLE) || h.w - back - round < ROOM.half + 0.02 || h.d - back < ROOM.deep / 2 + 0.2) return null;
  const side = h.look % 2 ? 1 : -1; return { x: h.x, z: h.z + side * (h.d - back), turn: side > 0 ? 0 : Math.PI, side };
};
/** The line round a house without the piece its shop stands in, from one end of the shop to the other. */
export const roundShop = (line, { x, side }) => {
  const many = line.length, n = line.findIndex(([ax, az], k) => { const [bx, bz] = line[(k + 1) % many]; return Math.abs(az - bz) < 1e-6 && Math.min(ax, bx) < x && Math.max(ax, bx) > x && line.every((p) => (p[1] - az) * side < 1e-6); }), dir = Math.sign(line[(n + 1) % many][0] - line[n][0]), z = line[n][1];
  return [[x + dir * ROOM.half, z], ...line.slice(n + 1), ...line.slice(0, n + 1), [x - dir * ROOM.half, z]];
};
