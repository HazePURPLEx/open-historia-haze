/*! Open Historia — the Fate Engine's battles: which way a battle on one level lies, at the world it is fought at © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// From above one wants the dark sky behind the ships, so that shots and beams stand out, the Sun on their backs, and the great world ahead once one looks from behind his ship. So the level is turned until that is so; where the battle is stays as fly/battle/where.js withBattle has it.
import * as THREE from "three";

const V = (...at) => new THREE.Vector3(...at), SIDE = 0.72, LEAN = 0.26, HIGH = 0.34;
/** `place`: as withBattle gives it. Gives the same, with another `up` and `ahead`. */
export const withLevel = (place) => {
  const at = V(...place.battle.at), sun = V(...place.sun).normalize(), balls = place.balls.map((one) => { const way = V(...(one.at?.toArray?.() || one.at || [0, 0, 0])).sub(at), far = way.length(); return { way: way.divideScalar(far), wide: Math.asin(Math.min(1, one.r / far)) }; }), great = balls[1] || balls[0]; let best = null, most = -Infinity;
  for (let n = 0; n < 1500; n += 1) {
    const y = 1 - (2 * (n + 0.5)) / 1500, r = Math.sqrt(1 - y * y), up = V(Math.cos(n * 2.39996) * r, y, Math.sin(n * 2.39996) * r), ahead = great.way.clone().addScaledVector(up, -great.way.dot(up)); if (ahead.lengthSq() < 0.04) continue; ahead.normalize(); const looks = up.clone().multiplyScalar(-Math.cos(LEAN)).addScaledVector(ahead, Math.sin(LEAN));
    // (A world in the picture from above counts against it by how far it comes in; the Sun should stand well over the level, and the great world not far over or under it.)
    const score = -balls.reduce((sum, { way, wide }) => sum + Math.max(0, SIDE + wide - way.angleTo(looks)), 0) * 4 + Math.min(0.75, sun.dot(up)) * 2 - Math.abs(great.way.dot(up) - 0.05) * 1.5 - Math.max(0, HIGH - sun.dot(up)) * 3; if (score > most) { most = score; best = { up, ahead }; }
  }
  return { ...place, battle: { ...place.battle, up: best.up.toArray(), ahead: best.ahead.toArray() } };
};
