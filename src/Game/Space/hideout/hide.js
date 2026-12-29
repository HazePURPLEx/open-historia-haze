/*! Open Historia — the pirates' hideout, drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { AmbientLight, BufferAttribute, BufferGeometry, Color, Mesh, RepeatWrapping, Scene, Sphere, SpotLight, SRGBColorSpace, TextureLoader, Vector3, Vector4 } from "three";
import { METRES } from "../../../runtime/space/shipSizes.js";
import { foundReady } from "../fly/found.js";
import { craftOf } from "../fly/scene.js";
import { createStanding } from "../land/ship.js";
import { heap, partsOf } from "../parts/parts.js";
import { stoneReady } from "../parts/stone.js";
import { emptied } from "../stations/inside.js";
import { createAir, createGlows, createShades } from "./air.js";
import { createWorks } from "./build.js";
import { createCave } from "./cave.js";
import { createArms, createCrew } from "./crew.js";
import { createLight } from "./light.js";
import { createMade, lit } from "./made.js";
import { createRock } from "./rock.js";
import { createShips } from "./ships.js";
import { createTown, DECK } from "./town.js";
import { BERTHS, createYard } from "./yard.js";

const FROM = `${import.meta.env?.BASE_URL || "/"}space-age/surfaces/`, CELL = 44, surface = async (name, space) => { const one = await new TextureLoader().loadAsync(`${FROM}${name}.webp`); one.wrapS = one.wrapT = RepeatWrapping; one.anisotropy = 8; if (space) one.colorSpace = space; return { value: one }; };
// What others made and they stole is painted over in their own colours: whatever is blue, green or bright turns to rust, soot and faded red, as light or dark as it was.
const WORN = "{vec3 d=diffuseColor.rgb;float l=dot(d,vec3(.3,.59,.11)),cool=smoothstep(.0,.35,(max(d.g*1.05,d.b)-d.r)/max(.02,max(d.g,d.b))),loud=smoothstep(.55,.95,(d.r-min(d.g,d.b))/max(.02,d.r))*smoothstep(.12,.4,d.r);d=mix(d,l*vec3(1.55,.86,.55),cool);diffuseColor.rgb=mix(d,vec3(l)*vec3(1.7,.72,.55),loud*.75);}";
// One large shape cut into pieces by where they are, so that only what is before him is drawn, and small things only near by: `reach` metres. They share their points.
const pieces = (shape, stuff, reach = 0) => {
  const { position } = shape.attributes, from = shape.index.array, cells = new Map(); for (let n = 0; n < from.length; n += 3) { const a = from[n], key = [position.getX(a), position.getY(a), position.getZ(a)].map((v) => Math.floor(v / CELL)).join(); let row = cells.get(key); if (!row) cells.set(key, (row = [])); row.push(a, from[n + 1], from[n + 2]); }
  return [...cells.values()].map((row) => { const g = new BufferGeometry(), low = new Vector3(9e9, 9e9, 9e9), high = new Vector3(-9e9, -9e9, -9e9), v = new Vector3(); for (const [name, one] of Object.entries(shape.attributes)) g.setAttribute(name, one); for (const n of row) { v.fromBufferAttribute(position, n); low.min(v); high.max(v); } g.setIndex(new BufferAttribute(Uint32Array.from(row), 1)); g.boundingSphere = new Sphere(low.clone().add(high).multiplyScalar(0.5), low.distanceTo(high) / 2); const mesh = new Mesh(g, stuff); mesh.castShadow = mesh.receiveShadow = true; mesh.userData.reach = reach; return mesh; });
};

/** `craft`: his own ship, that stands on the deck, or null; `who(folk, stalls)`: [{ name, age, drawn, … }] in the order of those who live here; `base`: where the scene maker's files are. */
export const createHide = async ({ house, beyond = null, craft = null, who = null, base = "" }) => {
  await Promise.all([stoneReady(), foundReady(["raptor", craft?.key])]); const [deckSkin, deckBumps] = await Promise.all([surface("deck-skin", SRGBColorSpace), surface("deck-bumps")]);
  const { camera, renderer } = house, scene = new Scene(), cave = createCave(), works = createWorks(), figures = createWorks(), town = createTown({ cave, works, figures }), yard = createYard({ cave, works, town }), seconds = { value: 11 }, small = [], things = [];
  const all = { ...house.all, ...createLight(town.lamps, cave.far), deckSkin, deckBumps, lamps: { value: 1 }, indoors: { value: 0.16 }, haze: { value: new Vector4(0.085, 0.047, 0.024, 0.0026) } }; all.lampMuch.value = 4;
  const put = (shape, stuff, reach) => { for (const mesh of pieces(shape, stuff, reach)) { scene.add(mesh); if (reach) small.push(mesh); } };
  const stuff = createMade(all), spans = new Map(), shades = town.folk.map(({ at, turn }) => ({ at, turn, wide: 0.42, deep: 0.36 })); for (const one of town.folk) { const first = figures.many * 3; town.figure(one); spans.set(one, [first, figures.many * 3]); }
  scene.add(createRock(all, cave.net())); const built = works.done(); put(built, stuff, 0); const crowd = new Mesh(figures.done(), stuff), every = crowd.geometry.index.array.slice(); crowd.frustumCulled = false; crowd.receiveShadow = true; scene.add(crowd);
  for (const [set, reach] of [["crates", 150], ["metal", 90], ["goods", 80]]) { const from = await partsOf(set), rows = town.parts.filter((one) => one.set === set && from.get(one.name)).map((one) => ({ ...one, part: from.get(one.name) })); if (!rows.length) continue; for (const name of new Set(rows.map((one) => one.name))) things.push({ shape: from.get(name).shape, rows: rows.filter((one) => one.name === name) }); if (set !== "metal") for (const { at, turn, scale, low, part } of rows) if (low) shades.push({ at, turn, wide: part.size[0] * scale, deep: part.size[2] * scale }); const its = from.stuff(); its.metalness = set === "goods" ? 0.6 : 0.35; put(heap(rows), lit(its, all, { key: "part", more: WORN }), reach); }
  const arms = createArms(all, town.arms); scene.add(arms.group, createShips(all, yard.ships), createShades(shades), createGlows(all, town.lamps), ...createAir(all, town.smoke, seconds));
  const standing = [], stand = (one, { x, y, z, turn }, worn) => { const own = createStanding(one.make), done = new Set(); own.legs(1); own.group.scale.setScalar(METRES); own.group.position.set(x, y + own.stand * METRES, z); own.group.rotation.y = turn; own.group.traverse((mesh) => { if (mesh.isMesh && mesh.visible && mesh.material.isMeshStandardMaterial && !done.has(mesh.material)) { done.add(mesh.material); if (worn && mesh.material.map) mesh.material.color.set(worn); lit(mesh.material, all, { key: "own" }); } }); scene.add(own.group); own.group.updateMatrixWorld(true); standing.push(own); return own; };
  const his = craft && stand(craft, BERTHS.own); BERTHS.others.forEach((one, n) => stand(craftOf("raptor"), one, ["#c08a62", "#a2968a"][n % 2]));
  if (who) { const names = who(town.folk, yard.stalls); town.folk.forEach((one, n) => { one.who = names[n] || null; }); }
  const crew = createCrew({ scene, base, all, folk: town.folk, arms, hide(one, away) { const [a, b] = spans.get(one), { index } = crowd.geometry; for (let n = a; n < b; n += 1) index.array[n] = away ? every[a] : every[n]; index.needsUpdate = true; } });
  scene.environment = house.env; scene.environmentIntensity = 0.16; scene.add(new AmbientLight(new Color(1, 0.72, 0.5), 0.5));
  const sun = new SpotLight(new Color(1, 0.88, 0.72), 1900000, 1200, 0.15, 0.3, 2); sun.position.set(-560, 130, -60); sun.target.position.set(20, -30, 14); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.camera.near = 250; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.3; scene.add(sun, sun.target);
  let shone = false; // (Nothing that throws a shadow moves: they are worked out once.)
  return { scene, all, cave, town, yard, crew, things, built: { position: built.attributes.position.array, index: built.index.array }, his, standing, many: [works.many, town.lamps.length, town.parts.length, town.ledges.length, town.folk.length], /** One moment. */ step(dt, still = false) { if (!still) seconds.value += dt; crew.step(dt, camera); },
    render() { if (beyond) { scene.add(beyond); beyond.position.copy(camera.position); } for (const mesh of small) mesh.visible = !shone || mesh.geometry.boundingSphere.center.distanceTo(camera.position) - mesh.geometry.boundingSphere.radius < mesh.userData.reach; if (!shone) renderer.shadowMap.needsUpdate = true; shone = true; return house.draw(scene); },
    dispose() { crew.dispose(); if (beyond) scene.remove(beyond); arms.dispose(); emptied(scene); deckSkin.value.dispose(); deckBumps.value.dispose(); } };
};
