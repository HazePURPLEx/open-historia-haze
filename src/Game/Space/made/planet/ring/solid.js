/*! Open Historia — what of the ring of docks is solid, for whoever flies there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As at every other station (stations/solid.js) it is worked out from the very shapes it is drawn in: one goes round what one sees there, and through what is open, the gates among it. Each kind of piece once, a little with every picture.
// (The ships under way: shipSolid.js. Those that lie in the gates, and the leaves of the folded cannons, are not solid.)
import { createSolid } from "../../../stations/solid.js";
import { frameOf, OUT, PIECES, PLAN, pointOf, UNIT } from "./plan.js";

// One step of solid.js in metres (it tells apart no more than 63 of its steps), how many metres a mil is, and how far from the ring's middle line anything of it reaches at the most, in mil.
const STEP = 3, WIDE = 140, TURN = Math.PI * 2, dot = (a, x, y, z) => a[0] * x + a[1] * y + a[2] * z;
const FRAMES = PLAN.map(({ a }) => ({ at: pointOf(a), ...frameOf(a) })), E1 = pointOf(0, 1), E2 = pointOf(TURN / 4, 1), AXIS = frameOf(0).y;
let made = null;
/** `shapes`: what ring.js shapesReady() gave; `metres`: how many a mil is there. Gives { work(ms), ready, off(x, y, z) }: how far a place, in metres from the middle of the world, is from the nearest of it, below 0 within. */
export const createRingSolid = (shapes, metres) => {
  const grow = (UNIT * metres) / STEP, bodyOf = (kinds) => createSolid(() => [{ turns: false, shapes: kinds.flatMap((kind) => shapes[kind][1]).filter(Boolean).map((shape) => [null, shape.clone().scale(grow, grow, grow)]) }], { cell: 4 });
  if (made?.metres !== metres) made = { metres, kinds: Object.fromEntries([...new Set(PLAN.map(({ kind }) => kind))].map((kind) => [kind, bodyOf(kind === "gate" ? ["gate", "collar"] : [kind])])) };
  const { kinds } = made, rest = Object.values(kinds), one = (n, x, y, z) => { const it = FRAMES[n], u = x - it.at[0], v = y - it.at[1], w = z - it.at[2], k = metres / STEP; return kinds[PLAN[n].kind].off(dot(it.x, u, v, w) * k, dot(it.y, u, v, w) * k, dot(it.z, u, v, w) * k) * STEP; };
  return {
    /* (How far out any of it is, in halves of the world's width.) */ half: (OUT + WIDE) / 1000, get ready() { return rest.every(({ ready }) => ready); }, work: (ms = 3) => { const next = rest.find(({ ready }) => !ready); if (next) next.work(ms); return !next; },
    off(px, py, pz) {
      const x = px / metres, y = py / metres, z = pz / metres, up = dot(AXIS, x, y, z), a = dot(E1, x, y, z), b = dot(E2, x, y, z), away = Math.hypot(Math.hypot(a, b) - OUT, up); if (away > WIDE) return (away - WIDE) * metres + 63 * STEP;
      // (The piece he is at, and the one its other half is nearest to.)
      const round = (((Math.atan2(b, a) / TURN) * PIECES) % PIECES + PIECES) % PIECES, n = Math.round(round) % PIECES, m = (n + (round - Math.round(round) < 0 ? PIECES - 1 : 1)) % PIECES; return Math.min(one(n, x, y, z), one(m, x, y, z));
    },
  };
};
