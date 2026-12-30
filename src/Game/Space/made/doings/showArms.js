/*! Open Historia — made worlds: a people's own weapons, on show in its shop © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// They are the very weapons he then has in his hand (arms/models.js).
import { Group, Vector4 } from "three";
import { armsOfThe } from "../../../../runtime/carriedArms.js";
import { createArmStuff } from "../../arms/kit.js";
import { createArm } from "../../arms/models.js";
import { fitted } from "../look.js";

/** For rooms.js `fill`. `shown`: [{ look, at, turn, stands }]: `stands`: it turns slowly under its glass, a blade upright. */
export const fillArms = (who, shown) => ({ group, look, made }) => {
  const stuff = createArmStuff({ ...made.all, airy: { value: new Vector4(1, 0.2, 0, 0) } }), kinds = new Map(armsOfThe(who).map((one) => [one.look, one.kind])), all = []; if (made.all.toSun) fitted(stuff, made.all); void look;
  for (const one of shown) { const kind = kinds.get(one.look); if (!kind) continue; const arm = createArm(kind, { stuff, look: one.look }), holder = new Group(); arm.group.position.z = 0.3; holder.add(arm.group); holder.position.set(...one.at); holder.rotation.y = one.turn || 0; holder.scale.setScalar(one.upright ? 1 : 1.25); if (kind === "blade") { arm.group.position.set(0, 0, 0); arm.group.rotation.x = one.stands ? 0 : -Math.PI / 2; } if (one.upright) { arm.group.position.set(0, 0, 0); arm.group.rotation.x = Math.PI / 2; arm.group.position.y = -0.2; } group.add(holder); all.push({ ...one, kind, arm, holder }); }
  return { all, turn(seconds) { for (const one of all) if (one.stands) one.holder.rotation.y = one.turn + seconds * 0.25; }, dispose() { for (const { arm } of all) arm.dispose(); stuff.dispose(); } };
};
