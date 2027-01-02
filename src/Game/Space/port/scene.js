/*! Open Historia — his space port on the Earth, where he put it, as he comes down to it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It stands on ground levelled for it (open/real.js) and is kept in the globe's measure: set down anew when the place everything is counted from moves, as the pieces of a town are (streets/scene.js).
import { CustomBlending, Group, InstancedMesh, Matrix4, Mesh, OneFactor, Quaternion, Vector3, ZeroFactor } from "three";
import { SHIP_METRES } from "../../../runtime/space/shipSizes.js";
import { hash } from "../ground/land.js";
import { smooth } from "../open/height.js";
import { readShips } from "../ships/pictures.js";
import { coarseSlowly } from "../streets/coarse.js";
import { createBroad, createTreeShapes, many as manyOf } from "../walk/green.js";
import { createVehicles } from "../walk/vehicles.js";
import { kindsIn, parted } from "./apart.js";
import { freighterParts, makePort, TREES } from "./build.js";
import { makeLaunch } from "./launch.js";
import { launchTrees } from "./launchGround.js";
import { COURT, PAD } from "./launchPlan.js";
import { createGlows, lampsOf, launchLamps } from "./lights.js";
import { BUILT } from "./places.js";
import { createPortPeople } from "./people.js";
import { BERTHS, builtOf, fieldOf, HALL, offField, PARKED, portAxes, ROAD_LONG } from "./plan.js";
import { createStands } from "./stands.js";
import { isGround, portStuff } from "./stuff.js";
import { createVapour } from "./vapour.js";

const FILE = `${import.meta.env?.BASE_URL || "/"}space-age/ships.bin`, V = (v) => new Vector3(...v);
const CARS = [["hatch", "#7d1418"], ["saloon", "#26364e"], ["tall", "#9da2a6"], ["hatch", "#dfe0dd"], ["saloon", "#121416"], ["tall", "#4a4d50"], ["van", "#c9ccce"], ["saloon", "#8b8f90"]], OF_ONE = 40, CLOSE = 12;
// How the cars are drawn: up to how far off, in metres, and how large what is left out may be there. Further off than the last nobody can tell them from the ground.
const CAR_LEVELS = Object.freeze([[CLOSE, 0], [45, 4.4 / 34], [140, 0.3], [6000, 0.62]]);
// From how far off all else is drawn with fewer triangles, which of it, by how many it has, and how large what is left out there may be; and from how far off nothing of it is drawn: all of it is a few points of the picture then.
const AFAR = 2500, LARGE = 6000, ROUGH = 1.1, GONE = 40000;
/** The cars before the hall, and two white vans at the court: all of a kind and colour are one thing to draw. Gives { own, seen, spots }: `seen(x, z)`: he looks from there now; `spots` as stands.js takes them. */
const parked = function* (fleet, group, shadows, many, launch) {
  const shapes = new Map(), rough = function* (shape, size) { const key = `${shape.uuid} ${size}`; if (!shapes.has(key)) { const its = size ? yield* coarseSlowly(shape, size, true) : shape; if (its !== shape) own.push(its); shapes.set(key, its); } return shapes.get(key); }; // (Its paint and its panes are one shape, and so are all of a kind.)
  const spots = new Map(CARS.map((one) => [one.join(), []])); const rows = launch ? COURT.rows : PARKED, [X, Z, bays, first] = launch ? [COURT.x, COURT.z, COURT.many, (COURT.many * 3) / 2 - 1.5] : [HALL.x, HALL.z, 100, 148.5]; for (const [row, way] of rows) for (let n = 0; n < bays; n += 1) if (hash(n, row + way, 91) < many) spots.get(CARS[Math.floor(hash(n, row * way, 92) * CARS.length)].join()).push([X - first + n * 3 + (hash(n, row, 93) - 0.5) * 0.3, Z + row + way * 2.6, (way * Math.PI) / 2 + (hash(n, way, 94) > 0.8 ? Math.PI : 0) + (hash(n, row, 95) - 0.5) * 0.03]); if (!launch) spots.get("van,#c9ccce").unshift([HALL.x - 34, HALL.z + 95, 0], [HALL.x + 26, HALL.z + 95, 0]);
  const own = [], sets = [], put = new Matrix4(), at = new Matrix4(), about = new Vector3(0, 1, 0); for (const [name, list] of spots) {
    yield; if (!list.length) continue; const [kind, colour] = name.split(","), made = fleet.make(kind, colour || undefined), its = list.slice(0, OF_ONE); made.updateMatrixWorld(true);
    for (const mesh of made.children) {
      yield; const levels = []; for (const [, size] of CAR_LEVELS) { const all = new InstancedMesh(yield* rough(mesh.geometry, size), mesh.material, its.length); all.castShadow = shadows && mesh.castShadow; all.receiveShadow = true; all.frustumCulled = false; all.renderOrder = mesh.renderOrder; all.count = 0; group.add(all); levels.push(all); yield; }
      sets.push({ levels, all: its.map(([x, z, turn]) => { at.makeRotationAxis(about, turn).setPosition(x, 0.07, z); return [x, z, put.multiplyMatrices(at, mesh.matrixWorld).clone()]; }) });
    }
  }
  // (Those he stands among are drawn in full, those further off with fewer triangles. `y`: how high he is over them.)
  let was = null; const seen = (x, z, y = 0) => { if (was && Math.hypot(was[0] - x, was[1] - z, was[2] - y) < Math.max(4, 0.04 * y)) return false; was = [x, z, y]; for (const { levels, all } of sets) { for (const one of levels) one.count = 0; for (const [a, b, m] of all) { const off = Math.hypot(a - x, b - z, y), to = levels[CAR_LEVELS.findIndex(([far]) => off < far)]; if (!to) continue; to.setMatrixAt(to.count, m); to.count += 1; } for (const one of levels) { one.visible = one.count > 0; one.instanceMatrix.needsUpdate = one.visible; } } return true; }; seen(1e6, 1e6);
  return { own, seen, spots: [...spots.values()].flatMap((list) => list.slice(0, OF_ONE).map(([x, z, turn]) => [x, z, turn, 2.35, 0.95])) };
};
/** The trees along its court (walk/green.js), whole ones. */
const planted = (all, group, shadows, trees) => {
  const shapes = createTreeShapes(all), broad = createBroad(), rows = trees.map(([x, z], id) => ({ x, z, y: 0.05, r: 2.5 + 1.1 * hash(id, 1, 96), tall: 0.95 + 0.2 * hash(id, 2, 96), id, hue: [0.86, 0.92, 0.8] })); Object.assign(shapes.leafy, { blending: CustomBlending, blendSrc: OneFactor, blendDst: ZeroFactor, blendSrcAlpha: OneFactor, blendDstAlpha: OneFactor });
  broad.forEach(({ wood, leaves }, k) => { const its = rows.filter(({ id }) => id % broad.length === k), stem = manyOf(wood, shapes.bark, its.length, { shade: shadows, plain: true }), crown = manyOf(leaves, shapes.leafy, its.length, { shade: shadows, tone: 0.8 }); stem.fill(its.map((one) => ({ ...one, hue: undefined }))); crown.fill(its); group.add(stem.mesh, crown.mesh); }); return { dispose() { shapes.dispose(); for (const { wood, leaves } of broad) { wood.dispose(); leaves.dispose(); } } };
};
/** Where vapour comes from, round a ship that is being filled: out of the pit along its front, from the lines at its stern, from two valves on its back, and where water lies under its engines. */
const STEAM = [[-70, -4, 22, 9, 0.30, 16, 5], [-38, -4, 23, 11, 0.38, 18, 6], [-8, -4, 23, 12, 0.42, 20, 7], [22, -3, 22, 13, 0.50, 22, 8], [48, -3, 22, 12, 0.42, 20, 8], [54, 27, -10, 11, 0.7, 30, 12], [70, 28, 4, 9, 0.7, 34, 11], [104, -7, 6, 13, 0.34, 9, 9], [98, -7, 20, 13, 0.5, 20, 9], [74, -3, 23, 12, 0.55, 22, 8]];
/** The same at his launch site: from the valves of the rocket, and off the balls that hold what is cold. */
const OFF_IT = [[3.6, 34, 0, 7, 0.6, 26, -4], [-3.4, 47, 1, 6, 0.6, 24, -3], [2, 62, 2, 5, 0.5, 20, 3], [0, 16, 5, 12, 0.35, 22, 3], [-3, 16, -5, 11, 0.32, 20, 4], [22, 17, 5, 5, 0.4, 14, 3]].map(([x, y, z, ...more]) => [PAD.x + x, y, PAD.z + z, ...more]).concat([[-118, 33, -198, 6, 0.4, 20, 5], [-78, 33, -198, 6, 0.4, 20, 5]]);
/** `all`: walk/scene.js; `heights`: open/real.js createReal, `port` one of its `ports`: { lng, lat, turn, high, freighters, busy, or `launch` for his launch site: "lands" where his rockets come back and land, else "burns" }; `folk`: where the scene maker's people are, or null for nobody, `ready(group)`: settles once they can be drawn without a stop. A generator, a part of it at a step; it gives { group, crowd (its people, hung by themselves), from, off, near, ground, over, dispose }. */
export const makePortScene = function* ({ all, heights, port, shadows = true, folk = null, ready = null }) {
  const { radius } = heights, axes = portAxes(port), up = V(axes.up), east = V(axes.east), south = V(axes.south), group = new Group(), turn = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(east, up, south)), high = port.high, many = Math.min(BERTHS.length, port.freighters || 0), p = new Vector3();
  const on = (x, z) => p.copy(up).multiplyScalar(radius).addScaledVector(east, x).addScaledVector(south, z).normalize(), own = new Matrix4();
  const said = [heights.warm(...up.toArray()), heights.lushAt(...up.toArray())], kind = builtOf(...said), its = BUILT[kind], stuff = portStuff(all, { lies: its.lies, wet: its.wet, wall: its.wall[1], ships: many, plan: port.launch ? "launch" : "port" }), field = fieldOf(many); yield; const ground = (x, z) => { const { x: a, y: b, z: c } = on(x, z); return heights.at(a, b, c, 1.3).high - high; }; const parts = yield* (port.launch ? makeLaunch({ kind, ground, lands: port.launch === "lands" }) : makePort({ kind, ground, freighters: many, busy: port.busy ?? 1 })), all_ = parts.map(([name, shape]) => ({ name, shape }));
  // (Each shape in two, its concrete and the rest; what they are drawn by is made once all of them are there.)
  const built = [], add = function* (name, shape, spots = [[0, 0]]) { const two = yield* parted(shape, name === "field" ? () => true : isGround); two.forEach((its, n) => { if (its) built.push({ shape: its, of: n, spots, casts: name !== "field" }); }); }; for (const [name, shape] of parts) { yield* add(name, shape); yield; }
  if (many) { let had = null; fetch(FILE).then((one) => one.arrayBuffer()).then((buffer) => { had = readShips(buffer); }).catch((error) => { console.warn("[port]", error); had = false; }); while (had === null) yield "wait"; if (had) { const shape = yield* freighterParts(had.ships.freighter, had.paint, SHIP_METRES.freighter); yield* add("ship", shape, BERTHS.slice(0, many)); for (let n = 0; n < many; n += 1) all_.push({ name: "ship", shape, x: BERTHS[n][0], z: BERTHS[n][1] }); } }
  const both = [0, 1].map((n) => { const uses = kindsIn(built.filter((one) => one.of === n).map((one) => one.shape)); return uses.length ? stuff.of(uses) : null; }), ours = new Set(both); for (const { shape, of, spots, casts } of built) for (const [x, z] of spots) { const mesh = new Mesh(shape, both[of]); mesh.position.set(x, 0, z); mesh.receiveShadow = shadows; mesh.castShadow = shadows && casts; group.add(mesh); } yield;
  const steam = port.launch ? createVapour(all, OFF_IT) : many ? createVapour(all, BERTHS.slice(0, many).flatMap(([bx, bz]) => STEAM.map(([x, y, z, ...more]) => [bx + x, y, bz + z, ...more]))) : null; if (steam) group.add(steam.mesh); const glows = createGlows(all, port.launch ? launchLamps() : lampsOf(many)); group.add(glows.points);
  const fleet = createVehicles({ sharp: 512, parked: true }); yield; const { own: own_, seen, spots: cars } = yield* parked(fleet, group, shadows, port.launch ? 0.7 : 0.15 + 0.4 * (port.busy ?? 1), !!port.launch); yield; const trees = port.launch ? launchTrees(kind) : its.trees ? TREES : [], wood = trees.length ? planted(all, group, shadows, trees) : null; yield; const stands = yield* createStands({ parts: all_, freighters: many, trees, cars, launch: !!port.launch }); let zero = 0, lit = 0;
  // (From here to the port's own metres, and how high here a height of its own is.)
  const into = (x, z) => p.set(x, zero, z).applyMatrix4(own), up_ = (x, y, z) => { const { elements: e } = group.matrixWorld; return e[1] * x + e[5] * y + e[9] * z + e[13]; };
  // (What stands there, as it is drawn from afar. Three ships are one shape.)
  const afar = [], made_ = new Map(); for (const mesh of group.children) { const { geometry: shape } = mesh; if (!ours.has(mesh.material) || (shape.index?.count ?? shape.attributes.position.count) / 3 < LARGE) continue; if (!made_.has(shape)) { const its = yield* coarseSlowly(shape, ROUGH, true); if (its !== shape) own_.push(its); made_.set(shape, its); yield; } afar.push([mesh, shape, made_.get(shape)]); }
  let rough = false; const roughly_ = (is) => { if (is === rough) return false; rough = is; for (const [mesh, fine, less] of afar) mesh.geometry = is ? less : fine; return true; };
  const people = folk ? createPortPeople({ base: folk, stands, ships: many, kind, launch: !!port.launch, ready, out: (x, z, y) => { p.set(x, y, z).applyMatrix4(group.matrixWorld); return [p.x, p.y, p.z]; } }) : null;
  return {
    group, crowd: people?.group || null, people, said, kind, /** Everything is counted from `site` now, `base` its height. */
    from(site, base) { const back = site.turn.clone().invert(); group.quaternion.copy(back).multiply(turn); group.position.copy(up).applyQuaternion(back).multiplyScalar(radius + high); group.position.y -= radius + base; group.updateMatrixWorld(true); own.copy(group.matrixWorld).invert(); zero = group.position.y; stuff.own.toPort.value.setFromMatrix4(own); stuff.own.middle.value.copy(group.position); },
    /** How far a spot here is from its field, below 0 on it. */ off: (x, z) => { into(x, z); return Math.min(offField(p.x, p.z, field) - 14, stands.on(p.x, p.z) ? -1 : 1e9); },
    /** The land as it lies here (land/lie.js lieOn) with the port on it: how high he stands, what a ship must keep clear of, and no water on its field. */
    ground(lie) {
      const { x: X, z: Z } = group.position, far = field.w + ROAD_LONG + 400, near = (x, z) => Math.hypot(x - X, z - Z) < far, land = (bare) => (a, b) => { const { elements: e } = group.matrixWorld, x = e[0] * a + e[8] * b + e[12], z = e[2] * a + e[10] * b + e[14]; return bare(x, z) - up_(a, 0, b); };
      const high = (bare) => { const its = land(bare); return (x, z) => { if (!near(x, z)) return bare(x, z); const { x: a, z: b } = into(x, z); return stands.on(a, b) ? up_(a, stands.floor(a, b, its), b) : bare(x, z); }; }, ground = high(lie.ground), on = (x, z) => { const { x: a, z: b } = into(x, z); return stands.on(a, b); };
      return { ...lie, ground, far: high(lie.far), stands: (x, z) => { if (!near(x, z)) return lie.stands(x, z); const { x: a, z: b } = into(x, z), top = stands.stands(a, b); return top > 0 ? top : on(x, z) ? 0 : lie.stands(x, z); }, wet: (x, z) => !(near(x, z) && on(x, z)) && lie.wet(x, z), over: (at) => (near(at.x, at.z) && on(at.x, at.z) ? at.y - ground(at.x, at.z) : lie.over(at)) };
    },
    /** As walk/solid.js has them, for whoever stands at x, z here, his feet at y. */
    clear(x, z, r, y, loose) { const { x: a, z: b } = into(x, z), high_ = up_(a, 0, b), by = people ? people.clear(a, b, r) : { x: a, z: b }, to = stands.solid.clear(by.x, by.z, r, y - high_, loose); if (to.x === a && to.z === b) return { x, z }; const { elements: e } = group.matrixWorld, u = to.x - a, v = to.z - b; return { x: x + e[0] * u + e[8] * v, z: z + e[2] * u + e[10] * v }; },
    floor(x, z, y) { const { x: a, z: b } = into(x, z), here = up_(a, 0, b); return here + stands.solid.floor(a, b, y - here); }, over(x, z, y) { const { x: a, z: b } = into(x, z); return stands.solid.over(a, b, y - up_(a, 0, b)); },
    /** Those who are there go about. `eye`: where he looks from, `over` so many metres up; `foot`: he stands there. Gives whether shadows have to be drawn anew. */
    step(dt, eye, over, foot) { const { x, z } = into(eye.x, eye.z), off = Math.hypot(Math.max(0, offField(x, z, field)), over); group.visible = off < GONE; if (people) people.group.visible = group.visible; if (!group.visible) return false; const other = [seen(x, z, over), roughly_(off > AFAR)].some(Boolean); return Boolean(people?.step(dt, x, z, over, foot)) || other; },
    /** How much of the light round him is that of its lamps by night, 0 to 1. */ get much() { return lit; },
    /** Somebody looks from so many metres off its field. Gives how many times thicker the air is there (dust, salt or ice, and what the ships leave in it). */ near(off) { lit = 0.9 * smooth(2500, 500, off); return 1 + (its.haze - 1) * smooth(9000, 1500, off); },
    dispose() { roughly_(false); people?.dispose(); for (const mesh of group.children) { if (mesh.isInstancedMesh) mesh.dispose(); else mesh.geometry?.dispose(); } steam?.dispose(); glows.dispose(); for (const shape of own_) shape.dispose(); fleet.dispose(); wood?.dispose(); stuff.dispose(); group.removeFromParent(); },
  };
};
