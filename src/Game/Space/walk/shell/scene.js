/*! Open Historia — the city of the Ouranth, drawn to walk through © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One walks here from the world's card or one's ship: ../../cities/. It gives what ../scene.js createWalk gives. Neither the star nor the white sun moves, so there is no evening here: `sunAt` leaves the light where it is.
import { AmbientLight, Color, DirectionalLight, HemisphereLight, Matrix4, Mesh, PCFShadowMap, PerspectiveCamera, Scene, Vector3, WebGLRenderer } from "three";
import { breath } from "../breath.js";
import { airOf } from "../air.js";
import { createFinish } from "../finish.js";
import { createMany, pieces } from "../many.js";
import { createGrain, createStuff } from "../stuff.js";
import { KINDS } from "./built.js";
import { createOutside, gate, rampart, RAMPARTS } from "./end.js";
import { AIR, createHeaven, heart } from "./heaven.js";
import { ABOUTS, edgeLamp, porch, post, railing } from "./kit.js";
import { arms, bridge, crown, hall, halo, stair, valley } from "./landmarks.js";
import { createLights, createPools } from "./lights.js";
import { HUES, layMore, ouranth } from "./look.js";
import { marksReady } from "./marks.js";
import { ABOUT, BRIDGES, CROWN, EDGE, EDGES, FLIGHTS, groundOf, HALO, NICHES, POSTS, RAILS, SOUTH, STANDING } from "./plan.js";
import { solidOf } from "./way.js";

const put = ({ x, y = 0, z, turn = 0, s = 1 }) => new Matrix4().makeRotationY(-turn).scale(new Vector3(s, s, s)).setPosition(x, y, z), rad = Math.PI / 180, WARM = [1.5, 1.0, 0.55], PALE = [1.0, 0.82, 1.7], away = ({ x, z, turn }, d) => [x + Math.sin(turn) * d, z - Math.cos(turn) * d];
/** How far before the middle of each its door lies, for the light that falls out of it. */
const DOORS = { bud: 10, home: 13, tall: 14, front: 12.5, front2: 12.5, row: 11, hall: 19, slim: 13.5, spire: 29, needle: 22, wing: 27 };
/** Up to how many metres off a building is drawn as one sees it from the street, from across the avenue, from the other end of the city; beyond that from afar (built.js). */
const HOUSE = [75, 260, 620], TOWER = [150, 480, 1100], GREAT_ = new Set(["spire", "needle", "wing"]);
export const createShell = async ({ canvas, samples = 4 }) => {
  marksReady(); const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: true }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.info.autoReset = false;
  // (The white sun: behind and to the left of whoever comes up the valley, low enough to throw long shadows across it.)
  const scene = new Scene(), camera = new PerspectiveCamera(65, 1, 0.12, 14000), finish = createFinish(renderer, { samples }), grain = { value: createGrain() }, toStar = heart(), toSun = new Vector3(-Math.cos(27 * rad) * Math.sin(48 * rad), Math.sin(27 * rad), Math.cos(27 * rad) * Math.cos(48 * rad));
  const all = { ...airOf({ air: 0.1, warmth: 0.2, water: 0, life: 0 }, { sand: "#3a2a26" }), grain, soil: { value: new Color(HUES.slate) }, sandy: { value: 0 }, indoors: { value: 0.3 }, lamps: { value: 1 }, dusted: { value: 0 }, mirrors: { value: 0 }, heart: { value: toStar }, asleep: { value: 1 } };
  finish.last.uniforms.white.value = new Vector3(1, 1, 1); all.toSun.value = toSun; all.airy.value.z = 0.00034; all.sunTint.value.setRGB(1, 0.95, 0.93);
  const kinds = ouranth(); kinds.head = `uniform vec3 heart;${AIR}${kinds.head}`; kinds.seen = "seenHere"; const stuff = layMore(createStuff(all, { extra: kinds, both: true })), held = [stuff], light = new DirectionalLight(new Color(1, 0.94, 0.88), 4.3), wide = new DirectionalLight("#000000", 0), star = new DirectionalLight(new Color(1, 0.42, 0.14), 1.1), dim = new AmbientLight(new Color(0.52, 0.46, 0.72), 0.28), above = new HemisphereLight(new Color(0.40, 0.42, 0.72), new Color(0.40, 0.26, 0.26), 0.55), sky = createHeaven(all, toSun); star.position.copy(toStar).setY(0.34); scene.add(light, light.target, wide, wide.target, star, dim, above, sky.mesh); scene.environmentIntensity = 0.65;
  for (const [one, bias] of [[light, -0.0003], [wide, -0.0004]]) { one.castShadow = true; one.shadow.mapSize.set(4096, 4096); one.shadow.bias = bias; one.shadow.radius = 2; one.shadow.autoUpdate = false; } const side = new Vector3(0, 1, 0).cross(toSun).normalize(), over = new Vector3().copy(toSun).cross(side), middle = new Vector3(); let reach = 130, last = null, near = null;
  const cast = (one, x, y, z, far, depth) => { const square = (2 * far) / one.shadow.mapSize.x, on = (w) => Math.round((x * w.x + y * w.y + z * w.z) / square) * square, s = one.shadow.camera; middle.copy(side).multiplyScalar(on(side)).addScaledVector(over, on(over)).addScaledVector(toSun, x * toSun.x + y * toSun.y + z * toSun.z); one.target.position.copy(middle); one.position.copy(middle).addScaledVector(toSun, depth); one.target.updateMatrixWorld(); Object.assign(s, { left: -far, right: far, top: far, bottom: -far, near: 10, far: depth * 2 }); s.updateProjectionMatrix(); one.shadow.normalBias = square * 1.4; one.shadow.needsUpdate = true; };
  const env = sky.around(renderer), behind = sky.behind(renderer); scene.add(behind.group); scene.environment = env.texture; cast(wide, 0, 60, 0, 1250, 2200);
  await breath(); const outside = createOutside(all, toSun); scene.add(outside.group); await breath(); for (const shape of pieces(valley(), 130)) { const mesh = new Mesh(shape, stuff); mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh); held.push(shape); }
  // (Who throws which shadow: near him everything, as finely as from across the avenue; for the whole valley the plainest of each. What only stands about throws none on the whole.)
  const many = createMany(scene, stuff, { casts: [{ shadow: light.shadow, reach: () => reach, level: 1 }, { shadow: wide.shadow, reach: 1e9, level: 3 }] }), drawn = {}, set = (levels, rows, off, name = null) => { const nets = levels.map((made) => made?.shapes || []); if (name) drawn[name] = nets[1]?.length ? nets[1] : nets[0]; many.add(nets, rows, off); }, one = [{ x: 0, z: CROWN.z }];
  for (const [name, make] of Object.entries(KINDS)) { await breath(); set([0, 1, 2, 3].map(make), STANDING.filter(({ kind }) => kind === name), GREAT_.has(name) ? [220, 600, 1400] : name === "slim" ? TOWER : HOUSE, name); } await breath(); set([crown(), crown(1)], one, 520, "crown"); await breath(); set([hall(), null], one, 210, "hall"); await breath(); set([0, 1, 3].map(gate), [{ x: 0, z: SOUTH }], [190, 700]); for (const { s, from, to, x, y, z } of RAMPARTS) { await breath(); set([0, 1, 3].map((level) => rampart(s, from, to, level)), [{ x, y, z }], [190, 700]); } await breath(); set([halo(), halo(1)], [HALO], 260, "halo"); await breath(); for (const { z, y, half } of BRIDGES) set([bridge(half), bridge(half, 1)], [{ x: 0, y, z }], 260);
  await breath(); set([stair(), stair(1)], FLIGHTS.filter((at) => !at.arms), 120); set([arms(), arms(1)], FLIGHTS.filter((at) => at.arms), 170); set([post(false), post(true)], POSTS, 90, "post"); set([edgeLamp(false), edgeLamp(true), null], EDGES, [45, 260], "lamp"); set([porch(), null], NICHES, 85, "porch"); set([railing(), null], RAILS, 45); for (const [name, make] of Object.entries(ABOUTS)) { const levels = [make(false), make(true)], rows = ABOUT.filter(({ kind }) => kind === name); if (name === "sleeper") set(levels, rows, 60, name); else set([...levels, null], rows, [45, 160], name); }
  await breath(); const high = { value: 900 }, lampAt = (at, d, h) => { const [x, z] = away(at, d); return [x, at.y + h, z]; }, shine = createLights(all, [...POSTS.map((at) => [...lampAt(at, 2.55, 6.3), 10, WARM]), ...EDGES.map((at, n) => [...lampAt(at, 0.52, 2.1), 8, n % 5 ? WARM : PALE]), [0, 592, CROWN.z, 90, PALE]], high), VIOLET = [0.10, 0.075, 0.24];
  const pools = createPools(all, [...POSTS.map((at) => [...lampAt(at, 2.55, 0), 13, [0.40, 0.235, 0.115]]), ...EDGES.map((at, n) => [...lampAt(at, -1.6, 0), 10, n % 5 ? [0.52, 0.31, 0.15] : [0.30, 0.21, 0.55]]), ...STANDING.map((at) => [...lampAt(at, DOORS[at.kind] * at.s, 0), 8, [0.44, 0.28, 0.17]]), ...ABOUT.flatMap((at) => (at.kind === "sleeper" ? [[at.x, at.y, at.z, 6.5, VIOLET]] : at.kind === "stall" ? [[...lampAt(at, 1.2, 0), 5.5, [0.36, 0.24, 0.15]]] : []))]); scene.add(shine.mesh, pools.mesh);
  return {
    follow(x, z, now = false, y = 0) { if (now || !near || Math.hypot(x - near.x, z - near.z) > 6) { near = { x, z }; many.follow(x, y, z); } if (!now && last && Math.hypot(x - last.x, z - last.z) < 14) return false; last = { x, z }; cast(light, x, y, z, reach, 1800); if (now) wide.shadow.needsUpdate = true; return true; },
    solid: () => solidOf(drawn),
    /** `far`: how far the fine shadow reaches, for pictures. */
    set({ full, far }) { finish.set({ samples: full ? 4 : 0, shade: full }); for (const at of [light, wide]) { at.shadow.mapSize.setScalar(full ? 4096 : 2048); at.shadow.map?.dispose(); at.shadow.map = null; at.shadow.needsUpdate = true; } reach = far || (full ? 130 : 80); last = null; },
    size(w, h, ratio = 1) { renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); high.value = h * ratio; camera.aspect = w / h; camera.updateProjectionMatrix(); },
    sunAt() {}, ground: groundOf, sea: -Infinity, edge: EDGE, lamps: [], lights: [], renderer, scene, camera, light, dim, all, stuff, finish,
    render(open = 1) { renderer.info.reset(); sky.mesh.position.copy(camera.position); behind.set({ eye: camera.position, ratio: renderer.getPixelRatio(), drawn: 0.3 }); many.look(camera); finish.render(scene, camera, open); return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }; },
    dispose() { many.dispose(); shine.dispose(); pools.dispose(); for (const at of held) at.dispose(); sky.dispose(); outside.dispose(); behind.dispose(); env.dispose(); grain.value.dispose(); finish.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
  };
};
