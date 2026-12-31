/*! Open Historia — rockets on their way, from the tube to where they burst © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What they meet and whom they hurt comes from outside (fight.js); here is how they fly and how that looks.
import { Mesh, Quaternion, Vector3 } from "three";
import { rocketOf } from "./launcher.js";
import { warheadOf } from "./nuke.js";

const SLOW = 0.4, AHEAD = new Vector3(0, 0, -1);
/** How far a rocket has come after so many seconds: it leaves the tube at `SLOW` of its speed and has all of it half a second later. */
export const flownIn = (seconds, speed) => { const t = Math.min(seconds, 0.5); return speed * (SLOW * t + (1 - SLOW) * t * t + Math.max(0, seconds - 0.5)); };
/** How hard a burst hits whoever is `far` from its middle: all of it there, nothing at `wide`. */
export const harmAt = (harm, far, wide) => (wide > 0 ? harm * Math.max(0, 1 - far / wide) : 0);
/** `meets(from, way, far)`: the first thing in the way on that stretch, { far, … }, or null; `lands(at, way, arm, hit, feel)`: it bursts there, as the weapon it came from does (sheets.js); `trail(at, way)`: what it leaves in the air (blast.js). */
export const createRockets = ({ scene, stuff, sparks, trail, meets, lands }) => {
  const shapes = new Map(); let idle = []; const flying = [], turn = new Quaternion(), to = new Vector3();
  const body = (kind) => { const had = idle.findIndex((mesh) => mesh.userData.kind === kind); if (had >= 0) return idle.splice(had, 1)[0]; if (!shapes.has(kind)) shapes.set(kind, (kind === "nuke" ? warheadOf : rocketOf)({ flies: true }).done()); const mesh = new Mesh(shapes.get(kind), stuff); mesh.userData.kind = kind; mesh.frustumCulled = false; scene.add(mesh); return mesh; }, gone = (one) => { one.mesh.visible = false; idle.push(one.mesh); };
  return {
    flying,
    /** One is off: it goes where he looks (`from` his eye along `way`), and is seen to come out at `tip`. `ends`: how far off the wall or the ground is there. */
    launch({ from, way, tip, arm, ends, feel }) { const mesh = body(arm.id), begins = Math.max(0, tip.reduce((sum, v, k) => sum + (v - from[k]) * way[k], 0)); mesh.quaternion.copy(turn.setFromUnitVectors(AHEAD, to.set(...way))); mesh.visible = false; flying.push({ from, way, arm, feel, ends, begins, off: tip.map((v, k) => v - from[k] - way[k] * begins), age: 0, went: 0, puffs: begins, mesh }); },
    step(dt) {
      for (let n = flying.length - 1; n >= 0; n -= 1) {
        const one = flying[n], { from, way, arm } = one; one.age += dt; const now = Math.min(one.ends, one.begins + flownIn(one.age, arm.flies)), at = (far) => from.map((v, k) => v + way[k] * far), back = Math.min(0.05, one.went), hit = meets(at(one.went - back), way, now - one.went + back);
        // (Where it is drawn: beside his eye at first, on the line he aimed along soon after.)
        const seen = (far) => { const aside = Math.exp((one.begins - far) / 9); return at(far).map((v, k) => v + one.off[k] * aside); };
        if (hit || now >= one.ends) { flying.splice(n, 1); gone(one); lands(at(hit ? one.went - back + hit.far : one.ends), way, arm, hit, one.feel); continue; }
        one.went = now; const p = seen(now); one.mesh.position.set(...p); one.mesh.visible = true; one.mesh.updateMatrixWorld(true); for (; one.puffs < now - 0.4; one.puffs += 0.55) trail(seen(one.puffs), way); sparks.flame(seen(now - 0.42), way);
      }
    },
    clear() { for (const one of flying.splice(0)) gone(one); },
    dispose() { for (const one of [...flying, ...idle.map((mesh) => ({ mesh }))]) one.mesh.removeFromParent(); flying.length = 0; idle = []; for (const shape of shapes.values()) shape.dispose(); shapes.clear(); },
  };
};
