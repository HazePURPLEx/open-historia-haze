/*! Open Historia — the city the Ordin keep, drawn to walk through © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One walks here from the world's card or one's ship: ../../cities/. It gives what ../scene.js createWalk gives. What the water and the polished ground show is drawn first, from under the ground, at half the size.
import { AmbientLight, Color, DirectionalLight, HalfFloatType, InstancedMesh, LinearMipmapLinearFilter, Matrix4, Mesh, PCFShadowMap, PerspectiveCamera, Scene, Vector3, WebGLRenderer, WebGLRenderTarget } from "three";
import { airOf } from "../air.js";
import { lookOf } from "../../talk/night.js";
import { createFinish } from "../finish.js";
import { createMany } from "../many.js";
import { builder } from "../shapes.js";
import { createGrain, createStuff } from "../stuff.js";
import { carrier, core, KINDS, road } from "./built.js";
import { createHeaven } from "./heaven.js";
import { HUES, KEPT_KIND, layMore, ORDIN } from "./look.js";
import { marksReady } from "./marks.js";
import { loadMarch } from "./march.js";
import { loadObelisks } from "./obelisk.js";
import { BLOCKS, CORE, EDGE, FAST, groundOf, LINES, PITCH, ROADS, SPIRE, STANDING, WAITING } from "./plan.js";
import { createWays } from "./solid.js";
import { spire } from "./spire.js";
import { bastion, hall, inHall, plinth, terrace } from "./terrace.js";

const put = ({ x, y = 0, z, turn = 0, tall = 1 }) => new Matrix4().makeRotationY(-turn).scale(new Vector3(1, tall, 1)).setPosition(x, y, z), rad = Math.PI / 180, REACH = 9000, SHADE = 1100;
/** `sun`: how high it stands and which way round from the north, in degrees. */
export const createKept = ({ canvas, sun = [27, -62], samples = 4 }) => {
  marksReady(); const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: true }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.info.autoReset = false;
  const scene = new Scene(), camera = new PerspectiveCamera(65, 1, 0.12, 12000), finish = createFinish(renderer, { samples }), grain = { value: createGrain() }, toSun = new Vector3(), seen = new WebGLRenderTarget(8, 8, { type: HalfFloatType, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, samples: 4 }), below = new PerspectiveCamera(), half = new Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  finish.last.uniforms.white.value = new Vector3(1, 1, 1); const all = { ...airOf({ air: 0.1, warmth: 0.3, water: 0, life: 0 }, { sand: "#7c868b" }), grain, soil: { value: new Color(HUES.stone) }, sandy: { value: 0 }, indoors: { value: 0.3 }, lamps: { value: 1 }, dusted: { value: 0 }, mirrors: { value: 0 }, mirrorIn: { value: seen.texture }, mirrorAt: { value: new Matrix4() }, mirrored_: { value: 1 }, dayKept: { value: 1 } };
  all.toSun.value = toSun; all.airy.value.z = 0.00020; all.sunTint.value.setRGB(0.86, 0.94, 1);
  const stuff = layMore(createStuff(all, { extra: ORDIN })), held = [stuff], light = new DirectionalLight(all.sunTint.value.clone(), 7.0), dim = new AmbientLight(new Color(0.46, 0.55, 0.66), 0.62), sky = createHeaven(all), fill = new DirectionalLight(new Color(0.60, 0.72, 0.90), 1.9); fill.position.set(0.7, 0.45, 0.8); scene.add(fill); scene.add(light, light.target, dim, sky.mesh); scene.environmentIntensity = 2.0;
  light.castShadow = true; light.shadow.bias = -0.0003; light.shadow.autoUpdate = false; const side = new Vector3(), over = new Vector3(), middle = new Vector3(); let reach = 150, last = null, near = null, env = null;
  const cast = (x, y, z) => { const square = (2 * reach) / light.shadow.mapSize.x, on = (w) => Math.round((x * w.x + y * w.y + z * w.z) / square) * square, s = light.shadow.camera; middle.copy(side).multiplyScalar(on(side)).addScaledVector(over, on(over)).addScaledVector(toSun, x * toSun.x + y * toSun.y + z * toSun.z); light.target.position.copy(middle); light.position.copy(middle).addScaledVector(toSun, 1600); light.target.updateMatrixWorld(); Object.assign(s, { left: -reach, right: reach, top: reach, bottom: -reach, near: 10, far: 3200 }); s.updateProjectionMatrix(); light.shadow.normalBias = square * 1.4; light.shadow.needsUpdate = true; };
  const sunAt = (way, late = 0) => { toSun.copy(way).normalize(); all.late.value = late; side.set(0, 1, 0).cross(toSun).normalize(); over.copy(toSun).cross(side); env?.dispose(); env = sky.around(renderer); scene.environment = env.texture; last = null; };
  const flat = builder().quad([[-REACH, 0, REACH], [REACH, 0, REACH], [REACH, 0, -REACH], [-REACH, 0, -REACH]], KEPT_KIND.ground, HUES.stone, {}).done(), ground = new Mesh(flat, stuff); ground.receiveShadow = true; ground.frustumCulled = false; scene.add(ground); held.push(flat);
  // (The sun stands low and the towers are high: whatever is within `SHADE` metres may throw a shadow into what one sees.)
  const casts = [{ shadow: light.shadow, reach: SHADE, level: 1 }], many = createMany(scene, stuff, { casts }), sets = [many], set = (make, rows, off) => many.add([make(false).shapes, make(true).shapes], rows, off), obelisks = STANDING.filter(({ kind }) => kind === "obelisk");
  for (const [name, make] of Object.entries(KINDS)) set(make, STANDING.filter(({ kind }) => kind === name), 400); set(plinth, BLOCKS.filter(({ i }) => i > 1), 120); set(terrace, BLOCKS.filter(({ i }) => i === 1), 160); set(bastion, obelisks.map((one) => ({ ...one, x: BLOCKS.reduce((near_, lot) => (Math.hypot(lot.x - one.x, lot.z - one.z) < Math.hypot(near_.x - one.x, near_.z - one.z) ? lot : near_)).x })), 400);
  // (The core at one end of the avenue and the great tower at the other, the raised roads along it and across it.)
  const stand = (made, one) => { for (const shape of made.shapes) { const mesh = new Mesh(shape, stuff); mesh.applyMatrix4(put(one)); mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh); held.push(shape); } }; stand(core(CORE.r, CORE.y), { x: 0, z: CORE.z }); for (const made of [spire(), hall()]) stand(made, { x: 0, z: SPIRE.z }); const long = ROADS.from - ROADS.to, way = road(long, ROADS.wide, ROADS.y), over_ = road(12 * PITCH, ROADS.wide, ROADS.high); for (const side_ of [-1, 1]) stand(way, { x: side_ * ROADS.x, y: ROADS.y, z: ROADS.from - long / 2 }); for (const z of ROADS.across) stand(over_, { x: 0, y: ROADS.high, z, turn: Math.PI / 2 });
  // What flies: each line is one mesh that goes on by as much as two of them are apart, and begins again.
  const box = carrier().shapes[0], lines = LINES.map((line) => { const n = Math.floor(line.long / line.by), mesh = new InstancedMesh(box, stuff, n), along = line.z === undefined; for (let k = 0; k < n; k += 1) mesh.setMatrixAt(k, put(along ? { x: line.x, y: line.y, z: line.from - (k + 1) * line.by, turn: line.way > 0 ? 0 : Math.PI } : { x: line.from - (k + 1) * line.by, y: line.y, z: line.z, turn: (line.way * Math.PI) / 2 })); mesh.frustumCulled = false; scene.add(mesh); held.push(mesh); return { ...line, mesh, along }; }); held.push(box);
  const fly = (seconds) => { for (const { mesh, along, way: to, by } of lines) { const gone = (seconds * FAST) % by; if (along) mesh.position.z = to > 0 ? by - gone : gone; else mesh.position.x = to > 0 ? gone : by - gone; mesh.updateMatrixWorld(); } };
  let march = null, gone = false; const come = (made) => { if (gone) { made.dispose(); return null; } held.push(made); return made; }, ready = Promise.all([loadObelisks(scene, all, obelisks, casts).then((made) => { if (come(made)) { sets.push(made); near = last = null; } }), loadMarch(scene, all, [...WAITING, ...inHall()]).then((made) => { march = come(made); near = null; })]);
  const look = (from, finest) => { for (const one of sets) one.look(from); march?.look(from, all.seconds.value, finest); };
  const high = sun[0] * rad, turn = sun[1] * rad; sunAt(new Vector3(Math.cos(high) * Math.sin(turn), Math.sin(high), -Math.cos(high) * Math.cos(turn)));
  // Its lamps burn day and night. The hour only changes how much comes through the clouds.
  const DAY = [light.intensity, dim.intensity, fill.intensity, scene.environmentIntensity]; let asked = -1; const hourAt = (hour) => { const day = Math.min(1, lookOf(hour).sky); if (Math.abs(day - asked) < 0.01) return; asked = day; all.dayKept.value = day; light.intensity = DAY[0] * (0.06 + 0.94 * day); dim.intensity = DAY[1] * (0.45 + 0.55 * day); fill.intensity = DAY[2] * (0.35 + 0.65 * day); scene.environmentIntensity = DAY[3]; env?.dispose(); env = sky.around(renderer); scene.environment = env.texture; };
  let mirrors = true; const mirror = () => {
    if (!mirrors) return;
    ground.visible = false; const at = new Vector3(), way = new Vector3(); camera.getWorldPosition(at); camera.getWorldDirection(way); below.position.set(at.x, -at.y, at.z); below.up.set(0, 1, 0); below.lookAt(at.x + way.x, -(at.y + way.y), at.z + way.z); below.updateMatrixWorld(); below.projectionMatrix.copy(camera.projectionMatrix); below.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
    all.mirrorAt.value.copy(half).multiply(below.projectionMatrix).multiply(below.matrixWorldInverse); all.mirrorIn.value = null; sky.mesh.position.copy(below.position); look(below, 1); const was = renderer.getRenderTarget(); renderer.setRenderTarget(seen); renderer.clear(); renderer.render(scene, below); renderer.setRenderTarget(was); all.mirrorIn.value = seen.texture; ground.visible = true;
  };
  return {
    /** Done when the obelisks and the machines have come. */ ready,
    follow(x, z, now = false, y = 0) { if (now || !near || Math.hypot(x - near.x, z - near.z) > 6) { near = { x, z }; for (const one of sets) one.follow(x, y, z); march?.follow(x, y, z); } if (!now && last && Math.hypot(x - last.x, z - last.z) < 14) return false; last = { x, z }; cast(x, y, z); return true; },
    /** What stands in somebody's way (solid.js); the machines on the avenue as they are at that moment. */ solid: () => createWays(() => all.seconds.value),
    /** `full: false`, for weak computers: no picture in the wet ground, plainer machines, no soft shade. */ set({ full, wide }) { mirrors = full; all.mirrored_.value = full ? 1 : 0; finish.set({ samples: full ? 4 : 0, shade: full }); light.shadow.mapSize.setScalar(full ? 4096 : 2048); light.shadow.map?.dispose(); light.shadow.map = null; reach = wide || (full ? 150 : 90); last = null; },
    size(w, h, ratio = 1) { renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); seen.setSize(Math.round((w * ratio) / 2), Math.round((h * ratio) / 2)); camera.aspect = w / h; camera.updateProjectionMatrix(); },
    sunAt, hourAt, ground: groundOf, sea: -Infinity, edge: EDGE, lamps: [], lights: [], renderer, scene, camera, light, dim, all, stuff, finish,
    render(open = 1) { renderer.info.reset(); fly(all.seconds.value); mirror(); look(camera, mirrors ? 0 : 1); sky.mesh.position.copy(camera.position); finish.render(scene, camera, open); return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }; },
    dispose() { gone = true; many.dispose(); for (const one of held) one.dispose(); seen.dispose(); sky.dispose(); env?.dispose(); grain.value.dispose(); finish.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
  };
};
