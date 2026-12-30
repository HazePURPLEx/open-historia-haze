/*! Open Historia — the police of a station, at work on what they found in his ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Only looks: they stand in the harbour on the day police went through his ship there (runtime/space/age/police.js), one bent over a crate beside it and one watching whoever steps down.
// Two of the owner's models, in public/space-age/races/, the same as on their beat (races/looks.js; docs/integration/space-age/next/jobs.md): in metres, their feet at 0, facing +z, each with its own moves. In metres, as hall.js has them.
import { AnimationMixer, Group, Mesh } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { heap, partsOf } from "../parts/parts.js";

const FROM = `${import.meta.env?.BASE_URL || "/"}space-age/races/`, TOP = 0.66, EDGE = 0.36, LIT = 2.2;
const PICTURES = ["map", "normalMap", "roughnessMap", "metalnessMap", "emissiveMap"];
/** Where they stand: { x, z } of the one who searches, his face to the ship, with the crate before him; `by`: of the other. Null where there is no room for them. */
export const postsOf = (solid, { ship, long, wide }) => {
  const free = (x, z, r) => { const to = solid.clear(x, z, r); return Math.hypot(to.x - x, to.z - z) < 1e-3; };
  for (let z = ship.half + 2.1; z <= wide - 1.2; z += 0.3) for (let x = Math.max(4 - long / 2, ship.x - ship.long * 0.45); x < ship.x + ship.long * 0.4; x += 0.4) { const by = { x: x + 1.7, z: z - 1 }; if (free(x, z, 0.45) && free(x, z - 0.8, 0.6) && free(by.x, by.z, 0.45)) return { x, z, by }; }
  return null;
};

/** `solid`: what stands there, all of it already; they and their crate are added to it. `eye`: { x, z }, where whoever steps down stands. Gives { group, step(dt), dispose() }, or null. */
export const createOfficers = async ({ hall, solid, eye }) => {
  const at = hall.ship && postsOf(solid, hall); if (!at) return null;
  const loader = new GLTFLoader(), [first, second, crates] = await Promise.all([loader.loadAsync(`${FROM}enforcer.glb`), loader.loadAsync(`${FROM}officer.glb`), partsOf("crates")]), group = new Group();
  const part = crates.get("crate"), scale = TOP / part.size[1], stuff = crates.stuff(), crate = new Mesh(heap([{ part, at: [at.x, 0, at.z - EDGE - (part.size[2] * scale) / 2], scale }]), stuff); stuff.color.setScalar(2.2); stuff.metalness = 0.4; crate.castShadow = crate.receiveShadow = true; group.add(crate);
  const mixers = [[first, "search", at, Math.PI, 0], [second, "stand", at.by, Math.atan2(eye.x - at.by.x, eye.z - at.by.z), 2.6]].map(([{ scene, animations }, move, { x, z }, turn, from]) => {
    scene.position.set(x, 0, z); scene.rotation.y = turn; scene.traverse((mesh) => { if (!mesh.isMesh) return; mesh.castShadow = !mesh.material.transparent; mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.material.color.setScalar(LIT); }); group.add(scene);
    const mixer = new AnimationMixer(scene); mixer.clipAction(animations.find(({ name }) => name === move)).play(); mixer.setTime(from); return mixer;
  });
  solid.post(at.x, at.z, 0.4); solid.post(at.x, at.z - 0.8, 0.5); solid.post(at.by.x, at.by.z, 0.4); group.visible = !hall.joins; hall.scene.add(group); await hall.joins?.(group); group.visible = true;
  return {
    group, step(dt) { for (const one of mixers) one.update(dt); },
    dispose() { for (const one of mixers) one.stopAllAction(); hall.scene.remove(group); group.traverse((mesh) => { if (!mesh.isMesh) return; mesh.geometry.dispose(); mesh.skeleton?.dispose(); if (mesh !== crate) for (const key of PICTURES) mesh.material[key]?.dispose(); mesh.material.dispose(); }); },
  };
};
