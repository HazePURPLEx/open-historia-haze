/*! Open Historia — how the crew looks as it goes about its ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The scene maker's people, posed straight from rows of numbers (arms/gait.js, poses.js). Where they are is about.js.
import { Group } from "three";
import { v3 } from "../../../SceneMaker/js/move/math.js";
import { Body, FY, LEG, SIZE } from "../../../SceneMaker/js/move/rig.js";
import { newcomer } from "../../../SceneMaker/js/people/newcomer.js";
import { loadPeople } from "../../../SceneMaker/js/people/people.js";
import { between, buildOf, falls, goes, lies } from "../arms/gait.js";
import { INSIDES, spotBy as spotIn } from "./plan.js";
import { eases, folds, liesDown, sits, works } from "./poses.js";

const to = v3(), row = () => new Float64Array(SIZE);
// (Hung at 0, as arms/people.js has it: whole heads are drawn wrong far from there otherwise.)
const hangFree = (person) => person.root.traverse((mesh) => { if (mesh.isSkinnedMesh) { mesh.bindMode = "detached"; mesh.matrixWorldAutoUpdate = false; mesh.matrixWorld.identity(); mesh.bindMatrixInverse.copy(mesh.bindMatrix).invert(); } if (mesh.isMesh) { mesh.castShadow = mesh.receiveShadow = !mesh.userData.clear; mesh.frustumCulled = false; } });
const pose = (body, x) => { body.x.set(x); body.trunk(); for (let k = 0; k < 2; k += 1) { body.handGoal(to, k); body.arm(k, to); body.leg(k); } body.write(); };
/** What somebody has on aboard, over what goes with their name: their job shows. */
const WEARS = Object.freeze({
  pilot: { wear: { onepiece: "none", top: "tee", over: "leather", bottom: "jeans", shoes: "boots" }, colours: { top: "white", over: "brown", bottom: "charcoal", shoes: "black" } },
  gunner: { wear: { onepiece: "none", top: "vest", over: "none", bottom: "jeans", shoes: "boots" }, colours: { top: "olive", bottom: "black", shoes: "black" } },
  engineer: { wear: { onepiece: "none", top: "tee", over: "none", bottom: "jeans", shoes: "boots" }, colours: { top: "sage", bottom: "denim", shoes: "brown" } },
  doctor: { wear: { onepiece: "none", top: "shirt", over: "none", bottom: "trousers", shoes: "boots" }, colours: { top: "teal", bottom: "charcoal", shoes: "black" } },
});
export const wearsFor = (look, job) => (WEARS[job] ? { ...look, wear: { ...look.wear, ...WEARS[job].wear }, colours: { ...look.colours, ...WEARS[job].colours } } : look);
const FACES = { fine: { smile: 0.25, browIn: 0, frown: 0 }, glad: { smile: 0.75, browUp: 0.15, frown: 0 }, cross: { smile: 0, browIn: 0.65, frown: 0.45 }, hurt: { smile: 0, browIn: 0.5, frown: 0.35, blinkL: 0.55, blinkR: 0.55 } };

/** `inside`: as about.js has it. */
export const createCrew = ({ scene, base, inside = INSIDES.bastion }) => {
  const spotBy = (key) => spotIn(inside, key), all = new Map(); let from = null, gone = false;
  // The row for what somebody does where they are.
  const rowOf = (one, view, x) => {
    const at = one.spot && !one.way.length ? spotBy(one.spot) : null; if (one.dead) return x; if (one.talks && !one.way.length && at?.how !== "sit" && at?.how !== "bench" && at?.how !== "lie") return folds(x, view, one); if (!at || at.how === "stand") return at && one.luck > 0.4 ? folds(x, view, one) : goes(x, one, view);
    if (at.how === "sit") return sits(x, one, view, at.seat, "helm"); if (at.how === "bench") return eases(x, one, view, at.seat); if (at.how === "lie") return liesDown(x, one, view, at.seat); return works(x, one, view);
  };
  return {
    all,
    /** Somebody comes aboard: { id, name, who: "her" | "him", age, from, job, own: how he made them himself, if he did: { shape, look } }. */
    async add(row_) {
      from ??= await loadPeople({ base, light: false }); const { who, name, age, from: born = "", job, own = null } = row_, person = from.create(who); person.strides = true; await person.settled; const made = own || newcomer(who, name, { age, from: born }); person.setShape(made.shape); await person.setLook(own ? made.look : wearsFor(made.look, job)); await person.settled; if (gone) { person.dispose(); return null; }
      const group = new Group(), body = new Body(who).attach(person); group.add(person.root); scene.add(group); const view = { person, group, body, x: row(), next: row(), was: row(), part: 1, how: "", ...buildOf(body), eyes: 1.6 }; all.set(row_.id, view); view.first = true;
      // (The maker takes legs that lie level for legs that sit, and lays a loose hem out over the lap. Whoever lies flat has none, and it hangs as when they stand.)
      const before = person.skeleton.before; person.skeleton.before = () => { before(); if (view.how.endsWith("sickbed") || view.how === "dead") for (const { lap } of [person.worn.top, person.worn.over].filter(Boolean)) lap?.value.setScalar(0); };
      person.setFace(FACES.fine); return view;
    },
    remove(id) { const view = all.get(id); if (!view) return; view.group.removeFromParent(); view.person.dispose(); all.delete(id); },
    face(id, key) { all.get(id)?.person.setFace(FACES[key] || FACES.fine); },
    /** One moment of everybody: `folk` is about.js's. */
    step(dt, folk) {
      for (const one of folk) {
        const view = all.get(one.id); if (!view) continue; const { group, body, person } = view, how = one.dead ? "dead" : one.talks && !one.way.length ? `talks ${one.spot}` : one.way.length ? "goes" : one.spot;
        if (how !== view.how) { view.was.set(view.x); view.how = how; view.part = view.first ? 1 : 0; if (one.dead) { person.setFace({ smile: 0, browUp: 0, open: 0.2, blinkL: 1, blinkR: 1 }); view.fall = lies(row(), 1, view, one.luck, (x) => body.rest(x) - 0.02); } }
        if (one.dead) falls(view.x, view.was, view.fall, Math.min(1, one.down / 0.95)); else { rowOf(one, view, view.next); view.part = Math.min(1, view.part + dt / 0.7); const t = view.part * view.part * (3 - 2 * view.part); if (t < 1) between(view.x, view.was, view.next, t); else view.x.set(view.next); }
        group.position.set(one.x, 0, one.z); group.rotation.y = Math.PI - one.turn; for (const l of LEG) view.x[l + FY] = Math.max(0, view.x[l + FY]); pose(body, view.x); group.updateMatrixWorld(true); if (view.first) { hangFree(person); view.first = false; } person.update?.(dt);
        const head = person.bones?.head; if (head) { const e = head.matrixWorld.elements; view.head = [e[12], e[13], e[14]]; view.eyes = e[13] + 0.07; }
      }
    },
    dispose() { gone = true; for (const id of [...all.keys()]) this.remove(id); },
  };
};
