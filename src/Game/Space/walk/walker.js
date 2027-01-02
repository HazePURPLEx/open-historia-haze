/*! Open Historia — somebody walking through a city, seen out of their own eyes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure: no keys, no picture. Metres and seconds; `turn` 0 looks north and grows to the right, `up` is how far they look up.
import { EARTH } from "../../../runtime/space/pull.js";
import { BANK, CLIMBS, drives, FLOAT, sinks, slowed, springs, SWIM, takesUp, wayOf } from "../made/water/wade.js";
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

const ASIDE = [0.4, -0.4, 0.8, -0.8, 1.2, -1.2];
/** `solid`: solid.js; `air`: where there is air, or null for everywhere; `ground(x, z, y)`: how high it is there for somebody whose feet are at y (under a bridge or on it); `sea`: how high the water stands, or sea(x, z) where that isn't the same everywhere; `edge`: how far from the middle the land goes; `gravity`: how hard this world pulls, in metres a second for each second (runtime/space/pull.js); `boost`: how many metres higher a second press of the jump key carries him, once for each jump; 0: he has nothing to do it with. `wades`: he can walk into water, and where it is too deep to stand he swims (made/water/wade.js); without it the water's edge stops him. */
export const createWalker = ({ x, z, turn = 0, solid, air = null, ground = () => 0, sea = -1e9, edge = 1e9, gravity = EARTH, boost = 0, wades = false }) => {
  const me = { x, z, y: ground(x, z), turn, up: 0, vx: 0, vz: 0, vy: 0, /** Off the ground. */ air: false, steps: 0, /** How fast he is, 1 as ever, and whether he has no breath left to run (first/body.js). */ pace: 1, tired: false, /** In water (`wades`): how deep it is there, whether it carries him, how ("breast", "crawl", "tread") and how many strokes he has made; `fell`: how fast he came down into it, until somebody has seen it (made/water/inWater.js). */ depth: 0, swims: false, way: "tread", stroke: 0, fell: 0, /** For how long his pack still burns, and whether it has for this jump. */ burn: 0, burnt: false };
  const level = typeof sea === "function" ? sea : () => sea, wet = (px, pz) => !wades && ground(px, pz, me.y) < level(px, pz) - WADE, /* (What he stands on, or the water that carries him.) */ bears = (px, pz) => (wades ? Math.max(ground(px, pz, me.y), level(px, pz) - FLOAT) : ground(px, pz, me.y)), deep = (px, pz) => Math.max(0, level(px, pz) - ground(px, pz, me.y)); let free = false, pressed = false, climb = 0, narrow = false;
  // What holds him up at x, z when his feet are at y: the ground, or something that stands on it.
  const under = (px, pz, y) => Math.max(ground(px, pz, y), solid.floor ? solid.floor(px, pz, y) : -Infinity, wades ? level(px, pz) - FLOAT : -Infinity);
  // (Off the ground, on top of something or in water, he goes by what is at the height of his body.)
  const loose = () => me.air || me.y > ground(me.x, me.z, me.y) + 0.2 || Boolean(solid.wet?.(me.x, me.z));
  const go = (dx, dz) => {
    let to = solid.clear(me.x + dx, me.z + dz, WIDE, me.y, free); /* (Too narrow for him, or a chink behind something too narrow: made/stops.js. But whoever is in such a place gets out.) */
    if (Math.hypot(to.x - me.x - dx, to.z - me.z - dz) > 1e-6 && (to.tight || solid.clear((me.x + to.x) / 2, (me.z + to.z) / 2, WIDE, me.y, free).tight) && !solid.clear(me.x, me.z, WIDE, me.y, free).tight) { narrow = true; return false; }
    if (air) { to = air(to.x, to.z); to = solid.clear(to.x, to.z, WIDE, me.y, free); const back = air(to.x, to.z); if (Math.hypot(back.x - to.x, back.z - to.z) > 0.02) return false; }
    if (Math.hypot(to.x, to.z) > edge || Math.hypot(to.x - me.x, to.z - me.z) > STEP * 2 + WIDE) return false; const long = Math.hypot(to.x - me.x, to.z - me.z); if (long < 1e-5) return false;
    const now = bears(me.x, me.z), then = bears(to.x, to.z), k = AHEAD / long, rise = bears(me.x + (to.x - me.x) * k, me.z + (to.z - me.z) * k) - now;
    if (free ? then > me.y + LOW : rise > (wades && me.y < level(me.x, me.z) + CLIMBS ? BANK : STEEP) * AHEAD) return false; if (wet(to.x, to.z) && then < now) return false;
    me.x = to.x; me.z = to.z; if (!me.air && !me.swims) me.steps += long; return true;
  };
  // (In a chink that is closed all round he comes out sideways, through a gap he could only just get through: never through anything solid. Nobody can be locked in.)
  const out = (dx, dz) => {
    const at = (x, z, r) => solid.clear(x, z, r, me.y, free), stays = (to, x, z) => Math.hypot(to.x - x, to.z - z) < 0.01; for (let n = 0; n < 8; n += 1) { const to = at(me.x + Math.sin(n * 0.785) * 0.12, me.z + Math.cos(n * 0.785) * 0.12, WIDE); if (!to.tight && Math.hypot(to.x - me.x, to.z - me.z) > 0.06) return; }
    const l = Math.hypot(dx, dz) || 1; for (const k of [0, ...ASIDE]) { const a = (dx * Math.cos(k) - dz * Math.sin(k)) / l, b = (dx * Math.sin(k) + dz * Math.cos(k)) / l; for (let far = 0.1; far <= 1; far += 0.1) { const x = me.x + a * far, z = me.z + b * far; if (!stays(at(x, z, 0.12), x, z) || Math.abs(ground(x, z, me.y) - me.y) > 0.3) break; const to = at(x, z, WIDE); if (stays(to, x, z) && !to.tight) { me.x = to.x; me.z = to.z; return; } } }
  };
  // How fast he goes, on land or in the water, where that is.
  const paceOf = (dt, moves, runs) => {
    if (!wades) return runs ? RUN : WALK; me.depth = deep(me.x, me.z); me.swims = !me.air && me.depth > FLOAT + (me.swims ? -0.04 : 0.02) && me.y < level(me.x, me.z) - FLOAT + 0.25; if (!me.swims) return (runs ? RUN : WALK) * (me.air ? 1 : slowed(Math.min(me.depth, level(me.x, me.z) - me.y), runs));
    me.way = wayOf(moves, runs); const { speed, strokes } = SWIM[me.way]; me.stroke += strokes * dt; return speed * drives(me.way, me.stroke);
  };
  return {
    me,
    /** Where he stands and looks, as `stands` takes it. */
    where: () => ({ ...Object.fromEntries(["x", "y", "z"].map((key) => [key, Math.round(me[key] * 100) / 100])), ...Object.fromEntries(["turn", "up"].map((key) => [key, Math.round(me[key] * 1000) / 1000])) }),
    /** Puts him where he stood before, and says whether it could: not where something has been built since, nor in water or beyond the edge. */
    stands(at) {
      if (!at || ![at.x, at.y, at.z, at.turn, at.up].every(Number.isFinite) || Math.hypot(at.x, at.z) > edge) return false;
      const to = solid.clear(at.x, at.z, WIDE, at.y, false); if (Math.hypot(to.x - at.x, to.z - at.z) > 1 || (!wades && ground(to.x, to.z, at.y) < level(to.x, to.z) - WADE)) return false;
      Object.assign(me, { x: to.x, z: to.z, turn: at.turn, up: Math.max(-LOOK, Math.min(LOOK, at.up)), vx: 0, vz: 0, vy: 0, air: false }); me.y = under(to.x, to.z, at.y); return true;
    },
    look(right, up) { me.turn += right; me.up = Math.max(-LOOK, Math.min(LOOK, me.up + up)); },
    /** `held`: { ahead, back, left, right, fast, jump }. */
    step(dt, held = {}) {
      const f = (held.ahead ? 1 : 0) - (held.back ? 1 : 0), r = (held.right ? 1 : 0) - (held.left ? 1 : 0), l = Math.hypot(f, r) || 1, runs = Boolean(held.fast && f > 0 && !me.tired), fast = paceOf(dt, Boolean(f || r), runs) * me.pace, s = Math.sin(me.turn), c = Math.cos(me.turn), wx = ((s * f + c * r) / l) * fast, wz = ((-c * f + s * r) / l) * fast, k = 1 - Math.exp(-dt * (me.air ? 3 : 10 * (wades ? takesUp(me.depth, me.swims) : 1)));
      me.vx += (wx - me.vx) * k; me.vz += (wz - me.vz) * k; if (Math.hypot(me.vx, me.vz) < 0.02) { me.vx = me.vz = 0; }
      const fromX = me.x, fromZ = me.z, dx = me.vx * dt, dz = me.vz * dt, many = Math.ceil(Math.hypot(dx, dz) / STEP); free = loose();
      // (What can't be done straight on is tried sideways, so that a slope or the shore is walked along.)
      for (let n = 0; n < many; n += 1) {
        narrow = false; if (go(dx / many, dz / many) || go(dx / many, 0) || go(0, dz / many) || !narrow) continue;
        // (Between two things that come together he finds the way out that is nearest to where he wants to go.)
        for (const k of ASIDE) { const a = Math.cos(k) / many, b = Math.sin(k) / many; if (go(dx * a - dz * b, dx * b + dz * a)) break; }
      }
      if (many && solid.pockets && Math.hypot(me.x - fromX, me.z - fromZ) < 0.01) out(dx, dz);
      if (many) { const kept = 1 / Math.max(dt, 1e-4); if (Math.hypot(me.x - fromX, me.z - fromZ) < Math.hypot(dx, dz) * 0.5) { me.vx = (me.x - fromX) * kept; me.vz = (me.z - fromZ) * kept; } }
      if (held.jump && !me.air && !me.swims) { me.air = true; me.vy = PUSH * (wades ? springs(me.depth) : 1); } else if (boost && held.jump && !pressed && me.air && !me.burnt) { me.burnt = true; me.burn = BURN; climb = gravity + (Math.max(LIFT, Math.sqrt(2 * gravity * boost)) - Math.min(0, me.vy)) / BURN; }
      pressed = Boolean(held.jump);
      const from = me.y, floor = under(me.x, me.z, from); if (!me.air && floor < me.y - DROP) { me.air = true; me.vy = 0; }
      if (!me.air) { me.burn = 0; me.burnt = false; me.y += (floor - me.y) * (1 - Math.exp(-dt * 14)); return me; }
      if (me.burn > 0) { me.vy += climb * Math.min(dt, me.burn); me.burn = Math.max(0, me.burn - dt); }
      me.y += me.vy * dt - (gravity * dt * dt) / 2; me.vy -= gravity * dt; if (wades) { const top = level(me.x, me.z), in_ = Math.max(0, Math.min(1, (top - me.y) / FLOAT)); if (from >= top && me.y < top) me.fell = Math.max(me.fell, -me.vy); if (in_ > 0 && me.vy < 0) me.vy = sinks(me.vy, dt, in_, gravity); } if (me.vy > 0 && solid.over?.(me.x, me.z, me.y)) { me.y = from; me.vy = 0; }
      if (me.y <= floor) { me.y = floor; if (me.vy <= 0) { me.air = false; me.vy = 0; } } return me;
    },
  };
};
