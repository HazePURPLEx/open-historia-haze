/*! Open Historia — the Fate Engine's battles: seen from above, where one looks at it from, and what the keys mean there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Two places to look from, in the same fight: from above, and from behind the ship he flies. Either way W and S go ahead and back, A and D turn, and it aims at the spot on the battle's level that lies under the pointer.
// For battle/scene.js: createBattleScene(canvas, { …, kit, view: ABOVE_VIEW }).
import * as THREE from "three";
import { createHeavyLook, HEAVY_ROOMS, HEAVY_SHAPES, heavyOf } from "./heavy.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ease = (rate, dt) => 1 - Math.exp(-rate * dt), clamp = (v, low, high) => Math.max(low, Math.min(high, v));
// How far over the battle he looks from (lengths), how much from the side, and how far the picture goes ahead of his ship towards where he points.
const FAR = [300, 1250], LEAN = 0.26, AHEAD = 0.2, FLATTEST = 900;
export const ABOVE_VIEW = Object.freeze({
  shapes: HEAVY_SHAPES, rooms: HEAVY_ROOMS,
  create: (lent) => {
    const { camera, calm } = lent, looks = createHeavyLook(lent), middle = V(), a = V(), b = V(), aim = V(), from = { at: V(), turn: new THREE.Quaternion() }, to = { at: V(), turn: new THREE.Quaternion() }, eye = new THREE.PerspectiveCamera(), front = V(); let over = 640, far = 640, behind = false, t = 0, began = false, last = null;
    return {
      ...looks, draw: (state, dt) => looks.draw(dt, heavyOf(state)), get behind() { return behind; }, get high() { return t < 0.5; }, aim,
      clear: () => { looks.clear(); began = false; },
      /** The one key: from above to behind his ship and back. */
      turnRound: () => { behind = !behind; }, nearer: (by) => { over = clamp(over * by, ...FAR); },
      // Where he points, on the level of the battle. (Over the edge of the level it is as far off as one can see.)
      input: (state, held, pointer, ray) => {
        const { at, up } = state.frame, down = ray.direction.dot(up), along = down < -1e-4 ? -a.copy(ray.origin).sub(at).dot(up) / down : Infinity, one = state.kit.flown(state);
        if (along < 4000) aim.copy(ray.origin).addScaledVector(ray.direction, along); else if (one) aim.copy(ray.direction).addScaledVector(up, -down).normalize().multiplyScalar(FLATTEST).add(one.at);
        return { turn: (held.left ? 1 : 0) - (held.right ? 1 : 0), go: (held.ahead ? 1 : 0) - (held.back ? 1 : 0), fire: Boolean(held.fire), arms: [Boolean(held.first), Boolean(held.second)], aim };
      },
      /** What draws containers to it: the ship he flies. */
      takes: (state) => { const one = state.kit.flown(state); return one ? { at: one.at, way: one.way, pulls: one.k.half[2] + 90, aboard: one.k.half[0] + 6 } : null; },
      look: (state, dt, pointer) => {
        const { frame } = state, one = state.kit.flown(state) || last; last = one; far += (over - far) * ease(6, dt); t = clamp(t + (behind ? 1 : -1) * dt * (calm ? 9 : 1.5), 0, 1);
        if (one) { a.copy(one.at); if (!behind) a.addScaledVector(b.copy(frame.ahead).cross(frame.up), pointer.x * far * AHEAD * camera.aspect).addScaledVector(frame.ahead, pointer.y * far * AHEAD); if (!began) { middle.copy(a); front.copy(one.front); } middle.lerp(a, ease(3.2, dt)); front.lerp(one.front, ease(2.6, dt)).normalize(); began = true; }
        eye.up.copy(frame.ahead); eye.position.copy(middle).addScaledVector(frame.up, far * Math.cos(LEAN)).addScaledVector(frame.ahead, -far * Math.sin(LEAN)); eye.lookAt(middle); from.at.copy(eye.position); from.turn.copy(eye.quaternion); if (t <= 0 || !one) { camera.position.copy(from.at); camera.quaternion.copy(from.turn); return; }
        const l = one.k.half[2]; eye.up.copy(frame.up); eye.position.copy(one.at).addScaledVector(front, -l * 2.3 - 16).addScaledVector(frame.up, l * 0.75 + 9); eye.lookAt(b.copy(one.at).addScaledVector(front, l * 3 + 60)); eye.rotateY(-pointer.x * 0.22); eye.rotateX(pointer.y * 0.1); to.at.copy(eye.position); to.turn.copy(eye.quaternion); const s = t * t * (3 - 2 * t); camera.position.copy(from.at).lerp(to.at, s); camera.quaternion.copy(from.turn).slerp(to.turn, s);
      },
    };
  },
});
