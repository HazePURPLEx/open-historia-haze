/*! Open Historia — the Grasp, as it would look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Five jointed fingers under one palm: its body is built in graspBody.js. `open`: 0 closed round a moon, 1 spread wide; `charge`: how hard its engines burn; `held`: how much of the moon in it is there.
import * as THREE from "three";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { plain } from "../../works/real/kit.js";
import { metal, shadowed } from "./large.js";
import { bases, ended } from "./plates.js";
import { FINGERS, graspShapes, HELD, HINGES, JETS, turnOf } from "./graspBody.js";
import { crust, lump, plume } from "./rock.js";

// How far each joint turns as it opens.
const OPENS = [0.34, 0.2, 0.24, 0.3, 0.42];
export const createGrasp = ({ metres = 0 } = {}) => {
  const { all, own } = bases(metres), charge = { value: 1 }, fine = metres > 0, shadow = shadowed(all, { reach: 1.75, size: fine ? 2048 : 1024, bounce: [0.036, 0.034, 0.032] }), shapes = graspShapes(fine), steel = metal(all, shadow, { pale: fine ? 1.2 : 1.7, charge });
  const palm = plain(shapes.palm, steel), solid = [palm], joints = [], fingers = Array.from({ length: FINGERS }, (_, n) => { const root = new THREE.Group(); root.rotation.y = turnOf(n); let under = root, was = [0, 0, 0]; shapes.parts.forEach((shape, k) => { const hinge = new THREE.Group(), one = plain(shape, steel); hinge.position.set(HINGES[k][0] - was[0], HINGES[k][1] - was[1], 0); was = HINGES[k]; hinge.add(one); under.add(hinge); under = hinge; joints.push([hinge, OPENS[k]]); solid.push(one); }); return root; });
  const stone = crust(all, { low: [0.2, 0.19, 0.18], high: [0.38, 0.37, 0.35], bare: [0.5, 0.49, 0.47], much: -0.12, by: 1.6 }); Object.assign(stone.uniforms, shadow.uniforms); stone.fragmentShader = stone.fragmentShader.replace("void main()", `${shadow.head} void main()`).replace("float nl = max(dot(f, sun), 0.)", "float nl = max(dot(f, sun), 0.) * sunlit(p, normalize(n))");
  const moon = plain(lump(sameDice(29), [HELD.r, HELD.r, HELD.r], [0.006, 0.008, 0.008], fine ? 160 : 80, 110), stone); moon.position.y = HELD.y; solid.push(moon);
  const jets = plume({ ...all, much: { get value() { return all.much.value * charge.value; } } }, JETS.map(([x, y, z]) => ({ at: [x, y, z], way: [x * 0.4, 1, z * 0.4], long: 0.85, wide: 0.09, from: 0.036, hot: 1.5 })), { hue: [0.2, 0.5, 1], speed: 3 });
  const work = ended(all, own, [palm, ...fingers, moon, jets]), { set, dispose } = work; shadow.watch(work.back, solid); let was = -1;
  work.set = ({ charge: how = 1, open = 0, held = 1, ...more }) => { charge.value = (more.built ?? 1) < 1 ? 0 : how; const has = (more.built ?? 1) >= 1 && held > 0; if (open !== was || has !== moon.visible) { was = open; moon.visible = has; for (const [hinge, most] of joints) hinge.rotation.z = most * open; shadow.stir(); } jets.visible = charge.value > 0.003; set(more); };
  work.dispose = () => { shadow.dispose(); dispose(); }; return work;
};
