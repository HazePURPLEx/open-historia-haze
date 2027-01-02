/*! Open Historia — the Knell, as it would look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A tuning fork that hangs over a world (below, along -y): its body is built in knellBody.js. `charge`: how its hammers glow; `rings`: how hard its two towers swing.
import { lights, plain } from "../../works/real/kit.js";
import { metal, OVER_WORLD, shadowed } from "./large.js";
import { bases, ended } from "./plates.js";
import { knellShape, PRONG } from "./knellBody.js";

// (Against each other, as a fork's do, and the more the further down.)
const SWING = "uniform float swing; vec3 bent(vec3 a) { float k = clamp((.22 - a.y) / 1.22, 0., 1.); a.x += sign(a.x) * swing * .034 * k * k * sin(seconds * 26.); return a; }";
export const createKnell = ({ metres = 0 } = {}) => {
  const { all, own } = bases(metres), charge = { value: 1 }, swing = { value: 0 }, fine = metres > 0, shadow = shadowed(all, { reach: 1.3, size: fine ? 2048 : 1024, bounce: OVER_WORLD, bend: SWING, uniforms: { swing } });
  const body = plain(knellShape(fine), metal(all, shadow, { pale: fine ? 1.5 : 1.8, charge, bend: SWING, uniforms: { swing }, more: `own += c * vec3(.35, .62, 1.3) * charge * 1.4 * smoothstep(${(PRONG.out * 1.15).toFixed(3)}, ${(PRONG.out * 0.6).toFixed(3)}, abs(o.x)) * smoothstep(.45, .1, o.y);` }));
  const shines = lights({ ...all, much: { get value() { return all.much.value * charge.value; } } }, [-1, 1].map((side) => ({ at: [side * PRONG.out, PRONG.low, 0], size: 0.22, tint: [0.12, 0.3, 0.75] })));
  const work = ended(all, own, [body, shines]), { set, dispose } = work; shadow.watch(work.back, [body]);
  work.set = ({ charge: how = 1, rings = 0, ...more }) => { charge.value = (more.built ?? 1) < 1 ? 0 : 0.2 + 0.8 * how; swing.value = rings; shines.visible = charge.value > 0.003; set(more); };
  work.dispose = () => { shadow.dispose(); dispose(); }; return work;
};
