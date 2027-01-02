/*! Open Historia — first person: his empty left hand, that goes out to what he touches or takes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It comes from beside him, lies on the thing or closes round it, and goes back. What happens (`does`) happens at the moment it gets there. It can also be held up before him, for a power.
import { Group } from "three";
import { createFreeHand } from "../arms/hands.js";

const soft = (t) => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); }, mix = (a, b, t) => a + (b - a) * t;
/** Seconds: until it is there, how long it stays, until it is gone again. */
export const REACH = Object.freeze({ there: 0.3, stays: 0.24, back: 0.34 });
// Where the palm is before his eye (x, y, z in metres), and how it is turned (up, aside, round).
const REST = [-0.3, -0.5, -0.24, 0.2, -0.3, 0.2], TOUCH = [-0.045, -0.075, -0.47, 1.05, -0.12, -0.06], TAKE = [-0.03, -0.1, -0.45, 0.12, -0.12, -0.5], HELD = [-0.19, -0.145, -0.42, 1.0, -0.42, -0.28], THROWN = [-0.11, -0.085, -0.5, 1.15, -0.2, -0.16], FAR = 2;
export const createReach = ({ scene, camera, stuff }) => {
  const root = new Group(), hand = new Group(), { open, grasp } = createFreeHand(stuff); hand.add(open, grasp); root.add(hand); root.visible = false; root.userData.unshot = true; scene.add(root); let at = -1, way = TOUCH, does = null, up = 0, raised = false, throws = 0, seconds = 0; const now = [...REST];
  return {
    root, /** 0 to 1: how far it is out, for whoever lowers what the other hand holds. */ get out() { return at < 0 ? 0 : at < REACH.there ? soft(at / REACH.there) : 1 - soft((at - REACH.there - REACH.stays) / REACH.back); }, get busy() { return at >= 0; },
    /** It goes out; `then` happens when it is there. False: it is still out. */ goes(how, then) { if (at >= 0) return false; at = 0; way = how === "take" ? TAKE : TOUCH; does = then; return true; },
    /** Held up before him, or let down. */ raises(on) { raised = on; }, thrusts() { throws = 1; }, get raised() { return up; },
    step(dt) { seconds += dt; up += ((raised ? 1 : 0) - up) * (1 - Math.exp(-dt * 9)); if (up < 0.004) up = 0; throws *= Math.exp(-dt * 6); if (at < 0) return; const was = at; at += dt; if (was < REACH.there && at >= REACH.there) { const then = does; does = null; then?.(); } if (at > REACH.there + REACH.stays + REACH.back) at = -1; },
    /** Once his eye is where it is in this picture. */
    show(me) {
      const { out } = this; root.visible = out > 0 || up > 0; if (!root.visible) return; const bob = me.steps * 4.2, walks = Math.min(1, Math.hypot(me.vx, me.vz) / 2); for (let k = 0; k < 6; k += 1) now[k] = mix(mix(REST[k], mix(HELD[k], THROWN[k], throws), up), way[k], out);
      const closes = way === TAKE && out > 0 && at >= REACH.there - 0.03; open.visible = !closes; grasp.visible = closes; /* (What he has taken comes back to him.) */ if (closes) now[2] += 0.05 * soft((at - REACH.there) / REACH.stays);
      hand.position.set(now[0] + Math.cos(bob * 0.5) * 0.006 * walks, now[1] + Math.sin(bob) * 0.005 * walks + Math.sin(seconds * 1.5) * 0.002 * up, now[2]); hand.rotation.set(now[3], now[4], now[5], "YXZ"); const scale = (Math.tan((camera.fov * Math.PI) / 360) / Math.tan((62 * Math.PI) / 360)) * FAR; root.position.copy(camera.position); root.quaternion.copy(camera.quaternion); root.scale.set(scale, scale, FAR); root.updateMatrixWorld(true);
    },
    dispose() { root.removeFromParent(); for (const one of [open, grasp]) for (const mesh of one.children) mesh.geometry.dispose?.(); },
  };
};
