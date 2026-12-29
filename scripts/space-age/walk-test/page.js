/*! Open Historia — the test page for walking in a city: draws one picture, or some seconds of a walk © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { cityOf } from "../../../src/Game/Space/walk/plan.js";
import { createWalk } from "../../../src/Game/Space/walk/scene.js";
import { AGES, hangFree, makePerson, peopleLoaded, shipIn } from "./cast.js";
import { homeRoomsReady } from "../../../src/Game/Space/human/homeRooms.js";
import { surfacesReady } from "../../../src/Game/Space/human/surfaces.js";
import { createNight } from "../../../src/Game/Space/talk/night.js";
import { lampsOf, shopLights, towerLights } from "../../../src/Game/Space/talk/spots.js";
import { createMover } from "../../../src/SceneMaker/js/move/move.js";
import { Group } from "three";
import { vehicles } from "../../../src/Game/Space/human/vehicles.js";
import { suited } from "../../../src/Game/Space/human/suits.js";

const canvas = document.getElementById("c"), rest = (ms) => new Promise((go) => { setTimeout(go, ms); }), BOTH = ["him", "her"]; let walk = null, shot = null, eyes = 1;

// (`suit`: they wear one, as human/suits.js takes it.)
const inSuit = async (cast, who, row) => { const person = cast.create(who), it = suited({ ...row, drawn: who }, "/", row.suit); await person.settled; person.setShape(it.shape); await person.setLook(it.look); await person.settled; await it.dress(person); return person; };
// The scene maker's people. A mover works on two; somebody alone has a hidden second.
const peopleIn = async (scene, rows) => {
  const cast = await peopleLoaded("/assets/"), left = [...rows];
  while (left.length) {
    const one = left.shift(), n = left.findIndex((other) => other.who !== one.who), pair = [one, n < 0 ? null : left.splice(n, 1)[0]], mover = createMover({ ground: () => 0, places: () => ({}) }), them = [];
    for (const who of BOTH) { const row = pair.find((each) => each?.who === who), person = await (row?.suit ? inSuit(cast, who, row) : makePerson(cast, who, row)); mover.attach(who, person); them.push([who, person, row]); }
    for (const [who, person, row] of them) { person.root.visible = Boolean(row); if (!row) { mover.absent(who, true); continue; } for (const key of (row.pose || "stand").split("+")) mover.ready(key, who); if (row.face) mover.set(who, "face", "key", row.face); }
    for (const [, person, row] of them) {
      if (!row) continue; person.root.updateMatrixWorld(true); for (let k = 0; k < 30; k += 1) person.update?.(k ? 1 / 30 : 0);
      const e = person.bones.root.matrixWorld.elements, spot = new Group(), turned = new Group(), middle = new Group(); middle.position.set(-e[12], 0, -e[14]); middle.add(person.root); turned.add(middle); turned.rotation.y = -Math.atan2(e[8], e[10]); spot.add(turned); spot.position.set(...row.at); spot.rotation.y = (row.turn * Math.PI) / 180; scene.add(spot); scene.updateMatrixWorld(true);
      hangFree(person); person.seenFrom?.(Math.hypot(shot.from[0] - row.at[0], shot.from[2] - row.at[2]));
    }
  }
  await rest(400);
};
window.shoot = async (one) => {
  shot = one; Object.assign(canvas, { width: one.w, height: one.h }); await Promise.all([surfacesReady(), homeRoomsReady()]); const from = performance.now(); walk = createWalk({ canvas, city: cityOf(AGES[one.year]), eye: { x: one.from[0], z: one.from[2] }, ...one.scene }); await Promise.all([walk.things.ready, walk.bare?.ready]); if (one.hour) { const city = cityOf(AGES[one.year]), night = createNight(walk, { hour: one.hour, lamps: [...lampsOf(city), ...shopLights(city), ...towerLights(city), ...walk.doorLamps] }); night.follow(one.from[0], one.from[2], Math.atan2(one.to[0] - one.from[0], one.from[2] - one.to[2])); eyes = night.eye; } if (one.ship) shipIn(walk.scene, one.ship);
  const made = performance.now(); if (one.people) await peopleIn(walk.scene, one.people); walk.look(one.from, one.to, one);
  for (const { kind, at, turn = 0, ...how } of one.stand || []) { const its = await vehicles("/", kind, [{ at, turn: (turn * Math.PI) / 180 }], how); its.near(one.from[0], one.from[2], 1000); walk.scene.add(...its.meshes); walk.renderer.shadowMap.needsUpdate = true; }
  // (`wait`: till the light in the rooms is worked out, in milliseconds.)
  if (one.wait) { walk.render(); await rest(one.wait); }
  // (Twice where there are people: their pictures reach the card with the first.)
  if (one.people || one.stand) { walk.render(); await rest(300); walk.renderer.shadowMap.needsUpdate = true; }
  const said = walk.render(eyes), url = canvas.toDataURL("image/jpeg", 0.93), gl = walk.renderer.getContext(), spot = new Uint8Array(4), begun = performance.now(); if (one.time) for (let n = 0; n < one.time; n += 1) { walk.render(eyes); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, spot); }
  return { url, said: { ...said, ...weigh(), make: Math.round(made - from), ...(one.time ? { each: Math.round((performance.now() - begun) / one.time) } : {}) } };
};
// Some pictures of the way from `from` to `from2`, 24 to a second.
window.film = (first, until) => { const out = [], way = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t), soft = (t) => t * t * (3 - 2 * t); for (let n = first; n < until; n += 1) { const t = n / 24, k = Math.min(1, t / shot.seconds), eye = way(shot.from, shot.from2, shot.easy ? soft(k) : k); eye[1] += Math.sin(t * 11) * 0.018; walk.all.seconds.value = t; walk.camera.position.set(...eye); walk.camera.lookAt(...way(shot.to, shot.to2, soft(k))); walk.camera.updateMatrixWorld(); walk.render(); out.push(canvas.toDataURL("image/jpeg", 0.9)); } return out; };
/** What it asks of a graphics card: triangles and the memory of all shapes. */
const weigh = () => { const seen = new Set(); let bytes = 0, triangles = 0; walk.scene.traverse((mesh) => { if (!mesh.isMesh || !mesh.visible) return; const g = mesh.geometry; if (!g.attributes.position) return; triangles += ((g.index ? g.index.count : g.attributes.position.count) / 3) * (mesh.isInstancedMesh ? mesh.count : 1); if (seen.has(g)) return; seen.add(g); for (const one of [...Object.values(g.attributes), ...(g.index ? [g.index] : [])]) bytes += one.array.byteLength; }); return { inAll: Math.round(triangles), shapesMB: Math.round(bytes / 1048576) }; };
window.ready = true;
