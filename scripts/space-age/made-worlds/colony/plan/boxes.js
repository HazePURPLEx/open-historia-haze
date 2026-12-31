/*! Open Historia — the ground a building stands on, however it is turned © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. A box is { x, z, turn, wide, long }: its middle, which way its door looks (0 towards z, a quarter turn towards x), and its size in metres.
/** Which way it looks. */
export const facing = (turn) => ({ x: Math.sin(turn), z: Math.cos(turn) });
/** A point of the ground as the box has it: x across, z towards its door. */
export const local = (box, x, z) => { const to = facing(box.turn), dx = x - box.x, dz = z - box.z; return { x: dx * to.z - dz * to.x, z: dx * to.x + dz * to.z }; };
/** And back. */
export const placed = (box, x, z) => { const to = facing(box.turn); return { x: box.x + x * to.z + z * to.x, z: box.z - x * to.x + z * to.z }; };
export const covers = (box, x, z, more = 0) => { const on = local(box, x, z); return Math.abs(on.x) < box.wide / 2 + more && Math.abs(on.z) < box.long / 2 + more; };
/** How far a point is from its walls; 0 inside. */
export const away = (box, x, z) => { const on = local(box, x, z); return Math.hypot(Math.max(0, Math.abs(on.x) - box.wide / 2), Math.max(0, Math.abs(on.z) - box.long / 2)); };
export const corners = (box) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => placed(box, (a * box.wide) / 2, (b * box.long) / 2));
const reach = (box, to) => { const f = facing(box.turn); return (box.wide / 2) * Math.abs(to.x * f.z - to.z * f.x) + (box.long / 2) * Math.abs(to.x * f.x + to.z * f.z); };
/** From wall to wall; 0 where they touch or lie in each other. */
export const gap = (a, b) => {
  const apart = [a, b].some(({ turn }) => [turn, turn + Math.PI / 2].some((way) => { const to = facing(way); return Math.abs((b.x - a.x) * to.x + (b.z - a.z) * to.z) > reach(a, to) + reach(b, to); }));
  return apart ? Math.min(...corners(a).map((p) => away(b, p.x, p.z)), ...corners(b).map((p) => away(a, p.x, p.z))) : 0;
};
/** A line's nearest to its walls ([[x, z], …]), looked at every quarter of a metre. */
export const awayFrom = (box, line) => { let least = Infinity; for (let n = 1; n < line.length; n += 1) { const [ax, az] = line[n - 1], [bx, bz] = line[n], many = Math.ceil(Math.hypot(bx - ax, bz - az) * 4); for (let k = 0; k <= many; k += 1) least = Math.min(least, away(box, ax + ((bx - ax) * k) / many, az + ((bz - az) * k) / many)); } return least; };
