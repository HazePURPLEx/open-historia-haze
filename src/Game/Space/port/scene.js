/*! Open Historia — his space port on the Earth, where he put it, as he comes down to it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It stands on ground levelled for it (open/real.js) and is kept in the globe's measure: set down anew when the place everything is counted from moves, as the pieces of a town are (streets/scene.js).
import { CustomBlending, Group, InstancedMesh, Matrix4, Mesh, OneFactor, Quaternion, Vector3, ZeroFactor } from "three";
import { SHIP_METRES } from "../../../runtime/space/shipSizes.js";
import { hash } from "../ground/land.js";
import { smooth } from "../open/height.js";
import { readShips } from "../ships/pictures.js";
import { coarseShape } from "../streets/coarse.js";
import { createBroad, createTreeShapes, many as manyOf } from "../walk/green.js";
import { createVehicles } from "../walk/vehicles.js";
import { freighterParts, makePort, TREES } from "./build.js";
import { BUILT } from "./places.js";
import { BERTHS, builtOf, fieldOf, HALL, offField, PARKED, portAxes } from "./plan.js";
import { portStuff } from "./stuff.js";
import { createVapour } from "./vapour.js";

const FILE = `${import.meta.env?.BASE_URL || "/"}space-age/ships.bin`, V = (v) => new Vector3(...v);
const CARS = [["hatch", "#7d1418"], ["saloon", "#26364e"], ["tall", "#9da2a6"], ["hatch", "#dfe0dd"], ["saloon", "#121416"], ["tall", "#4a4d50"], ["van", "#c9ccce"], ["saloon", "#8b8f90"]], OF_ONE = 40;
/** The cars before the hall, and two white vans at the court: all of a kind and colour are one thing to draw. */
const parked = (fleet, group, shadows, many) => {
  const spots = new Map(CARS.map((one) => [one.join(), []])); for (const [row, way] of PARKED) for (let n = 0; n < 100; n += 1) if (hash(n, row + way, 91) < many) spots.get(CARS[Math.floor(hash(n, row * way, 92) * CARS.length)].join()).push([HALL.x - 148.5 + n * 3 + (hash(n, row, 93) - 0.5) * 0.3, HALL.z + row + way * 2.6, (way * Math.PI) / 2 + (hash(n, way, 94) > 0.8 ? Math.PI : 0) + (hash(n, row, 95) - 0.5) * 0.03]); spots.get("van,#c9ccce").unshift([HALL.x - 34, HALL.z + 95, 0], [HALL.x + 26, HALL.z + 95, 0]);
  const own = [], put = new Matrix4(), at = new Matrix4(), about = new Vector3(0, 1, 0); for (const [name, list] of spots) { if (!list.length) continue; const [kind, colour] = name.split(","), made = fleet.make(kind, colour || undefined); made.updateMatrixWorld(true); for (const mesh of made.children) { const shape = coarseShape(mesh.geometry, 4.4 / 48, true); if (shape !== mesh.geometry) own.push(shape); const all = new InstancedMesh(shape, mesh.material, Math.min(OF_ONE, list.length)); all.castShadow = shadows && mesh.castShadow; all.receiveShadow = true; all.frustumCulled = false; all.renderOrder = mesh.renderOrder; list.slice(0, OF_ONE).forEach(([x, z, turn], n) => { at.makeRotationAxis(about, turn).setPosition(x, 0.07, z); put.multiplyMatrices(at, mesh.matrixWorld); all.setMatrixAt(n, put); }); group.add(all); } } return own;
};
/** The trees along its court (walk/green.js), whole ones. */
const planted = (all, group, shadows) => {
  const shapes = createTreeShapes(all), broad = createBroad(), rows = TREES.map(([x, z], id) => ({ x, z, y: 0.05, r: 2.5 + 1.1 * hash(id, 1, 96), tall: 0.95 + 0.2 * hash(id, 2, 96), id, hue: [0.86, 0.92, 0.8] })); Object.assign(shapes.leafy, { blending: CustomBlending, blendSrc: OneFactor, blendDst: ZeroFactor, blendSrcAlpha: OneFactor, blendDstAlpha: OneFactor });
  broad.forEach(({ wood, leaves }, k) => { const its = rows.filter(({ id }) => id % broad.length === k), stem = manyOf(wood, shapes.bark, its.length, { shade: shadows, plain: true }), crown = manyOf(leaves, shapes.leafy, its.length, { shade: shadows, tone: 0.8 }); stem.fill(its.map((one) => ({ ...one, hue: undefined }))); crown.fill(its); group.add(stem.mesh, crown.mesh); }); return { dispose() { shapes.dispose(); for (const { wood, leaves } of broad) { wood.dispose(); leaves.dispose(); } } };
};
/** Where vapour comes from, round a ship that is being filled: out of the pit along its front, from the lines at its stern, from two valves on its back, and where water lies under its engines. */
const STEAM = [[-70, -4, 22, 9, 0.30, 16, 5], [-38, -4, 23, 11, 0.38, 18, 6], [-8, -4, 23, 12, 0.42, 20, 7], [22, -3, 22, 13, 0.50, 22, 8], [48, -3, 22, 12, 0.42, 20, 8], [54, 27, -10, 11, 0.7, 30, 12], [70, 28, 4, 9, 0.7, 34, 11], [104, -7, 6, 13, 0.34, 9, 9], [98, -7, 20, 13, 0.5, 20, 9], [74, -3, 23, 12, 0.55, 22, 8]];
/** `all`: walk/scene.js; `heights`: open/real.js createReal, whose `port` this is: { lng, lat, turn, high, freighters }. A generator, a part of it at a step; it gives { group, from, off, near, dispose }. */
export const makePortScene = function* ({ all, heights, shadows = true }) {
  const { port, radius } = heights, axes = portAxes(port), up = V(axes.up), east = V(axes.east), south = V(axes.south), group = new Group(), turn = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(east, up, south)), high = port.high, many = Math.min(BERTHS.length, port.freighters || 0), p = new Vector3();
  const on = (x, z) => p.copy(up).multiplyScalar(radius).addScaledVector(east, x).addScaledVector(south, z).normalize(), own = new Matrix4();
  const said = [heights.warm(...up.toArray()), heights.lushAt(...up.toArray())], kind = builtOf(...said), its = BUILT[kind], stuff = portStuff(all, { lies: its.lies, wet: its.wet, wall: its.wall[1], ships: many }), field = fieldOf(many), clear = all.airy.value.z; yield; const ground = (x, z) => { const { x: a, y: b, z: c } = on(x, z); return heights.at(a, b, c, 1.3).high - high; }; const parts = yield* makePort({ kind, ground, freighters: many });
  const add = (shape, x = 0, z = 0) => { const mesh = new Mesh(shape, stuff); mesh.position.set(x, 0, z); mesh.castShadow = mesh.receiveShadow = shadows; group.add(mesh); return mesh; }; for (const [name, shape] of parts) { const mesh = add(shape); if (name === "field") mesh.castShadow = false; yield; }
  if (many) { let had = null; fetch(FILE).then((one) => one.arrayBuffer()).then((buffer) => { had = readShips(buffer); }).catch((error) => { console.warn("[port]", error); had = false; }); while (had === null) yield "wait"; if (had) { const shape = yield* freighterParts(had.ships.freighter, had.paint, SHIP_METRES.freighter); for (let n = 0; n < many; n += 1) add(shape, ...BERTHS[n]); } }
  const steam = many ? createVapour(all, BERTHS.slice(0, many).flatMap(([bx, bz]) => STEAM.map(([x, y, z, ...more]) => [bx + x, y, bz + z, ...more]))) : null; if (steam) group.add(steam.mesh);
  const fleet = createVehicles({ sharp: 512 }), own_ = parked(fleet, group, shadows, 0.55); yield; const wood = its.trees ? planted(all, group, shadows) : null; yield;
  return {
    group, said, kind, /** Everything is counted from `site` now, `base` its height. */
    from(site, base) { const back = site.turn.clone().invert(); group.quaternion.copy(back).multiply(turn); group.position.copy(up).applyQuaternion(back).multiplyScalar(radius + high); group.position.y -= radius + base; group.updateMatrixWorld(true); own.copy(group.matrixWorld).invert(); stuff.own.toPort.value.setFromMatrix4(own); },
    /** How far a spot here is from its field, below 0 on it. */ off: (x, z) => { p.set(x, 0, z).applyMatrix4(own); return offField(p.x, p.z, field) - 14; },
    /** Somebody looks from so many metres off its field: near it the air is thicker (dust, salt or ice, and what the ships leave in it). */ near(off) { all.airy.value.z = clear * (1 + (its.haze - 1) * smooth(9000, 1500, off)); },
    dispose() { for (const mesh of group.children) { if (mesh.isInstancedMesh) mesh.dispose(); else mesh.geometry.dispose(); } steam?.dispose(); for (const shape of own_) shape.dispose(); fleet.dispose(); wood?.dispose(); stuff.dispose(); group.removeFromParent(); },
  };
};
