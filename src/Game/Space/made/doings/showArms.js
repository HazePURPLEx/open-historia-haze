/*! Open Historia — made worlds: a people's own weapons, on show in its shop © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// They are the very weapons he then has in his hand (arms/models.js).
import { Box3, Group, Vector3, Vector4 } from "three";
import { armsOfThe } from "../../../../runtime/carriedArms.js";
import { createArmStuff } from "../../arms/kit.js";
import { createArm } from "../../arms/models.js";
import { fitted } from "../look.js";

/** For rooms.js `fill`. `shown`: [{ look, at, turn, stands }]: `stands`: it turns slowly under its glass, a blade upright. */
export const fillArms = (who, shown) => ({ group, look, made }) => {
  const stuff = createArmStuff({ ...made.all, airy: { value: new Vector4(1, 0.2, 0, 0) } }), kinds = new Map(armsOfThe(who).map((one) => [one.look, one.kind])), all = []; if (made.all.toSun) fitted(stuff, made.all); void look;
  for (const one of shown) {
    const kind = kinds.get(one.look); if (!kind) continue; const arm = createArm(kind, { stuff, look: one.look }), holder = new Group(), laid = new Group(), blade = kind === "blade"; laid.add(arm.group); laid.rotation.x = one.upright ? Math.PI / 2 : blade && !one.stands ? -Math.PI / 2 : 0;
    // (Measured, put in the middle of its case, and no larger than what the case has room for: `fits` [how long, how high].)
    laid.updateMatrixWorld(true); const box = new Box3().setFromObject(laid, true), size = box.getSize(new Vector3()), sides = [Math.hypot(size.x, size.z), size.y], [long, high] = one.upright || (blade && one.stands) ? [sides[1], sides[0]] : sides, k = Math.min(1.35, one.fits[0] / long, one.fits[1] / high); laid.position.copy(box.getCenter(new Vector3())).multiplyScalar(-1); holder.add(laid); holder.scale.setScalar(k);
    holder.position.set(...one.at); holder.rotation.y = one.turn || 0; group.add(holder); all.push({ ...one, kind, arm, holder });
  }
  return { all, turn(seconds) { for (const one of all) if (one.stands) one.holder.rotation.y = one.turn + seconds * 0.25; }, dispose() { for (const { arm } of all) arm.dispose(); stuff.dispose(); } };
};
