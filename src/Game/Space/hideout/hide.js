/*! Open Historia — the pirates' hideout, drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { AmbientLight, BufferAttribute, BufferGeometry, Color, Mesh, RepeatWrapping, Scene, Sphere, SpotLight, SRGBColorSpace, TextureLoader, Vector3, Vector4 } from "three";
import { METRES } from "../../../runtime/space/shipSizes.js";
import { foundReady } from "../fly/found.js";
import { craftOf } from "../fly/scene.js";
import { createStanding } from "../land/ship.js";
import { breathe, between } from "../ground/laidOut.js";
import { heapSteps, partsOf } from "../parts/parts.js";
import { stoneReady } from "../parts/stone.js";
import { emptied } from "../stations/inside.js";
import { createAir, createGlows, createShades } from "./air.js";
import { createWorks } from "./build.js";
import { caveSteps } from "./cave.js";
import { createArms, createCrew } from "./crew.js";
import { castFor, createCrowd } from "./crowd.js";
import { lightSteps } from "./light.js";
import { createMade, lit } from "./made.js";
import { createRock } from "./rock.js";
import { createShips, shipsReady } from "./ships.js";
import { DECK, townSteps } from "./town.js";
import { BERTHS, yardSteps } from "./yard.js";

const FROM = `${import.meta.env?.BASE_URL || "/"}space-age/surfaces/`, CELL = 44, surface = async (name, space) => { const one = await new TextureLoader().loadAsync(`${FROM}${name}.webp`); one.wrapS = one.wrapT = RepeatWrapping; one.anisotropy = 8; if (space) one.colorSpace = space; return { value: one }; };
// What others made and they stole is painted over in their own colours: whatever is blue, green or bright turns to rust, soot and faded red, as light or dark as it was.
const WORN = "{vec3 d=diffuseColor.rgb;float l=dot(d,vec3(.3,.59,.11)),cool=smoothstep(.0,.35,(max(d.g*1.05,d.b)-d.r)/max(.02,max(d.g,d.b))),loud=smoothstep(.55,.95,(d.r-min(d.g,d.b))/max(.02,d.r))*smoothstep(.12,.4,d.r);d=mix(d,l*vec3(1.55,.86,.55),cool);diffuseColor.rgb=mix(d,l*vec3(1.5,.62,.45),loud);}";
// (What lies on the stalls has been handled for years: dull and dirty, and no red wood.)
const DULL = "{vec3 d=diffuseColor.rgb;diffuseColor.rgb=mix(dot(d,vec3(.3,.59,.11))*vec3(1.12,.98,.84),d,.5)*.72;}";
// One large shape cut into pieces by where they are, so that only what is before him is drawn, and small things only near by: `reach` metres. They share their points.
function* pieces(shape, stuff, reach = 0) {
  const { array: at } = shape.attributes.position, from = shape.index.array, cells = new Map(), low = new Vector3(), high = new Vector3(), v = new Vector3(), out = [], cell = (n) => Math.floor(at[n] / CELL) + 512;
  const some = (n, end) => { for (; n < end; n += 3) { const a = from[n] * 3, key = (cell(a) * 1024 + cell(a + 1)) * 1024 + cell(a + 2); let row = cells.get(key); if (!row) cells.set(key, (row = [])); row.push(from[n], from[n + 1], from[n + 2]); } };
  for (let n = 0; n < from.length; n += 60000) { some(n, Math.min(from.length, n + 60000)); yield; }
  for (const row of cells.values()) {
    const g = new BufferGeometry(); for (const [name, one] of Object.entries(shape.attributes)) g.setAttribute(name, one); low.setScalar(9e9); high.setScalar(-9e9); for (const n of row) { v.fromArray(at, n * 3); low.min(v); high.max(v); }
    g.setIndex(new BufferAttribute(new Uint32Array(row), 1)); g.boundingSphere = new Sphere(low.clone().add(high).multiplyScalar(0.5), low.distanceTo(high) / 2); const mesh = new Mesh(g, stuff); mesh.castShadow = mesh.receiveShadow = true; mesh.userData.reach = reach; out.push(mesh); yield;
  }
  return out;
}

/** `craft`: his own ship, that stands on the deck, or null; `who(folk, stalls)`: [{ name, age, drawn, … }] in the order of those who live here; `base`: where the scene maker's files are. */
export const createHide = async ({ house, beyond = null, craft = null, who = null, base = "" }) => {
  await Promise.all([stoneReady(), foundReady(["raptor", craft?.key])]); const [deckSkin, deckBumps] = await Promise.all([surface("deck-skin", SRGBColorSpace), surface("deck-bumps")]);
  // (All of it is worked out a few thousandths of a second at a time, so that nothing he sees stops for it.)
  const { camera, renderer } = house, scene = new Scene(), cave = await between(caveSteps()), works = createWorks(), town = await between(townSteps({ cave, works })), yard = await between(yardSteps({ cave, works, town })), seconds = { value: 11 }, small = [], things = [];
  const all = { ...house.all, ...await between(lightSteps(town.lamps, cave.far)), deckSkin, deckBumps, lamps: { value: 1 }, indoors: { value: 0.16 }, haze: { value: new Vector4(0.085, 0.047, 0.024, 0.0026) } }; all.lampMuch.value = 4;
  const put = async (shape, stuff, reach) => { for (const mesh of await between(pieces(shape, stuff, reach))) { scene.add(mesh); if (reach) small.push(mesh); } };
  const stuff = createMade(all), shades = town.folk.map(({ at, turn }) => ({ at, turn, wide: 0.42, deep: 0.36 }));
  scene.add(createRock(all, await between(cave.skin()))); const built = await between(works.finish()); await put(built, stuff, 0);
  for (const [set, reach] of [["crates", 150], ["metal", 90], ["goods", 80]]) { const from = await partsOf(set), rows = town.parts.filter((one) => one.set === set && from.get(one.name)).map((one) => ({ ...one, part: from.get(one.name) })); if (!rows.length) continue; for (const name of new Set(rows.map((one) => one.name))) things.push({ shape: from.get(name).shape, rows: rows.filter((one) => one.name === name) }); if (set !== "metal") for (const { at, turn, scale, low, part } of rows) if (low) shades.push({ at, turn, wide: part.size[0] * scale, deep: part.size[2] * scale }); const its = from.stuff(); its.metalness = 0.35; await put(await between(heapSteps(rows)), lit(its, all, { key: `part-${set}`, more: set === "goods" ? WORN + DULL : WORN }), reach); }
  await shipsReady(yard.ships); const arms = createArms(all, town.arms); await breathe(); scene.add(arms.group, createShips(all, yard.ships), createShades(shades), createGlows(all, town.lamps), ...createAir(all, town.smoke, seconds));
  const standing = [], stand = (one, { x, y, z, turn }, worn) => { const own = createStanding(one.make), done = new Set(); own.legs(1); own.group.scale.setScalar(METRES); own.group.position.set(x, y + own.stand * METRES, z); own.group.rotation.y = turn; own.group.traverse((mesh) => { if (mesh.isMesh && mesh.visible && mesh.material.isMeshStandardMaterial && !done.has(mesh.material)) { done.add(mesh.material); if (worn && mesh.material.map) mesh.material.color.set(worn); lit(mesh.material, all, { key: "own" }); } }); scene.add(own.group); own.group.updateMatrixWorld(true); standing.push(own); return own; };
  await breathe(); const his = craft && stand(craft, BERTHS.own); for (const [n, one] of BERTHS.others.entries()) { await breathe(); stand(craftOf("raptor"), one, ["#c08a62", "#a2968a"][n % 2]); } await breathe();
  if (who) { const names = who(town.folk, yard.stalls); town.folk.forEach((one, n) => { one.who = names[n] || null; }); }
  castFor(town.folk).forEach((look, n) => { town.folk[n].look = look; }); const crowd = await createCrowd(all, town.folk); scene.add(crowd.mesh);
  const crew = createCrew({ scene, base, all, folk: town.folk, arms, hide(one, away) { crowd.show(town.folk.indexOf(one), !away); } });
  scene.environment = house.env; scene.environmentIntensity = 0.16; scene.add(new AmbientLight(new Color(1, 0.72, 0.5), 0.5));
  const sun = new SpotLight(new Color(1, 0.88, 0.72), 1000000, 1200, 0.15, 0.3, 2); sun.position.set(-560, 130, -60); sun.target.position.set(20, -30, 14); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.camera.near = 250; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.3; scene.add(sun, sun.target);
  let shone = false; // (Nothing that throws a shadow moves: they are worked out once.)
  return { scene, all, cave, town, yard, crew, things, built: { position: built.attributes.position.array, index: built.index.array }, his, standing, many: [works.many, town.lamps.length, town.parts.length, town.ledges.length, town.folk.length], /** One moment. */ step(dt, still = false) { if (!still) seconds.value += dt; crew.step(dt, camera); },
    render() { if (beyond) { scene.add(beyond); beyond.position.copy(camera.position); } for (const mesh of small) mesh.visible = !shone || mesh.geometry.boundingSphere.center.distanceTo(camera.position) - mesh.geometry.boundingSphere.radius < mesh.userData.reach; if (!shone) renderer.shadowMap.needsUpdate = true; shone = true; return house.draw(scene); },
    dispose() { crew.dispose(); crowd.dispose(); if (beyond) scene.remove(beyond); arms.dispose(); emptied(scene); deckSkin.value.dispose(); deckBumps.value.dispose(); } };
};
