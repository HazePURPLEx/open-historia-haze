/*! Open Historia — the way his ship flies down to a place on a world, as far as the clouds close round it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Round the world and down to the place, at first out in space and at the end just over its clouds. Pure: fly/scene.js puts his ship and the camera where this says. All of it from the middle of that world.
import { Matrix4, Quaternion, Vector3 } from "three";
import { CLOSED } from "./phases.js";

const RAD = Math.PI / 180, STEPS = 120, NEAR = 0.012, AWAY = 24, SHORT = 2.6, LONG = 6.5;   // (`NEAR`: how high he is at the end, in parts of the world's half width. `AWAY`: so many degrees before the place he is low already.)
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** From one way out of the middle of a ball to another, `k` 0 to 1, over the ball. */
export const overBall = (from, to, k) => { const angle = from.angleTo(to); if (angle < 1e-5) return to.clone(); const side = to.clone().addScaledVector(from, -from.dot(to)); if (side.lengthSq() < 1e-8) side.set(-from.y, from.z, from.x).addScaledVector(from, -side.dot(from)); return from.clone().multiplyScalar(Math.cos(angle * k)).addScaledVector(side.normalize(), Math.sin(angle * k)); };
/** `at`, `turn`: where he is and which way his ship points; `r`: the world's half width; `to`: which way the place lies. `lead`: so many seconds he flies before the air begins to glow. */
export const createDive = ({ at, turn, r, to }) => {
  const from = at.clone().normalize(), high = at.length() - r, low = r * NEAR, end = to.clone().normalize(), off = from.angleTo(end), bend = overBall(end, from, Math.min(0.5, (AWAY * RAD) / Math.max(off, 1e-3))), far = off / Math.PI, lead = SHORT + (LONG - SHORT) * far, whole = lead + CLOSED;
  // (He gathers speed, and slows a little where the air is.)
  const gone = [0]; for (let n = 1; n <= STEPS; n += 1) { const p = (n - 0.5) / STEPS; gone.push(gone.at(-1) + smooth(-0.02, 0.28, p) * (1 - 0.55 * smooth(0.5, 1, p))); }
  const along = (p) => { const v = clamp(p, 0, 1) * STEPS, n = Math.min(STEPS - 1, Math.floor(v)); return (gone[n] + (gone[n + 1] - gone[n]) * (v - n)) / gone[STEPS]; };
  const where = (seconds) => { const s = along(seconds / whole), out = overBall(overBall(from, bend, s), overBall(bend, end, s), s); return out.multiplyScalar(r + low + (high - low) * (1 - s) ** 1.7); };
  const way = new Vector3(), up = new Vector3(), looks = new Matrix4(), faces = new Quaternion(), zero = new Vector3(), /* (Which way it goes on over the ground: where he falls straight down, that is what is up for him.) */ on = end.clone().sub(from); if (off < 0.05) on.set(0, 0, -1).applyQuaternion(turn); on.addScaledVector(from, -on.dot(from)); if (on.lengthSq() < 1e-6) on.set(0, 1, 0).applyQuaternion(turn); on.normalize();
  return {
    lead, whole, where,
    /** Where he is then, and how his ship lies: it turns from how it lay into the way it flies. */
    now(seconds) { const here = where(seconds), next = where(Math.min(whole, seconds) + 0.05), last = where(Math.min(whole, seconds) - 0.05); way.copy(next).sub(last); up.copy(here).normalize().addScaledVector(on, 0.5); if (way.lengthSq() > 1e-12) { looks.lookAt(zero, way, up); faces.setFromRotationMatrix(looks); } return { at: here, turn: turn.clone().slerp(faces, smooth(0, 2.2, seconds)), quick: way.length() / 0.1 }; },
  };
};
