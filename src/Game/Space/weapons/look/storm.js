/*! Open Historia — the Storm Crown, as it would look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It hangs over a world (which is below, along -y): its body is built in stormBody.js. `charge`: how much of the storm is wound up in it; arcs go from needle to needle, and with `reach`, how far down the clouds are, strokes go down into them.
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { lights, plain } from "../../works/real/kit.js";
import { bolt, metal, OVER_WORLD, shadowed, threads, TURN } from "./large.js";
import { bases, ended } from "./plates.js";
import { ARMS, HEART, stormShape, TIPS } from "./stormBody.js";

export const createStorm = ({ metres = 0 } = {}) => {
  const { all, own } = bases(metres), charge = { value: 1 }, fine = metres > 0, dice = sameDice(43), shadow = shadowed(all, { reach: 1.35, size: fine ? 2048 : 1024, bounce: OVER_WORLD });
  const body = plain(stormShape(fine), metal(all, shadow, { pale: fine ? 1.3 : 1.7, charge, more: `own += c * vec3(.4, .7, 1.4) * charge * 1.1 * smoothstep(.75, .15, length(o.xz)) * smoothstep(.45, -.3, o.y);` }));
  const arcs = threads(all, TIPS.flatMap((tip, n) => [...bolt(dice, tip, HEART, { wide: 0.02, much: 0.75, deep: 6, rough: 0.2, when: n * 2 }), ...bolt(dice, tip, TIPS[(n + 1) % ARMS], { wide: 0.016, much: 0.6, deep: 6, rough: 0.2, when: n * 2 + 1 })]), { strikes: ARMS * 2, on: charge });
  const shines = lights({ ...all, much: { get value() { return all.much.value * charge.value; } } }, [...TIPS.map((at) => ({ at, size: 0.16, tint: [0.12, 0.3, 0.75] })), { at: HEART, size: 0.4, tint: [0.12, 0.32, 0.8] }]);
  const work = ended(all, own, [body, arcs, shines]), { set, dispose } = work; let strokes = null, deep = 0; shadow.watch(work.back, [body]);
  // (Made anew only where the clouds are further off or nearer than they were.)
  const strikesTo = (reach) => { if (Math.abs(reach - deep) < 0.02) return; deep = reach; if (strokes) { work.back.remove(strokes); strokes.geometry.dispose(); strokes.material.dispose(); strokes = null; } if (!reach) return; const its = sameDice(47), order = arcs.renderOrder; strokes = threads(all, [...TIPS, HEART].flatMap((tip, n) => { const a = its() * TURN, far = n < ARMS ? 0.25 + 0.7 * its() : 0.1; return bolt(its, tip, [Math.cos(a) * far, -reach, Math.sin(a) * far], { wide: n < ARMS ? 0.045 : 0.08, much: 1.1, when: n, rough: 0.14 }); }), { strikes: ARMS + 1, on: charge }); strokes.renderOrder = order; work.back.add(strokes); };
  work.set = ({ charge: how = 1, reach = 0, ...more }) => { charge.value = (more.built ?? 1) < 1 ? 0 : 0.12 + 0.88 * how; strikesTo(reach); arcs.visible = shines.visible = charge.value > 0.003; if (strokes) strokes.visible = arcs.visible; set(more); };
  work.dispose = () => { shadow.dispose(); dispose(); }; return work;
};
