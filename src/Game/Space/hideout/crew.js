/*! Open Historia — the pirates near him in their hideout: faces, coats, belts and weapons © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// From far they are pictures (crowd.js). Whoever is near him is one of the scene maker's people instead (arms/people.js), as in the walk through a city, in what one wears here.
import { Group, InstancedMesh, Matrix4, Mesh } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { newcomer } from "../../../SceneMaker/js/people/newcomer.js";
import { createArmStuff } from "../arms/kit.js";
import { createArm } from "../arms/models.js";
import { createPeople } from "../arms/people.js";
import { CAST } from "./crowd.js";
import { FADED, lit } from "./made.js";

const FROM = 16, UNTIL = 22, MOST = 14, numbers = (name) => { let a = [...name].reduce((sum, one) => (Math.imul(sum, 31) + one.charCodeAt(0)) | 0, 77); return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** What somebody wears who lives here: the face and hair that go with the name, a coat or a jacket over something plain, boots and a belt. Gives { shape, look }. */
export const dressed = ({ name, drawn, age }) => {
  const made = newcomer(drawn, name, { age }), go = numbers(name), one = (rows) => rows[Math.floor(go() * rows.length)], him = drawn === "him", over = one(him ? ["leather", "leather", "coat", "coat", "bomber", "waistcoat", "none", "none"] : ["leather", "leather", "coat", "coat", "none", "none"]);
  const top = over === "waistcoat" ? "shirt" : one(him ? ["tee", "vest", "shirt", "turtleneck", "tee"] : ["tee", "vest", "shirt", "turtleneck", "vest"]), dark = ["black", "charcoal", "brown"];
  made.look.wear = { ...made.look.wear, onepiece: "none", top, bottom: one(him ? ["jeans", "trousers", "chinos"] : ["jeans", "trousers", "leggings"]), over, shoes: him ? "boots" : one(["boots", "longboots", "ankleboots"]), belt: him ? "leather" : one(["leather", "wide"]), gloves: go() < 0.4 ? "leather" : "none", scarf: go() < 0.35 ? one(["wound", "loose"]) : "none", hat: go() < 0.3 ? one(him ? ["beanie", "cap", "flatcap"] : ["beanie", "cap"]) : "none", glasses: go() < 0.12 ? "shades" : "none", watch: "none" };
  made.look.colours = { ...made.look.colours, top: one(["oat", "wine", "brown", "grey", "wine", "charcoal", "brown"]), bottom: one(dark), over: over === "leather" ? one(["black", "brown", "brown"]) : one([...dark, "wine", "brown"]), shoes: one(["black", "brown"]), belt: one(["black", "brown"]), gloves: one(["black", "brown"]), scarf: one(["brown", "wine", "mustard", "wine"]), hat: one([...dark, "wine"]) };
  return made;
};

/** One shape of a whole weapon, its parts where they sit. */
const shapeOf = (kind, stuff) => { const arm = createArm(kind, { stuff }), all = []; arm.group.updateMatrixWorld(true); arm.group.traverse((mesh) => { if (mesh.isMesh) all.push(mesh.geometry.clone().applyMatrix4(mesh.matrixWorld)); }); const shape = mergeGeometries(all); arm.dispose(); for (const one of all) one.dispose(); return shape; };
/** `laid`: [{ kind, at, turn }], weapons for sale, that lie on a counter. `carried(kind)`: one to carry. */
export const createArms = (all, laid) => {
  const stuff = lit(createArmStuff(all), all, { key: "arm" }), shapes = new Map(), get = (kind) => { if (!shapes.has(kind)) shapes.set(kind, shapeOf(kind, stuff)); return shapes.get(kind); }, group = new Group(), m = new Matrix4(), side = new Matrix4().makeRotationZ(Math.PI / 2);
  for (const kind of new Set(laid.map((one) => one.kind))) { const rows = laid.filter((one) => one.kind === kind), mesh = new InstancedMesh(get(kind), stuff, rows.length); rows.forEach(({ at, turn }, n) => mesh.setMatrixAt(n, m.makeRotationY(turn).setPosition(...at).multiply(side))); mesh.frustumCulled = false; group.add(mesh); }
  return { group, stuff, shape: get, dispose() { for (const one of shapes.values()) one.dispose(); stuff.dispose(); } };
};

/** `folk`: town.js's, each with a `who` ({ name, age, drawn }) and a `look` (its place in crowd.js CAST); `hide(row, away)`: whether the figure seen from far is left out; `arms`: createArms. */
export const createCrew = ({ scene, base, all, folk, hide, arms }) => {
  const done = new Set(), here = new Map(), OPEN = { domes: [{ x: 0, z: 0, open: [] }], ways: [], under: () => 0, airAt: () => 1, chokes: () => 0, pull: () => [0, 0], stopped: (_, x, z) => ({ x, z }) }; let holder = null, busy = false, gone = false;
  const people = createPeople({ scene: { add: (group) => { holder.add(group); scene.add(holder); } }, base, city: { domes: [], ways: [], plots: [] }, air: OPEN, solid: { clear: (x, z) => ({ x, z }) }, looks: ({ cast }) => dressed(cast), ground: 0 });
  const light = (group) => group.traverse((mesh) => { if (!mesh.isMesh) return; for (const m of [mesh.material].flat()) if (!done.has(m) && m.isMeshStandardMaterial) { done.add(m); const key = m.customProgramCacheKey?.bind(m), was = key ? key() : ""; lit(m, all, { key: "crew", more: FADED }); m.customProgramCacheKey = () => `hide-crew${was}`; m.needsUpdate = true; } });
  // What they carry: a pistol at the hip, a long weapon over the back, or nothing one can see.
  const arm = (row, one) => { const go = numbers(`${CAST[row.look].name} carries`), n = go(), { view } = one, hip = view.body.P[0][1]; const put = (kind, x, y, z, ...turn) => { const mesh = new Mesh(arms.shape(kind), arms.stuff); mesh.position.set(x, y, z); mesh.rotation.set(...turn, "ZYX"); view.group.add(mesh); }; if (n < 0.5) put("pistol", -0.205, hip + 0.03, 0.02, Math.PI / 2, 0, 0); if (n > 0.38 && n < 0.75) put(go() < 0.5 ? "rifle" : "shotgun", 0.03, hip + 0.24, -0.2, 0, Math.PI / 2, -0.95); };
  const add = async (row) => { const { at: [x, y, z], turn, who } = row, up = new Group(); up.position.y = y; holder = up; const its = { ...who, cast: CAST[row.look], x, z, turn, stays: true }; here.set(row, { its, up }); await people.fill([its]); if (gone || !its.body) return; light(up); arm(row, its.body); hide(row, true); };
  // Whoever is far again goes; gives who comes next, or null. With the full number there, somebody clearly nearer takes the place of whoever is farthest.
  let his = null; const leaves = (row) => { const { its, up } = here.get(row); hide(row, false); people.leave(its); up.removeFromParent(); here.delete(row); };
  const goOn = () => {
    const { at: [x, y, z], most, from, ahead } = his, off = (row) => Math.hypot(row.at[0] - x, (row.at[1] - y) * 2, row.at[2] - z), far = (row) => { const d = off(row); return ahead && d > 4 && (row.at[0] - x) * ahead[0] + (row.at[2] - z) * ahead[1] < d * 0.35 ? d * 1.7 : d; };
    for (const row of [...here.keys()]) if (off(row) > Math.max(UNTIL, from)) leaves(row);
    const next = folk.filter((one) => one.who && !here.has(one) && off(one) < from).reduce((a, b) => (a && far(a) <= far(b) ? a : b), null); if (!next || here.size < most) return next;
    const last = [...here.keys()].reduce((a, b) => (far(b) > far(a) ? b : a)); if (far(last) < far(next) * 1.2 + 0.6) return null; leaves(last); return next;
  };
  return {
    people, /** Everybody who is near enough gets a face, one after another; whoever is far again has none. `ahead`: [x, z], the way he looks: whoever is behind him counts as farther off. */
    // (He walks on while somebody is made ready, so who comes next is chosen anew after each of them, from where he is by then.)
    async near(at, { most = MOST, from = FROM, ahead = null } = {}) {
      his = { at, most, from, ahead }; if (busy) return; busy = true;
      try { for (let next = goOn(); next && !gone; next = goOn()) await add(next); } finally { busy = false; }
    },
    step(dt, camera) { people.step(dt, { threat: null, camera, reach: UNTIL + 14 }); },
    dispose() { gone = true; people.dispose(); for (const { up } of here.values()) up.removeFromParent(); },
  };
};
