/*! Open Historia — the Maw, as it would look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A worm of steel that opens along +x: its body is built in mawBody.js, and winds slowly behind its mouth. `charge`: the fire in its throat; `open`: how far its hooks stand apart, 0 shut to 1 wide.
import * as THREE from "three";
import { lights, plain } from "../../works/real/kit.js";
import { metal, OVER_WORLD, shadowed, TURN } from "./large.js";
import { bases, ended } from "./plates.js";
import { HOOK, HOOKS, mawShapes, MOUTH } from "./mawBody.js";

// (Its head stays where it is.)
const WINDS = `vec3 bent(vec3 a) { float k = smoothstep(.18, 1.1, distance(a, vec3(${MOUTH.at.map((v) => v.toFixed(3)).join(", ")}))); a.z += .075 * k * sin(a.x * 2.6 + a.y * 3.4 - seconds * .55); a.y += .035 * k * sin(a.x * 3.1 - seconds * .4); return a; }`;
export const createMaw = ({ metres = 0 } = {}) => {
  const { all, own } = bases(metres), charge = { value: 1 }, fine = metres > 0, shadow = shadowed(all, { reach: 1.25, size: fine ? 2048 : 1024, bounce: OVER_WORLD, bend: WINDS }), shapes = mawShapes(fine), its = { pale: fine ? 1.25 : 1.75, warm: true, charge };
  const lit = (at) => `{ vec3 to_ = vec3(${MOUTH.fire.map((v) => v.toFixed(3)).join(", ")}) - ${at}; float far_ = dot(to_, to_); own += c * vec3(1., .36, .08) * charge * .055 / (.012 + far_) * smoothstep(.5, .1, far_); }`;
  const body = plain(shapes.body, metal(all, shadow, { ...its, bend: WINDS, more: lit("o") })), steel = metal(all, shadow, its), hooks = Array.from({ length: HOOKS }, (_, n) => { const turn = new THREE.Group(), one = plain(shapes.hook, steel); turn.rotation.x = -((n + 0.5) / HOOKS) * TURN; turn.position.set(0, MOUTH.at[1], MOUTH.at[2]); one.position.set(HOOK[0], HOOK[1] - MOUTH.at[1], HOOK[2] - MOUTH.at[2]); turn.add(one); return turn; });
  const fire = lights({ ...all, much: { get value() { return all.much.value * charge.value; } } }, [{ at: MOUTH.fire, size: 0.5, tint: [1, 0.42, 0.1] }], { heart: 12 });
  const work = ended(all, own, [body, ...hooks, fire]), { set, dispose } = work; shadow.watch(work.back, [body, ...hooks.map((one) => one.children[0])]); let last = 0;
  work.set = ({ charge: how = 1, open = 0.35, ...more }) => { charge.value = (more.built ?? 1) < 1 ? 0 : 0.3 + 0.7 * how; for (const one of hooks) one.children[0].rotation.y = 0.42 * open - 0.12; const { seconds = 0 } = more; if (Math.abs(seconds - last) > 0.2) { last = seconds; shadow.stir(); } fire.visible = charge.value > 0.003; set(more); };
  work.dispose = () => { shadow.dispose(); dispose(); }; return work;
};
