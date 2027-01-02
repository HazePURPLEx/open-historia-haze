/*! Open Historia — stones that fly in a storm on a made world, and hit whoever stands in the open © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure, but for the dust it asks for. Its host does the harm (first/onMade.js `struck`).
/** `wind`: degrees; `every`: seconds from one to the next; `harm`: how hard, both from and to; `dust(at, way)`: one goes by his eye. */
export const createStones = ({ wind, every = [1.6, 3.2], harm = [14, 26], dust = () => {}, dice = Math.random }) => {
  let wait = 2; const pick = ([a, b]) => a + dice() * (b - a), to = (wind * Math.PI) / 180;
  /** `open`: he stands in the storm, with nothing before him; `him`: { x, z }; `eye`: [x, y, z]. Gives { harm, from: { x, z } } when one hits him, or null. */
  return { step(dt, { open, him, eye }) { if (!open) { wait = Math.max(wait, 1); return null; } wait -= dt; if (wait > 0) return null; wait = pick(every); const side = (dice() - 0.5) * 1.2, x = -Math.sin(to + side), z = Math.cos(to + side); dust([eye[0] + x * 0.72, eye[1] - 0.25, eye[2] + z * 0.72], [-x, 0.3, -z]); return { harm: pick(harm), from: { x: him.x + x * 9, z: him.z + z * 9 } }; } };
};
