/*! Open Historia — somebody walking through a city, seen out of their own eyes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure: no keys, no picture. Metres and seconds; `turn` 0 looks north and grows to the right, `up` is how far they look up.
import { WIDE } from "./solid.js";

export const EYE = 1.68, WALK = 2, RUN = 6;
// How steep a slope can be climbed (metres up for each along), and how deep somebody wades.
const STEEP = 1, WADE = 0.5, STEP = 0.1, AHEAD = 0.3, LOOK = 1.45;

/** `solid`: solid.js; `air`: where there is air, or null for everywhere; `ground(x, z, y)`: how high it is there for somebody whose feet are at y (under a bridge or on it); `sea`: how high the water stands, or sea(x, z) where it isn't the same everywhere; `edge`: how far from the middle the land goes. */
export const createWalker = ({ x, z, turn = 0, solid, air = null, ground = () => 0, sea = -1e9, edge = 1e9 }) => {
  const me = { x, z, y: ground(x, z), turn, up: 0, vx: 0, vz: 0, steps: 0 };
  const level = typeof sea === "function" ? sea : () => sea, wet = (px, pz) => ground(px, pz, me.y) < level(px, pz) - WADE;
  const go = (dx, dz) => {
    let to = solid.clear(me.x + dx, me.z + dz, WIDE, me.y); if (air) { to = air(to.x, to.z); to = solid.clear(to.x, to.z, WIDE, me.y); const back = air(to.x, to.z); if (Math.hypot(back.x - to.x, back.z - to.z) > 0.02) return false; }
    if (Math.hypot(to.x, to.z) > edge || Math.hypot(to.x - me.x, to.z - me.z) > STEP * 2 + WIDE) return false; const long = Math.hypot(to.x - me.x, to.z - me.z); if (long < 1e-5) return false;
    const now = ground(me.x, me.z, me.y), then = ground(to.x, to.z, me.y), k = AHEAD / long, rise = ground(me.x + (to.x - me.x) * k, me.z + (to.z - me.z) * k, me.y) - now;
    if (rise > STEEP * AHEAD || (wet(to.x, to.z) && then < now)) return false;
    me.x = to.x; me.z = to.z; me.steps += long; return true;
  };
  return {
    me,
    look(right, up) { me.turn += right; me.up = Math.max(-LOOK, Math.min(LOOK, me.up + up)); },
    /** `held`: { ahead, back, left, right, fast }. */
    step(dt, held = {}) {
      const f = (held.ahead ? 1 : 0) - (held.back ? 1 : 0), r = (held.right ? 1 : 0) - (held.left ? 1 : 0), l = Math.hypot(f, r) || 1, fast = held.fast && f > 0 ? RUN : WALK, s = Math.sin(me.turn), c = Math.cos(me.turn), wx = ((s * f + c * r) / l) * fast, wz = ((-c * f + s * r) / l) * fast, k = 1 - Math.exp(-dt * 10);
      me.vx += (wx - me.vx) * k; me.vz += (wz - me.vz) * k; if (Math.hypot(me.vx, me.vz) < 0.02) { me.vx = me.vz = 0; }
      const fromX = me.x, fromZ = me.z, dx = me.vx * dt, dz = me.vz * dt, many = Math.ceil(Math.hypot(dx, dz) / STEP);
      // (What can't be done straight on is tried sideways, so that a slope or the shore is walked along.)
      for (let n = 0; n < many; n += 1) if (!go(dx / many, dz / many) && !go(dx / many, 0)) go(0, dz / many);
      if (many) { const kept = 1 / Math.max(dt, 1e-4); if (Math.hypot(me.x - fromX, me.z - fromZ) < Math.hypot(dx, dz) * 0.5) { me.vx = (me.x - fromX) * kept; me.vz = (me.z - fromZ) * kept; } }
      me.y += (ground(me.x, me.z, me.y) - me.y) * (1 - Math.exp(-dt * 14)); return me;
    },
  };
};
