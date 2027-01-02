/*! Open Historia — the ships under way at the Liss' home, as things one can't fly through © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As the ring they pass (solid.js): worked out from the very shapes they are drawn in, a little with every picture. All but the ferries, which are smaller than many a ship of his; those and the smallest warships turn aside for him, too (ring.js `near`).
import { Matrix4, Quaternion, Vector3 } from "three";
import { keepOff } from "../../../stations/near.js";
import { createSolid } from "../../../stations/solid.js";
import { LOOKS } from "./sailing.js";

const STEP = 3, SOLID = ["lance", "warden", "great", "carrier", "wing"]; let made = null;
/** `ring`: what ring.js createRing gave; `size`: half the world's width in the flight's lengths; `metres`: how many of ours one of those is. */
export const createShipSolid = (shapes, ring, { size, metres }) => {
  const k = size / 1000, mil = k * metres; if (made?.mil !== mil) made = { mil, bodies: Object.fromEntries(SOLID.map((look) => [look, createSolid(() => [{ turns: false, shapes: shapes[look][1].filter(Boolean).map((shape) => { const grow = (LOOKS[look].size * mil) / STEP; return [null, shape.clone().scale(grow, grow, grow)]; }) }], { cell: look === "carrier" || look === "wing" ? 1.5 : 2 })])) };
  const { bodies } = made, all = Object.values(bodies), m = new Matrix4(), spot = new Vector3(), way = new Vector3(), had = ring.poses.map(() => null), spaces = ring.poses.map((pose, n) => { const { look, reach } = ring.who[n], body = bodies[look]; return body && { at: new Vector3(), turn: new Quaternion(), half: Math.max(...reach) * k, room: ({ x, y, z }) => body.off(x / STEP, y / STEP, z / STEP) * STEP }; });
  const stand = (n, middle) => { const pose = ring.poses[n], one = spaces[n]; one.at.copy(pose.at).multiplyScalar(k).add(middle); one.turn.setFromRotationMatrix(m.makeBasis(pose.x, pose.y, pose.z)); return one; };
  return {
    get ready() { return all.every(({ ready }) => ready); }, work: (ms = 3) => { const next = all.find(({ ready }) => !ready); if (next) next.work(ms); return !next; },
    /** `one`: { at, way } in the flight, `r` its half length in metres; `middle`: where the world is. Those near it, as stations/near.js has a station: for what one sees past, too. */
    near(at, middle, more = 40) { const out = []; for (let n = 0; n < spaces.length; n += 1) if (spaces[n] && ring.poses[n].on && bodies[ring.who[n].look].ready && spot.copy(ring.poses[n].at).multiplyScalar(k).add(middle).distanceTo(at) < spaces[n].half + more) out.push({ n, space: stand(n, middle) }); return out; },
    keepOff(one, r, middle) { ring.near(spot.copy(one.at).sub(middle).divideScalar(k), way.copy(one.way).divideScalar(k)); const close = this.near(one.at, middle), now = new Set(close.map(({ n }) => n)); had.forEach((was, n) => { if (was && !now.has(n)) had[n] = null; }); let touched = false; for (const it of close) touched = keepOff(it, one, Math.min(r, 180), 0, { last: (had[it.n] ||= new Vector3(NaN, 0, 0)) }) || touched; return touched; },
  };
};
