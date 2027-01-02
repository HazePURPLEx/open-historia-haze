/*! Open Historia — the trial of a colony one walks in: the parked buggy one gets into and drives © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. How it moves, looks and throws up dust is the rover's own (src/Game/Space/drive/, as it stands on claude/project-thread-3cnyvr); here it only learns what it stands on and what stops it in this town.
import { createFloor } from "../../../../../src/Game/Space/drive/floor.js";
import runabout from "../../../../../src/Game/Space/drive/kinds/runabout.js";
import { createRide } from "../../../../../src/Game/Space/drive/ride.js";
import { AIR, fitted } from "../../../../../src/Game/Space/made/look.js";
import { EARTH } from "../../../../../src/runtime/space/pull.js";

// Where it is parked, the way its front looks; how far the buggy's own middle may come from the town's; and how wide round it is looked for anything that could stop it.
export const PARKED = { x: 11.6, z: 26.4, yaw: 2.5 };
const SOIL = [0.30, 0.095, 0.04], DUST = "#8a4a2c", CLOSE = 3.4, TOUCH = 0.06;

/** `ground(x, z)`: how high it is there; `clear(x, z, r, y)`: where somebody so wide finds room, without the buggy itself; `edge`: how far out it may go. */
export const createDrive = async ({ made, walker, ground, clear, edge, base = "" }) => {
  // (What stands round it is asked for once a picture; far from everything nothing more has to be asked.)
  let near = false; const car = () => ride?.car || PARKED;
  const walls = (x, y, z, tell) => {
    const far = Math.hypot(x, z) - edge; if (far > 0) tell(-x / (far + edge), 0, -z / (far + edge), far);
    if (!near) return; const to = clear(x, z, TOUCH, y), dx = to.x - x, dz = to.z - z, deep = Math.hypot(dx, dz); if (deep > 1e-4) tell(dx / deep, 0, dz / deep, deep);
  };
  const floor = createFloor(null, { near() {} }, { on: ground, water: () => -1e9, walls });
  const paint = (x, z, out) => { for (let k = 0; k < 3; k += 1) out[k] = SOIL[k]; };
  let ride = null; ride = await createRide({ kind: runabout, at: PARKED, gravity: EARTH, base, place: { floor, clear, scene: made.scene, fit: (m) => fitted(m, made.all), dust: DUST, worn: 0.8, airy: true, air: { uniforms: made.all, code: AIR }, paint, shadows: () => made.shadows() } }); ride.rider(walker);
  return {
    get driving() { return ride.driving; }, get car() { return ride.car; }, offers: () => ride.offers(), use: () => ride.use(), look: (right, up) => ride.look(right, up), view: (camera) => ride.view(camera), clear: (x, z, r) => ride.clear(x, z, r), put: (at) => ride.put(at),
    /** What stops others at it: [x, z, r]. */
    get stops() { const [X, , Z] = ride.ahead, l = Math.hypot(X, Z) || 1, { x, z } = ride.car; return [-1, 0, 1].map((k) => [x + (X / l) * k * 0.9, z + (Z / l) * k * 0.9, 0.95]); },
    step(dt, held) { const { x, y, z } = car(), to = clear(x, z, CLOSE, y); near = Math.hypot(to.x - x, to.z - z) > 1e-4; ride.step(dt, held); },
  };
};
