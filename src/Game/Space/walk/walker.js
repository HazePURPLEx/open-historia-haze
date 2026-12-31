/*! Open Historia — somebody walking through a city, seen out of their own eyes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure: no keys, no picture. Metres and seconds; `turn` 0 looks north and grows to the right, `up` is how far they look up.
import { EARTH } from "../../../runtime/space/pull.js";
import { LOW, WIDE } from "./solid.js";

export const EYE = 1.68, WALK = 2, RUN = 6;
// How high a jump goes on the Earth, in metres. The push is the same everywhere, so where a world pulls less he goes higher and stays up longer.
export const HOP = 0.6;
const PUSH = Math.sqrt(2 * EARTH * HOP);
// The pack on his back, where he has one: for how long it burns, in seconds, and how fast he climbs after it at the least.
const BURN = 0.45, LIFT = 3;
// How steep a slope can be climbed (metres up for each along), and how deep somebody wades.
export const WADE = 0.5; // (How deep he goes into water, in metres.)
const STEEP = 1, STEP = 0.1, DROP = 0.5, AHEAD = 0.3, LOOK = 1.45;

/** `solid`: solid.js; `air`: where there is air, or null for everywhere; `ground(x, z, y)`: how high it is there for somebody whose feet are at y (under a bridge or on it); `sea`: how high the water stands, or sea(x, z) where that isn't the same everywhere; `edge`: how far from the middle the land goes; `gravity`: how hard this world pulls, in metres a second for each second (runtime/space/pull.js); `boost`: how many metres higher a second press of the jump key carries him, once for each jump; 0: he has nothing to do it with. */
export const createWalker = ({ x, z, turn = 0, solid, air = null, ground = () => 0, sea = -1e9, edge = 1e9, gravity = EARTH, boost = 0 }) => {
  const me = { x, z, y: ground(x, z), turn, up: 0, vx: 0, vz: 0, vy: 0, /** Off the ground. */ air: false, steps: 0, /** For how long his pack still burns, and whether it has for this jump. */ burn: 0, burnt: false };
  const level = typeof sea === "function" ? sea : () => sea, wet = (px, pz) => ground(px, pz, me.y) < level(px, pz) - WADE; let free = false, pressed = false, climb = 0;
  // What holds him up at x, z when his feet are at y: the ground, or something that stands on it.
  const under = (px, pz, y) => Math.max(ground(px, pz, y), solid.floor ? solid.floor(px, pz, y) : -Infinity);
  // (Off the ground, on top of something or in water, he goes by what is at the height of his body.)
  const loose = () => me.air || me.y > ground(me.x, me.z, me.y) + 0.2 || Boolean(solid.wet?.(me.x, me.z));
  const go = (dx, dz) => {
    let to = solid.clear(me.x + dx, me.z + dz, WIDE, me.y, free); if (air) { to = air(to.x, to.z); to = solid.clear(to.x, to.z, WIDE, me.y, free); const back = air(to.x, to.z); if (Math.hypot(back.x - to.x, back.z - to.z) > 0.02) return false; }
    if (Math.hypot(to.x, to.z) > edge || Math.hypot(to.x - me.x, to.z - me.z) > STEP * 2 + WIDE) return false; const long = Math.hypot(to.x - me.x, to.z - me.z); if (long < 1e-5) return false;
    const now = ground(me.x, me.z, me.y), then = ground(to.x, to.z, me.y), k = AHEAD / long, rise = ground(me.x + (to.x - me.x) * k, me.z + (to.z - me.z) * k, me.y) - now;
    if (free ? then > me.y + LOW : rise > STEEP * AHEAD) return false; if (wet(to.x, to.z) && then < now) return false;
    me.x = to.x; me.z = to.z; if (!me.air) me.steps += long; return true;
  };
  return {
    me,
    look(right, up) { me.turn += right; me.up = Math.max(-LOOK, Math.min(LOOK, me.up + up)); },
    /** `held`: { ahead, back, left, right, fast, jump }. */
    step(dt, held = {}) {
      const f = (held.ahead ? 1 : 0) - (held.back ? 1 : 0), r = (held.right ? 1 : 0) - (held.left ? 1 : 0), l = Math.hypot(f, r) || 1, fast = held.fast && f > 0 ? RUN : WALK, s = Math.sin(me.turn), c = Math.cos(me.turn), wx = ((s * f + c * r) / l) * fast, wz = ((-c * f + s * r) / l) * fast, k = 1 - Math.exp(-dt * (me.air ? 3 : 10));
      me.vx += (wx - me.vx) * k; me.vz += (wz - me.vz) * k; if (Math.hypot(me.vx, me.vz) < 0.02) { me.vx = me.vz = 0; }
      const fromX = me.x, fromZ = me.z, dx = me.vx * dt, dz = me.vz * dt, many = Math.ceil(Math.hypot(dx, dz) / STEP); free = loose();
      // (What can't be done straight on is tried sideways, so that a slope or the shore is walked along.)
      for (let n = 0; n < many; n += 1) if (!go(dx / many, dz / many) && !go(dx / many, 0)) go(0, dz / many);
      if (many) { const kept = 1 / Math.max(dt, 1e-4); if (Math.hypot(me.x - fromX, me.z - fromZ) < Math.hypot(dx, dz) * 0.5) { me.vx = (me.x - fromX) * kept; me.vz = (me.z - fromZ) * kept; } }
      if (held.jump && !me.air) { me.air = true; me.vy = PUSH; } else if (boost && held.jump && !pressed && me.air && !me.burnt) { me.burnt = true; me.burn = BURN; climb = gravity + (Math.max(LIFT, Math.sqrt(2 * gravity * boost)) - Math.min(0, me.vy)) / BURN; }
      pressed = Boolean(held.jump);
      const from = me.y, floor = under(me.x, me.z, from); if (!me.air && floor < me.y - DROP) { me.air = true; me.vy = 0; }
      if (!me.air) { me.burn = 0; me.burnt = false; me.y += (floor - me.y) * (1 - Math.exp(-dt * 14)); return me; }
      if (me.burn > 0) { me.vy += climb * Math.min(dt, me.burn); me.burn = Math.max(0, me.burn - dt); }
      me.y += me.vy * dt - (gravity * dt * dt) / 2; me.vy -= gravity * dt; if (me.vy > 0 && solid.over?.(me.x, me.z, me.y)) { me.y = from; me.vy = 0; }
      if (me.y <= floor) { me.y = floor; if (me.vy <= 0) { me.air = false; me.vy = 0; } } return me;
    },
  };
};
