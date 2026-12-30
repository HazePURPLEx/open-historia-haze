/*! Open Historia — where one can walk in the pirates' hideout, and what stands in the way © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Two places, with a lift between them: the deck with the bridges and the long ledges to its right, and the market on the floor of the hollow. Worked out from what is drawn. Pure, metres, x and z as cave.js.
import { atOnce } from "../ground/laidOut.js";
import { createSolid } from "../walk/solid.js";
import { DECK } from "./town.js";
import { COURT, LIFT } from "./yard.js";

// Lanes of the market (yard.js lays them): from, to; and how far to each side of their middle one can go.
const SIDE = 8.5, LOOK = 2.4;
const along = ([ax, az], [bx, bz], half, more = 0) => { const l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, p = (t, s) => [ax + ux * t - uz * s, az + uz * t + ux * s]; return [p(-more, -half), p(l + more, -half), p(l + more, half), p(-more, half)]; };
/** The nearest place within some areas, each four corners in a row: { x, z }. */
export const within = (areas) => (x, z) => {
  let best = null, near = Infinity; for (const area of areas) {
    let inside = 0; for (let n = 0; n < 4; n += 1) { const [ax, az] = area[n], [bx, bz] = area[(n + 1) % 4]; inside += Math.sign((bx - ax) * (z - az) - (bz - az) * (x - ax)); } if (Math.abs(inside) === 4) return { x, z };
    for (let n = 0; n < 4; n += 1) { const [ax, az] = area[n], [bx, bz] = area[(n + 1) % 4], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))), px = ax + dx * t, pz = az + dz * t, d = Math.hypot(px - x, pz - z); if (d < near) { near = d; best = { x: px, z: pz }; } }
  }
  return best;
};

/** `cave`, `town`, `yard`: as made for the picture; `works`: its shape; `things`: [{ shape, rows: [{ at, turn, scale }] }], pieces set about. Gives { deck, market }, each { solid, keep, ground, from }. */
export const createWays = (what) => atOnce(waySteps(what));
/** The same, a little at a time (ground/laidOut.js between). */
export function* waySteps({ cave, town, yard, built, things }) {
  const { x0, x1, z0, z1 } = DECK, INSET = 0.6, rect = (ax, bx, az, bz) => [[ax, az], [bx, az], [bx, bz], [ax, bz]], ledge = (one) => [[-one.wide / 2 + 0.4, -one.deep + 1], [one.wide / 2 - 0.4, -one.deep + 1], [one.wide / 2 - 0.4, one.over - INSET], [-one.wide / 2 + 0.4, one.over - INSET]].map(([x, z]) => { const p = town.inHall(one, x, 0, z); return [p[0], p[2]]; });
  const upper = [rect(x0 + INSET, x1 - 4, z0 + INSET, z1 - INSET), rect(LIFT.x - 1.1, x0 + 1, LIFT.z - 1, LIFT.z + 1), ...town.bridges.map(({ a, b }) => along(a, b, 2, 1.2)), ...town.terraces.map(ledge)], lower = [...yard.lanes.map(([ax, az, bx, bz]) => along([ax, az], [bx, bz], SIDE)), along([LIFT.x, LIFT.z], [yard.lanes[0][0], yard.lanes[0][1]], 4, 1), [[-4.3, -2.2], [4.3, -2.2], [4.3, 14], [-4.3, 14]].map(([x, z]) => [COURT.x + Math.cos(COURT.turn) * x + Math.sin(COURT.turn) * z, COURT.z - Math.sin(COURT.turn) * x + Math.cos(COURT.turn) * z])];
  // How high the ground lies in the market, known beforehand for each metre.
  const xs = lower.flat().map((p) => p[0]), zs = lower.flat().map((p) => p[1]), ax = Math.floor(Math.min(...xs)) - 2, az = Math.floor(Math.min(...zs)) - 2, nx = Math.ceil(Math.max(...xs)) + 3 - ax, nz = Math.ceil(Math.max(...zs)) + 3 - az, high = new Float32Array(nx * nz); for (let j = 0; j < nz; j += 1) { for (let i = 0; i < nx; i += 1) high[j * nx + i] = Math.max(-48, yard.ground(ax + i, az + j)); yield; }
  const land = (x, z) => { const u = Math.max(0, Math.min(nx - 1.001, x - ax)), v = Math.max(0, Math.min(nz - 1.001, z - az)), i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j, at = j * nx + i; return (high[at] * (1 - s) + high[at + 1] * s) * (1 - t) + (high[at + nx] * (1 - s) + high[at + nx + 1] * s) * t; };
  // (The stand at its end is higher, with a step up to it.)
  const top = yard.ground(COURT.x, COURT.z) + COURT.high, floor = (x, z) => { const p = x - COURT.x, q = z - COURT.z, c = Math.cos(COURT.turn), s = Math.sin(COURT.turn), side = Math.abs(p * c - q * s), out = p * s + q * c, low = land(x, z); return side <= 5 && Math.abs(out) <= 3.2 ? top : side < 2.8 && out > 0 && out < 4 ? Math.max(low, top - (out - 3.2) * 0.75) : low; };
  const place = function* (areas, ground, lowest, highest) {
    const keep = within(areas), solid = createSolid(true), px = areas.flat().map((p) => p[0]), pz = areas.flat().map((p) => p[1]), west = Math.floor(Math.min(...px)) - 3, north = Math.floor(Math.min(...pz)) - 3, wide = Math.ceil(Math.max(...px)) + 4 - west, deep = Math.ceil(Math.max(...pz)) + 4 - north, close = new Uint8Array(wide * deep);
    // (Which metres of the ground are his to walk on, or next to it.)
    for (let j = 0; j < deep; j += 1) { yield; for (let i = 0; i < wide; i += 1) { const x = west + i + 0.5, z = north + j + 0.5, to = keep(x, z); close[j * wide + i] = Number(Math.abs(to.x - x) + Math.abs(to.z - z) < 3); } }
    const near = (x, z) => { const i = Math.floor(x) - west, j = Math.floor(z) - north; return i >= 0 && j >= 0 && i < wide && j < deep && close[j * wide + i] === 1; }, net = function* (position, index) {
      const spots = new Map(), pos = [], order = []; const put = (n) => { if (!spots.has(n)) { const x = position[n * 3], z = position[n * 3 + 2]; spots.set(n, pos.length / 3); pos.push(x, position[n * 3 + 1] - ground(x, z), z); } return spots.get(n); };
      const some = (from, to) => { for (let n = from; n < to; n += 3) { const a = index[n] * 3, x = position[a], z = position[a + 2], y = position[a + 1]; if (y < lowest - 9 || y > highest + 11 || !near(x, z)) continue; const g = ground(x, z), yb = position[index[n + 1] * 3 + 1], yc = position[index[n + 2] * 3 + 1]; if (Math.max(y, yb, yc) - g < 0.24 || Math.min(y, yb, yc) - g > 3) continue; order.push(put(index[n]), put(index[n + 1]), put(index[n + 2])); } };
      for (let n = 0; n < index.length; n += 9000) { some(n, Math.min(index.length, n + 9000)); yield; }
      solid.add({ position: pos, stuff: new Uint8Array((pos.length / 3) * 4), index: order });
    };
    yield* net(built.position, built.index); for (const { shape, rows } of things) { const from = shape.attributes.position, index = shape.index.array; for (const { at, turn = 0, scale = 1 } of rows) { if (!near(at[0], at[2]) || Math.abs(at[1] - ground(at[0], at[2])) > 3) continue; const c = Math.cos(turn) * scale, s = Math.sin(turn) * scale, put = new Float32Array(from.count * 3); for (let n = 0; n < from.count; n += 1) { const x = from.getX(n), z = from.getZ(n); put[n * 3] = at[0] + x * c + z * s; put[n * 3 + 1] = at[1] + from.getY(n) * scale; put[n * 3 + 2] = at[2] - x * s + z * c; } yield* net(put, index); } }
    // (Bare rock, at the height of his body.)
    for (let x = west; x < west + wide; x += 0.5) { yield; for (let z = north; z < north + deep; z += 0.5) if (near(x, z) && cave.far(x, ground(x, z) + 1.4, z) < 0.45) solid.post(x, z, 0.25, LOOK); }
    yield* solid.work();
    // (solid.js counts from a flat ground at 0.)
    return { keep, ground, solid: { ...solid, clear: (x, z, r, y = 0, loose = false) => { const to = solid.clear(x, z, r, y - ground(x, z), loose), in_ = keep(to.x, to.z); return Math.abs(in_.x - to.x) + Math.abs(in_.z - to.z) > 1e-6 ? solid.clear(in_.x, in_.z, r, y - ground(in_.x, in_.z), loose) : to; }, floor: (x, z, y) => { const g = ground(x, z), top = solid.floor(x, z, y - g); return top === -Infinity ? top : top + g; }, over: (x, z, y) => solid.over(x, z, y - ground(x, z)), wet: () => false } };
  };
  return { deck: yield* place(upper, () => 0, 0, 0), market: yield* place(lower, floor, Math.min(...high), Math.max(...high)) };
}
