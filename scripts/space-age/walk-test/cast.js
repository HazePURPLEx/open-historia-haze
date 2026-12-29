/*! Open Historia — what the test pages for walking in a city put in it: the city's three ages, a ship, and people © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `ship` is the ship on the pad: src/Game/Space/fly/ships.js, which is on the flying branch (see shoot.mjs and build.mjs), or a stand-in that draws none.
import { Color, CylinderGeometry, Group, Mesh, MeshStandardMaterial } from "three";
import { createMover } from "../../../src/SceneMaker/js/move/move.js";
import { newcomer } from "../../../src/SceneMaker/js/people/newcomer.js";
import { loadPeople } from "../../../src/SceneMaker/js/people/people.js";
import { createShip } from "ship";

// Mars Base as one played game had it (the "steady" player of long-game.mjs).
const plots = (said) => said.split(" ").map((one) => { const [at, what] = one.split(":"); return { at: Number(at), what }; });
const early = "0:homes 1:works 2:homes 3:farm 4:water 5:homes 6:homes", later = `${early} 7:homes 8:power 9:park 10:works 11:works 12:works 13:works 14:farm 15:lab 16:park 17:air 18:farm 19:homes`;
export const AGES = {
  2022: { plots: plots(early), bars: { air: 0.03, warmth: 0.32, water: 0.07, life: 0 } },
  // (A colony being built: its camp, a pit and a building site. No game has just this one.)
  2020: { plots: plots("0:camp 1:mine 2:site 3:works"), bars: { air: 0.02, warmth: 0.3, water: 0, life: 0 } },
  2028: { plots: plots(`${later} 20:farm 21:shipyard 22:port 23:garrison 24:homes 25:farm 26:works`), bars: { air: 0.33, warmth: 0.62, water: 0.37, life: 0.29 } },
  2066: { towers: true, plots: plots(`${later} 20:mine 21:shipyard 22:port 23:garrison 24:homes 25:mine 26:works 27:power 28:works 29:works 30:works 31:park 32:homes 33:works 34:homes 35:works 36:homes 37:works 38:lab 39:park 40:works 41:homes 42:works 43:homes 44:works 45:park 46:homes 47:power 48:mine 49:power 50:works 51:mine 52:shipyard`), bars: { air: 1, warmth: 1, water: 1, life: 1 } },
};
const BOTH = ["him", "her"]; let cast = null;
export const peopleLoaded = async (base) => { cast ??= loadPeople({ base, light: false }).catch((error) => { cast = null; throw error; }); return cast; };
/** Somebody of the scene maker, as their name and age make them. */
export const makePerson = async (from, who, row) => { const person = from.create(who); await person.settled; if (row) { const made = newcomer(who, row.name, { age: row.age, family: row.family || "" }); person.setShape(made.shape); await person.setLook(made.look); await person.settled; } return person; };
// (A whole head is drawn right only with the inverse of where it hangs left out: three.js's own skinning adds the turn that skeleton.js keeps in the last row. In the scene maker everybody stands at 0, and it never shows.)
export const hangFree = (person) => person.root.traverse((mesh) => { if (mesh.isSkinnedMesh) { mesh.bindMode = "detached"; mesh.matrixWorldAutoUpdate = false; mesh.matrixWorld.identity(); mesh.bindMatrixInverse.copy(mesh.bindMatrix).invert(); } if (mesh.isMesh) { mesh.castShadow = mesh.receiveShadow = !mesh.userData.clear; mesh.frustumCulled = false; } });

/** The people of a walk, alive (`make`: who makes them, `layer`: the layer they are drawn on): `rows` are pairs talking ({ him, her, at: [x, z], turn }) or somebody alone (only one of the two). `there(x, z)`: the nearest place where they can stand. `each(row)`: somebody has come. */
export const createFolk = (scene, base, { make = makePerson, layer = 0 } = {}) => {
  const all = []; let gone = false;
  return {
    all,
    async fill(rows, there, each) {
      const from = await peopleLoaded(base);
      for (const row of rows) {
        if (gone) return; const at = there(...row.at), group = new Group(), inner = new Group(), mover = createMover({ ground: () => 0, places: () => ({}) }), them = [];
        for (const who of BOTH) { const person = await make(from, who, row[who]); if (gone) { person.dispose(); return; } mover.attach(who, person); them.push(person); person.root.visible = Boolean(row[who]); if (!row[who]) mover.absent(who, true); }
        const together = Boolean(row.him && row.her), one = row.him ? "him" : "her", poses = [];
        mover.pose(null); if (together) { mover.together({ gap: 1.05 }); for (const [n, who] of BOTH.entries()) { mover.set("him", "face", "key", n ? "warm" : "smile"); mover.set("her", "face", "key", n ? "smile" : "warm"); for (const each_ of BOTH) mover.set(each_, "head", "look", "eyes"); mover.act("talk", { who, hands: 0.4, mood: 0.55 }); poses.push({ ...mover.current(), hold: 7 + n * 2, time: 1.4 }); } }
        else { mover.ready("stand", one); mover.ready("armsdown", one); mover.set(one, "face", "key", "warm"); poses.push({ ...mover.current(), hold: 9, time: 1.5 }); }
        const middle = mover.current(); inner.position.set(together ? 0 : -middle[one].hips.x, 0, together ? 0 : -middle[one].hips.z); for (const person of them) inner.add(person.root); group.add(inner); group.position.set(at.x, 0.02, at.z); group.rotation.y = ((row.turn - (together ? 0 : middle[one].hips.yaw)) * Math.PI) / 180; scene.add(group);
        mover.play({ v: 1, life: 0.7, loop: true, poses }); mover.update(0); scene.updateMatrixWorld(true); for (const person of them) { person.update?.(0); hangFree(person); if (layer) person.root.traverse((mesh) => mesh.layers.set(layer)); }
        const made = { group, mover, them: them.filter((person) => person.root.visible), at, spots: together ? [-0.52, 0.52].map((v) => ({ x: at.x + Math.cos(group.rotation.y) * v, z: at.z - Math.sin(group.rotation.y) * v })) : [at], all: them }; all.push(made); each(made); await new Promise((go) => { setTimeout(go, 0); });
      }
    },
    /** They breathe, talk and blink while he is near enough to see it. `reach`: how far off they are drawn at all. `whole`: even behind him, as their shadows are being drawn. */
    show(dt, camera, reach, whole) {
      const e = camera.matrixWorld.elements;
      for (const one of all) { const dx = one.at.x - e[12], dz = one.at.z - e[14], far = Math.hypot(dx, dz), ahead = -(dx * e[8] + dz * e[10]); one.group.visible = far < reach && (whole || far < 4 || ahead > 0); if (one.group.visible && far < 30 && dt > 0) { one.mover.update(dt); one.group.updateMatrixWorld(true); for (const person of one.them) person.update?.(dt); } }
    },
    dispose() { gone = true; for (const one of all) { one.group.removeFromParent(); one.mover.dispose(); for (const person of one.all) person.dispose(); } all.length = 0; },
  };
};
/** The ship as it stands on its pad, in this light: its own colours on three.js's material, 16 metres long, on three legs. Gives where its legs stand. */
const LEGS = [[0, -0.75], [-0.32, 0.5], [0.32, 0.5]], LONG = 6.4;
export const shipIn = (scene, { at, turn }) => {
  const made = createShip("kestrel", { shades: false }), held = new Group(), legs = new MeshStandardMaterial({ color: "#5c6066", roughness: 0.4, metalness: 0.7 });
  if (!made) return [];
  made.group.traverse((mesh) => { if (!mesh.isMesh) return; const own = mesh.material?.uniforms; if (!own?.paint) { mesh.visible = false; return; } const paint = own.paint.value; mesh.material = new MeshStandardMaterial({ color: new Color().setRGB(...(paint.toArray?.() || paint)), roughness: Math.max(0.32, own.how.value.x), metalness: own.how.value.y * 0.8 }); mesh.castShadow = mesh.receiveShadow = !mesh.userData.clear; mesh.frustumCulled = false; });
  held.add(made.group); held.scale.setScalar(LONG); held.position.set(...at); held.rotation.y = (turn * Math.PI) / 180;
  for (const [x, z] of LEGS) { const leg = new Mesh(new CylinderGeometry(0.013, 0.017, 0.36, 12), legs), foot = new Mesh(new CylinderGeometry(0.05, 0.06, 0.018, 18), legs); leg.position.set(x, -0.2, z); foot.position.set(x, -0.375, z); leg.castShadow = foot.castShadow = true; held.add(leg, foot); } scene.add(held);
  const c = Math.cos(held.rotation.y), s = Math.sin(held.rotation.y); return LEGS.map(([x, z]) => ({ x: at[0] + (x * c + z * s) * LONG, z: at[2] + (-x * s + z * c) * LONG }));
};
