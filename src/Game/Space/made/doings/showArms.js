/*! Open Historia — made worlds: a people's own weapons, on show in its shop © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// They are the very weapons he then has in his hand (arms/models.js).
import { Box3, Group, Vector3, Vector4 } from "three";
import { armsOfThe } from "../../../../runtime/carriedArms.js";
import { atOnce } from "../../../../runtime/quiet.js";
import { createArmStuff } from "../../arms/kit.js";
import { createArm } from "../../arms/models.js";
import { thingAs } from "../inside/seen.js";
import { fitted } from "../look.js";

/** For rooms.js `fill`. `shown`: [{ look, at, turn, stands }]: `stands`: it turns slowly under its glass, a blade upright. */
export const fillArms = (who, shown, over = null) => { const steps = fillsArms(who, shown, over); return Object.assign((into) => atOnce(steps(into)), { /** In pieces, for whoever can wait (runtime/quiet.js). */ steps }); };
const fillsArms = (who, shown, over) => function* ({ group, look, made }) {
  const stuff = createArmStuff({ ...made.all, airy: { value: new Vector4(1, 0.2, 0, 0) } }), kinds = new Map(armsOfThe(who).map((one) => [one.look, one.kind])), all = [], own_ = []; if (made.all.toSun) fitted(stuff, made.all); void look;
  for (const one of shown) {
    yield;     const kind = kinds.get(one.look); if (!kind) continue; const arm = createArm(kind, { stuff, look: one.look }), holder = new Group(), laid = new Group(), blade = kind === "blade"; laid.add(arm.group); laid.rotation.x = one.upright ? Math.PI / 2 : blade && !one.stands ? -Math.PI / 2 : 0;
    // (Measured, put in the middle of its case, and no larger than what the case has room for: `fits` [how long, how high].)
    laid.updateMatrixWorld(true); const box = new Box3().setFromObject(laid, true), size = box.getSize(new Vector3()), sides = [Math.hypot(size.x, size.z), size.y], [long, high] = one.upright || (blade && one.stands) ? [sides[1], sides[0]] : sides, k = Math.min(1.35, one.fits[0] / long, one.fits[1] / high); laid.position.copy(box.getCenter(new Vector3())).multiplyScalar(-1); holder.add(laid); holder.scale.setScalar(k);
    holder.position.set(...one.at); holder.rotation.y = one.turn || 0; group.add(holder); const meshes = []; arm.group.traverse((mesh) => { if (mesh.isMesh && mesh.material === stuff) meshes.push(mesh); }); for (const mesh of meshes) { yield; const g = thingAs(mesh); if (g) own_.push(g); } all.push({ ...one, kind, arm, holder, size: [size.x * k, size.y * k, size.z * k] });
  }
  // (Whichever he looks at on the list hangs large over the counter: `over` is where.)
  let shows = null; const wares = all.map(({ look: own, at, size, holder }) => ({ id: `${who}-${own}`, at, size, holder })), show = (look_) => { if (shows?.look === look_) return; if (shows) { shows.holder.removeFromParent(); shows.arm.dispose(); shows = null; } const kind = kinds.get(look_); if (!kind || !over) return; const arm = createArm(kind, { stuff, look: look_ }), holder = new Group(), laid = new Group(); laid.add(arm.group); laid.updateMatrixWorld(true); laid.position.copy(new Box3().setFromObject(laid, true).getCenter(new Vector3())).multiplyScalar(-1); holder.add(laid); holder.scale.setScalar(1.3); holder.position.set(...over); group.add(holder); shows = { look: look_, arm, holder }; };
  return { all, /** (wares.js.) */ wares, show, turn(seconds) { if (shows) { shows.holder.rotation.y = seconds * 0.6 + 0.8; shows.holder.position.y = over[1] + 0.03 * Math.sin(seconds * 1.4); } for (const one of all) if (one.stands) one.holder.rotation.y = one.turn + seconds * 0.25; }, dispose() { show(""); for (const g of own_) g.dispose(); for (const { arm } of all) arm.dispose(); stuff.dispose(); } };
};
