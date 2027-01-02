/*! Open Historia — a gun tower on a weapon as large as a moon © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A round foot, an armoured house on it that turns, and four long barrels, two over two. All of it is shape (forge.js); as large as 1 it is 150 metres wide.
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { many } from "../../works/real/kit.js";
import { armour } from "../../made/ships/armour.js";
import { forge, IS } from "../../made/ships/forge.js";

let shape = null;
const build = () => {
  const F = forge({ metre: 1 / 150, dice: sameDice(12), fine: true }), B = F.frame([0, 0, 0], [0, 0, 1], [0, 1, 0]);
  F.turned([0, -0.04, 0], [0, 1, 0], [[0, 78, IS.works], [12, 78, IS.plate], [18, 72, IS.works], [18, 62], [26, 60, IS.works], [28, 54]], { many: 28 });
  for (let n = 0; n < 12; n += 1) { const a = (n / 12) * Math.PI * 2; F.block(F.at(B, Math.cos(a) * 66, Math.sin(a) * 66, 12, a), 0, 0, 14, 16, 0, 9, { is: IS.works, cut: 2 }); }
  F.block(B, -10, 0, 104, 92, 20, 62, { cut: [16, 34, 12, 12], is: IS.plate, foot: 0.6 }); F.block(B, -24, 0, 60, 66, 60, 78, { cut: [10, 14, 8, 8], is: IS.plate }); F.block(B, -50, 0, 26, 74, 20, 52, { cut: 5, is: IS.works }); F.windows(F.frame(F.on(B, 0.5, 0, 69), [1, 0, 0], [0, 0, 1]), 0, 0, 34, 5, 1);
  for (const s of [-1, 1]) { F.block(B, -4, s * 50, 72, 14, 16, 48, { cut: [8, 20, 3, 3], is: IS.plate }); F.louvres(F.frame(F.on(B, -10, s * 58, 32), [0, 0, 1], [s, 0, 0]), 0, 0, 34, 18); F.mast(F.at(B, -44, s * 24, 76), 46); for (const [z, y] of [[34, 17], [52, 15]]) { const p = F.on(B, 26, s * y, z); F.turned(p, B.X, [[0, 9, IS.works], [22, 9, IS.plate], [24, 6.5, IS.bright], [60, 5.4, IS.bright], [62, 7.2, IS.works], [74, 7.2, IS.works], [76, 4.8, IS.bright], [118, 4.2, IS.bright], [119, 6.4, IS.works], [132, 6.4, IS.works], [132, 3.4, IS.fire], [122, 2.8]], { many: 14 }); } }
  return F.done();
};
/** In the moon's own grey. `rows`: [{ at, way: which way is up there, spin, size }]. */
export const gunTowers = (all, rows, { pale = 1 } = {}) => many(shape ||= build(), armour(all, { pale, head: "uniform float charge;", uniforms: { charge: { value: 0.5 } }, more: "c = vec3(dot(c, vec3(.34))); own = own * .5 + c * .12;" }), rows);
