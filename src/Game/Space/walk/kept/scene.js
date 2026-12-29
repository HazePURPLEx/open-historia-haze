/*! Open Historia — the city the Ordin keep, drawn to walk through © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Nothing in the game opens this yet. It gives what ../scene.js createWalk gives. What the water and the polished ground show is drawn first, from under the ground, at half the size.
import { AmbientLight, Color, DirectionalLight, HalfFloatType, InstancedMesh, LinearMipmapLinearFilter, Matrix4, Mesh, PCFShadowMap, PerspectiveCamera, Scene, Vector3, WebGLRenderer, WebGLRenderTarget } from "three";
import { airOf } from "../air.js";
import { createFinish } from "../finish.js";
import { createMany } from "../hold/many.js";
import { builder } from "../shapes.js";
import { createSolid } from "../solid.js";
import { createGrain, createStuff } from "../stuff.js";
import { carrier, core, KINDS, plinth, road } from "./built.js";
import { createHeaven } from "./heaven.js";
import { HUES, KEPT_KIND, layMore, ORDIN } from "./look.js";
import { marksReady } from "./marks.js";
import { loadObelisks } from "./obelisk.js";
import { BLOCK, BLOCKS, CORE, EDGE, FILES, groundOf, LINES, PITCH, ROADS, STANDING } from "./plan.js";

const put = ({ x, y = 0, z, turn = 0, tall = 1 }) => new Matrix4().makeRotationY(-turn).scale(new Vector3(1, tall, 1)).setPosition(x, y, z), rad = Math.PI / 180, REACH = 9000;
/** `sun`: how high it stands and which way round from the north, in degrees. */
export const createKept = ({ canvas, sun = [27, -62], samples = 4 }) => {
  marksReady(); const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: true }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.info.autoReset = false;
  const scene = new Scene(), camera = new PerspectiveCamera(65, 1, 0.12, 12000), finish = createFinish(renderer, { samples }), grain = { value: createGrain() }, toSun = new Vector3(), seen = new WebGLRenderTarget(8, 8, { type: HalfFloatType, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, samples: 0 }), below = new PerspectiveCamera(), half = new Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  finish.last.uniforms.white.value = new Vector3(1, 1, 1); const all = { ...airOf({ air: 0.1, warmth: 0.3, water: 0, life: 0 }, { sand: "#7c868b" }), grain, soil: { value: new Color(HUES.stone) }, sandy: { value: 0 }, indoors: { value: 0.3 }, lamps: { value: 1 }, dusted: { value: 0 }, mirrors: { value: 0 }, mirrorIn: { value: seen.texture }, mirrorAt: { value: new Matrix4() }, mirrorPx: { value: 1 } };
  all.toSun.value = toSun; all.airy.value.z = 0.00020; all.sunTint.value.setRGB(0.86, 0.94, 1);
  const stuff = layMore(createStuff(all, { extra: ORDIN })), held = [stuff], light = new DirectionalLight(all.sunTint.value.clone(), 7.0), dim = new AmbientLight(new Color(0.46, 0.55, 0.66), 0.62), sky = createHeaven(all), fill = new DirectionalLight(new Color(0.60, 0.72, 0.90), 1.9); fill.position.set(0.7, 0.45, 0.8); scene.add(fill); scene.add(light, light.target, dim, sky.mesh); scene.environmentIntensity = 2.0;
  light.castShadow = true; light.shadow.bias = -0.0003; light.shadow.autoUpdate = false; const side = new Vector3(), over = new Vector3(), middle = new Vector3(); let reach = 150, last = null, near = null, env = null;
  const cast = (x, y, z) => { const square = (2 * reach) / light.shadow.mapSize.x, on = (w) => Math.round((x * w.x + y * w.y + z * w.z) / square) * square, s = light.shadow.camera; middle.copy(side).multiplyScalar(on(side)).addScaledVector(over, on(over)).addScaledVector(toSun, x * toSun.x + y * toSun.y + z * toSun.z); light.target.position.copy(middle); light.position.copy(middle).addScaledVector(toSun, 1600); light.target.updateMatrixWorld(); Object.assign(s, { left: -reach, right: reach, top: reach, bottom: -reach, near: 10, far: 3200 }); s.updateProjectionMatrix(); light.shadow.normalBias = square * 1.4; light.shadow.needsUpdate = true; };
  const sunAt = (way, late = 0) => { toSun.copy(way).normalize(); all.late.value = late; side.set(0, 1, 0).cross(toSun).normalize(); over.copy(toSun).cross(side); env?.dispose(); env = sky.around(renderer); scene.environment = env.texture; last = null; };
  const flat = builder().quad([[-REACH, 0, REACH], [REACH, 0, REACH], [REACH, 0, -REACH], [-REACH, 0, -REACH]], KEPT_KIND.ground, HUES.stone, {}).done(), ground = new Mesh(flat, stuff); ground.receiveShadow = true; ground.frustumCulled = false; scene.add(ground); held.push(flat);
  const many = createMany(scene, stuff), walls = [], set = (levels, rows, off) => { many.add(levels.map((made) => made.shapes), rows, off); for (const one of rows) if (Math.abs(one.x) < 400 && Math.abs(one.z) < 700) for (const shape of levels.at(-1).shapes) walls.push([shape, one]); };
  for (const [name, make] of Object.entries(KINDS)) set([make(false), make(true)], STANDING.filter(({ kind }) => kind === name), 400); const foot = plinth(BLOCK / 2); set([foot, foot], BLOCKS, 1);
  // (The core, the raised roads along the avenue and across it, and what flies in lines over both.)
  const stand = (made, one) => { for (const shape of made.shapes) { const mesh = new Mesh(shape, stuff); mesh.applyMatrix4(put(one)); mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh); held.push(shape); } }; stand(core(CORE.r, CORE.y), { x: 0, z: CORE.z }); const long = 14 * PITCH, way = road(long, ROADS.wide, ROADS.y), over_ = road(12 * PITCH, ROADS.wide, ROADS.high); for (const side_ of [-1, 1]) stand(way, { x: side_ * ROADS.x, y: ROADS.y, z: 3 * PITCH - long / 2 }); for (const z of ROADS.across) stand(over_, { x: 0, y: ROADS.high, z, turn: Math.PI / 2 });
  const flown = LINES.flatMap(([x, z, y, by, to]) => Array.from({ length: Math.floor((x === null ? 2400 : 2500) / by) }, (_, n) => (x === null ? { x: -1200 + n * by + (to > 0 ? 0 : by / 2), y, z, turn: (to * Math.PI) / 2 } : { x, y, z: 500 - n * by, turn: to > 0 ? 0 : Math.PI }))), box = carrier().shapes[0], ships = new InstancedMesh(box, stuff, flown.length); flown.forEach((one, n) => ships.setMatrixAt(n, put(one))); ships.frustumCulled = false; scene.add(ships); held.push(box, ships);
  const ready = loadObelisks(all, STANDING.filter(({ kind }) => kind === "obelisk")).then((made) => { scene.add(made.mesh); held.push(made); });
  const high = sun[0] * rad, turn = sun[1] * rad; sunAt(new Vector3(Math.cos(high) * Math.sin(turn), Math.sin(high), -Math.cos(high) * Math.cos(turn)));
  const mirror = () => {
    ground.visible = false; const at = new Vector3(), way = new Vector3(); camera.getWorldPosition(at); camera.getWorldDirection(way); below.position.set(at.x, -at.y, at.z); below.up.set(0, 1, 0); below.lookAt(at.x + way.x, -(at.y + way.y), at.z + way.z); below.updateMatrixWorld(); below.projectionMatrix.copy(camera.projectionMatrix); below.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
    all.mirrorAt.value.copy(half).multiply(below.projectionMatrix).multiply(below.matrixWorldInverse); all.mirrorIn.value = null; sky.mesh.position.copy(below.position); const was = renderer.getRenderTarget(); renderer.setRenderTarget(seen); renderer.clear(); renderer.render(scene, below); renderer.setRenderTarget(was); all.mirrorIn.value = seen.texture; ground.visible = true;
  };
  return {
    /** Done when the obelisks have come. */ ready,
    /** Puts the machines on the avenue. `net`, `skin`: their body in the middle of a step, feet at 0, facing −z. */
    walking(net, skin) { const mesh = new InstancedMesh(net, skin, FILES.length); FILES.forEach((one, n) => mesh.setMatrixAt(n, put(one))); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh); held.push(mesh); },
    follow(x, z, now = false, y = 0) { if (now || !near || Math.hypot(x - near.x, z - near.z) > 6) { near = { x, z }; many.follow(x, y, z); } if (!now && last && Math.hypot(x - last.x, z - last.z) < 14) return false; last = { x, z }; cast(x, y, z); return true; },
    solid() { const made = createSolid(); for (const [shape, one] of walls) { const own = shape.clone().applyMatrix4(put(one)); made.add({ position: own.attributes.position.array, stuff: own.attributes.stuff.array, index: own.index.array }); own.dispose(); } return made; },
    set({ full, wide }) { finish.set({ samples: full ? 4 : 0, shade: full }); light.shadow.mapSize.setScalar(full ? 4096 : 2048); light.shadow.map?.dispose(); light.shadow.map = null; reach = wide || (full ? 150 : 90); last = null; },
    size(w, h, ratio = 1) { renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); seen.setSize(Math.round((w * ratio) / 2), Math.round((h * ratio) / 2)); camera.aspect = w / h; camera.updateProjectionMatrix(); },
    sunAt, ground: groundOf, sea: -Infinity, edge: EDGE, lamps: [], lights: [], renderer, scene, camera, light, dim, all, stuff, finish,
    render(open = 1) { renderer.info.reset(); mirror(); sky.mesh.position.copy(camera.position); finish.render(scene, camera, open); return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }; },
    dispose() { many.dispose(); for (const one of held) one.dispose(); seen.dispose(); sky.dispose(); env?.dispose(); grain.value.dispose(); finish.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
  };
};
