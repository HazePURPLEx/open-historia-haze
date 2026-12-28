/*! Open Historia — the test page for walking in a city: draws one picture, or some seconds of a walk © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `ship` is the ship on the pad: src/Game/Space/fly/ships.js, which is on the flying branch (see shoot.mjs), or a stand-in that draws none.
import { Color, CylinderGeometry, Group, Mesh, MeshStandardMaterial } from "three";
import { cityOf } from "../../../src/Game/Space/walk/plan.js";
import { createWalk } from "../../../src/Game/Space/walk/scene.js";
import { createMover } from "../../../src/SceneMaker/js/move/move.js";
import { newcomer } from "../../../src/SceneMaker/js/people/newcomer.js";
import { loadPeople } from "../../../src/SceneMaker/js/people/people.js";
import { createShip } from "ship";

// Mars Base as one played game had it (the "steady" player of long-game.mjs).
const plots = (said) => said.split(" ").map((one) => { const [at, what] = one.split(":"); return { at: Number(at), what }; });
const early = "0:homes 1:works 2:homes 3:farm 4:water 5:homes 6:homes", later = `${early} 7:homes 8:power 9:park 10:works 11:works 12:works 13:works 14:farm 15:lab 16:park 17:air 18:farm 19:homes`;
const AGES = {
  2022: { plots: plots(early), bars: { air: 0.03, warmth: 0.32, water: 0.07, life: 0 } },
  2028: { plots: plots(`${later} 20:farm 21:shipyard 22:port 23:garrison 24:homes 25:farm 26:works`), bars: { air: 0.33, warmth: 0.62, water: 0.37, life: 0.29 } },
  2066: { towers: true, plots: plots(`${later} 20:mine 21:shipyard 22:port 23:garrison 24:homes 25:mine 26:works 27:power 28:works 29:works 30:works 31:park 32:homes 33:works 34:homes 35:works 36:homes 37:works 38:lab 39:park 40:works 41:homes 42:works 43:homes 44:works 45:park 46:homes 47:power 48:mine 49:power 50:works 51:mine 52:shipyard`), bars: { air: 1, warmth: 1, water: 1, life: 1 } },
};
const canvas = document.getElementById("c"), rest = (ms) => new Promise((go) => { setTimeout(go, ms); }), BOTH = ["him", "her"]; let cast = null, walk = null, shot = null;

// The scene maker's people. A mover works on two; somebody alone has a hidden second.
const peopleIn = async (scene, rows) => {
  cast ??= await loadPeople({ base: "/assets/", light: false }); const left = [...rows];
  while (left.length) {
    const one = left.shift(), n = left.findIndex((other) => other.who !== one.who), pair = [one, n < 0 ? null : left.splice(n, 1)[0]], mover = createMover({ ground: () => 0, places: () => ({}) }), them = [];
    for (const who of BOTH) { const row = pair.find((each) => each?.who === who), person = cast.create(who); await person.settled; if (row) { const made = newcomer(who, row.name, { age: row.age, family: row.family || "" }); person.setShape(made.shape); await person.setLook(made.look); await person.settled; } mover.attach(who, person); them.push([who, person, row]); }
    for (const [who, person, row] of them) { person.root.visible = Boolean(row); if (!row) { mover.absent(who, true); continue; } for (const key of (row.pose || "stand").split("+")) mover.ready(key, who); if (row.face) mover.set(who, "face", "key", row.face); }
    for (const [, person, row] of them) {
      if (!row) continue; person.root.updateMatrixWorld(true); for (let k = 0; k < 30; k += 1) person.update?.(k ? 1 / 30 : 0);
      const e = person.bones.root.matrixWorld.elements, spot = new Group(), turned = new Group(), middle = new Group(); middle.position.set(-e[12], 0, -e[14]); middle.add(person.root); turned.add(middle); turned.rotation.y = -Math.atan2(e[8], e[10]); spot.add(turned); spot.position.set(...row.at); spot.rotation.y = (row.turn * Math.PI) / 180; scene.add(spot); scene.updateMatrixWorld(true);
      // (A whole head is drawn right only with the inverse of where it hangs left out: three.js's own skinning adds the turn that skeleton.js keeps in the last row. In the scene maker everybody stands at 0, and it never shows.)
      person.root.traverse((mesh) => { if (mesh.isSkinnedMesh) { mesh.bindMode = "detached"; mesh.matrixWorldAutoUpdate = false; mesh.matrixWorld.identity(); mesh.bindMatrixInverse.copy(mesh.bindMatrix).invert(); } if (mesh.isMesh) { mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; } });
    }
  }
  await rest(400);
};
// The ship as it stands on its pad, in this light: its own colours on three.js's material, 16 metres long, on three legs.
const shipIn = (scene, { at, turn }) => {
  const made = createShip("kestrel", { shades: false }), held = new Group(), legs = new MeshStandardMaterial({ color: "#5c6066", roughness: 0.4, metalness: 0.7 });
  if (!made) return;
  made.group.traverse((mesh) => { if (!mesh.isMesh) return; const own = mesh.material?.uniforms; if (!own?.paint) { mesh.visible = false; return; } const paint = own.paint.value; mesh.material = new MeshStandardMaterial({ color: new Color().setRGB(...(paint.toArray?.() || paint)), roughness: Math.max(0.32, own.how.value.x), metalness: own.how.value.y * 0.8 }); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; });
  held.add(made.group); held.scale.setScalar(6.4); held.position.set(...at); held.rotation.y = (turn * Math.PI) / 180;
  for (const [x, z] of [[0, -0.75], [-0.32, 0.5], [0.32, 0.5]]) { const leg = new Mesh(new CylinderGeometry(0.013, 0.017, 0.36, 12), legs), foot = new Mesh(new CylinderGeometry(0.05, 0.06, 0.018, 18), legs); leg.position.set(x, -0.2, z); foot.position.set(x, -0.375, z); leg.castShadow = foot.castShadow = true; held.add(leg, foot); } scene.add(held);
};

window.shoot = async (one) => {
  shot = one; Object.assign(canvas, { width: one.w, height: one.h }); const from = performance.now(); walk = createWalk({ canvas, city: cityOf(AGES[one.year]), eye: { x: one.from[0], z: one.from[2] }, ...one.scene }); if (one.ship) shipIn(walk.scene, one.ship);
  const made = performance.now(); if (one.people) await peopleIn(walk.scene, one.people); walk.look(one.from, one.to, one);
  // (Twice where there are people: their pictures reach the card with the first.)
  if (one.people) { walk.render(); await rest(300); walk.renderer.shadowMap.needsUpdate = true; }
  const said = walk.render(); return { url: canvas.toDataURL("image/jpeg", 0.93), said: { ...said, ...weigh(), make: Math.round(made - from) } };
};
// Some pictures of the way from `from` to `from2`, 24 to a second.
window.film = (first, until) => { const out = [], way = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t), soft = (t) => t * t * (3 - 2 * t); for (let n = first; n < until; n += 1) { const t = n / 24, k = Math.min(1, t / shot.seconds), eye = way(shot.from, shot.from2, shot.easy ? soft(k) : k); eye[1] += Math.sin(t * 11) * 0.018; walk.all.seconds.value = t; walk.camera.position.set(...eye); walk.camera.lookAt(...way(shot.to, shot.to2, soft(k))); walk.camera.updateMatrixWorld(); walk.render(); out.push(canvas.toDataURL("image/jpeg", 0.9)); } return out; };
/** What it asks of a graphics card: triangles and the memory of all shapes. */
const weigh = () => { const seen = new Set(); let bytes = 0, triangles = 0; walk.scene.traverse((mesh) => { if (!mesh.isMesh || !mesh.visible) return; const g = mesh.geometry; triangles += ((g.index ? g.index.count : g.attributes.position.count) / 3) * (mesh.isInstancedMesh ? mesh.count : 1); if (seen.has(g)) return; seen.add(g); for (const one of [...Object.values(g.attributes), ...(g.index ? [g.index] : [])]) bytes += one.array.byteLength; }); return { inAll: Math.round(triangles), shapesMB: Math.round(bytes / 1048576) }; };
window.ready = true;
