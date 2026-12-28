/*! Open Historia — the pirates' hideout, drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { AmbientLight, Color, Mesh, Scene, SpotLight, Vector4 } from "three";
import { METRES } from "../../../runtime/space/shipSizes.js";
import { createStanding } from "../land/ship.js";
import { heap, partsOf } from "../parts/parts.js";
import { createAir } from "./air.js";
import { createWorks } from "./build.js";
import { createCave } from "./cave.js";
import { createLight } from "./light.js";
import { createMade, lit } from "./made.js";
import { createRock } from "./rock.js";
import { createShips } from "./ships.js";
import { createTown, DECK } from "./town.js";
import { BERTHS, createYard } from "./yard.js";

export const createHide = async ({ house, beyond = null, craft = null, hidden = () => false }) => {
  const { camera, renderer } = house, scene = new Scene(), cave = createCave(), works = createWorks(), town = createTown({ cave, works }), yard = createYard({ cave, works, town }), seconds = { value: 11 };
  const all = { ...house.all, ...createLight(town.lamps, cave.far), lamps: { value: 1 }, indoors: { value: 0.16 }, haze: { value: new Vector4(0.085, 0.047, 0.024, 0.0026) } }; all.lampMuch.value = 4;
  // (What lies far from where he can walk has only its large pieces of the owner's sets: they are fine work, to be seen near by.)
  const near = ([x, , z]) => Math.min(...town.ledges.filter((one) => one.main).map((one) => Math.hypot(one.x - x, one.z - z) - 24), Math.hypot(Math.max(0, DECK.x0 - x), Math.max(0, DECK.z0 - z, z - DECK.z1))) < 26, parts = town.parts.filter((one, n) => near(one.at) || n % 6 === 0);
  for (const one of town.folk) if (!hidden(one)) town.figure(one);
  scene.add(createRock(all, cave.net())); const built = new Mesh(works.done(), createMade(all)); built.castShadow = built.receiveShadow = true; built.frustumCulled = false; scene.add(built);
  for (const set of ["crates", "metal"]) { const from = await partsOf(set), rows = parts.filter((one) => one.set === set && from.get(one.name)).map((one) => ({ ...one, part: from.get(one.name) })); if (!rows.length) continue; const stuff = from.stuff(); stuff.metalness = 0.35; const mesh = new Mesh(heap(rows), lit(stuff, all, { key: "part" })); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; scene.add(mesh); }
  scene.add(createShips(all, yard.ships), ...createAir(all, town.smoke, seconds));
  if (craft) { const own = createStanding(craft.make), { x, y, z, turn } = BERTHS.own; own.legs(1); own.group.scale.setScalar(METRES); own.group.position.set(x, y + own.stand * METRES, z); own.group.rotation.y = turn; const done = new Set(); own.group.traverse((mesh) => { if (mesh.isMesh && mesh.visible && mesh.material.isMeshStandardMaterial && !done.has(mesh.material)) { done.add(mesh.material); lit(mesh.material, all, { key: "own" }); } }); scene.add(own.group); }
  scene.environment = house.env; scene.environmentIntensity = 0.16; scene.add(new AmbientLight(new Color(1, 0.72, 0.5), 0.5));
  const sun = new SpotLight(new Color(1, 0.93, 0.84), 3400000, 1200, 0.15, 0.3, 2); sun.position.set(-560, 130, -60); sun.target.position.set(20, -30, 14); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.camera.near = 250; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.3; scene.add(sun, sun.target);
  return { scene, all, cave, town, many: [works.many, town.lamps.length, town.parts.length, town.ledges.length, town.folk.length], render() { if (beyond) { scene.add(beyond); beyond.position.copy(camera.position); } renderer.shadowMap.needsUpdate = true; return house.draw(scene); } };
};
