/*! Open Historia — the trial of a colony one walks in: the same town from above © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. One town seen in two ways: this moves the eye between his own and one high over the town, over the ground with the mouse, the keys or a finger, and says which spot of the ground the pointer is on. What stands there and the rules are the walk's own.
import { Vector3 } from "three";
import { level } from "./ground.js";

const FAR = [38, 210], TILT = 0.92, TIME = 1.4, EDGE = 85, smooth = (k) => k * k * (3 - 2 * k);
export const createAbove = () => {
  const me = { on: false, part: 0, x: 12, z: -2, far: 105, turn: 0.45, point: null, screen: null }, eye = new Vector3(), to = new Vector3(), from = new Vector3(), look = new Vector3(), ray = new Vector3();
  const keep = () => { const l = Math.hypot(me.x, me.z); if (l > EDGE) { me.x *= EDGE / l; me.z *= EDGE / l; } me.far = Math.min(FAR[1], Math.max(FAR[0], me.far)); };
  return {
    me,
    /** Up or down again. On the way up he looks at where he stood. */
    goes(walker) { me.on = !me.on; if (me.on && me.part === 0) { me.x = walker.x * 0.5 + 6; me.z = walker.z * 0.5 - 1; } me.point = null; },
    /** Along the ground, by metres to the right and ahead as he sees it. */
    slides(right, ahead) { const s = Math.sin(me.turn), c = Math.cos(me.turn); me.x += c * right + s * ahead; me.z += s * right - c * ahead; keep(); },
    drags(dx, dy, high) { const k = (me.far * 0.93) / high; this.slides(-dx * k, (dy * k) / Math.sin(TILT)); },
    nears(by) { me.far *= by; keep(); }, turns(by) { me.turn += by; },
    step(dt, held) { me.part = Math.min(1, Math.max(0, me.part + ((me.on ? 1 : -1) * dt) / TIME)); if (!me.on) return; const fast = me.far * (held.fast ? 1.5 : 0.7) * dt; this.slides(((held.right ? 1 : 0) - (held.left ? 1 : 0)) * fast, ((held.ahead ? 1 : 0) - (held.back ? 1 : 0)) * fast); },
    /** Sets the camera between his own eye, where it is now, and the one above. */
    places(camera) {
      const k = smooth(me.part); if (k === 0) return; const s = Math.sin(me.turn), c = Math.cos(me.turn), out = Math.cos(TILT) * me.far; from.copy(camera.position); camera.getWorldDirection(look).multiplyScalar(20).add(from);
      eye.set(me.x - s * out, Math.sin(TILT) * me.far, me.z + c * out); to.set(me.x, 0, me.z); camera.position.lerpVectors(from, eye, k); camera.position.y = from.y + (eye.y - from.y) * k ** 0.7; camera.lookAt(look.lerp(to, k)); camera.updateMatrixWorld();
    },
    /** Which spot of the ground lies under a point of the picture, -1 to 1 each way; null for the sky. */
    ground(camera, x, y) { ray.set(x, y, 0.5).unproject(camera).sub(camera.position).normalize(); if (ray.y > -0.05) return null; let t = -camera.position.y / ray.y; for (let n = 0; n < 4; n += 1) t = (level(camera.position.x + ray.x * t, camera.position.z + ray.z * t) - camera.position.y) / ray.y; return { x: camera.position.x + ray.x * t, z: camera.position.z + ray.z * t }; },
  };
};
