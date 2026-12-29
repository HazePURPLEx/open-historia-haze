/*! Open Historia — the city of the Ouranth, drawn to walk through © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Nothing in the game opens this yet. It gives what ../scene.js createWalk gives. The star does not move, so there is no evening here: `sunAt` leaves the light where it is.
import { AmbientLight, Color, DirectionalLight, InstancedMesh, Matrix4, Mesh, PCFShadowMap, PerspectiveCamera, Scene, Vector3, WebGLRenderer } from "three";
import { airOf } from "../air.js";
import { createFinish } from "../finish.js";
import { createMany } from "../hold/many.js";
import { createSolid } from "../solid.js";
import { createGrain, createStuff, OVER } from "../stuff.js";
import { createHeaven } from "./heaven.js";
import { HUES, layMore, OURANTH } from "./look.js";
import { marksReady } from "./marks.js";
import { createMotes } from "./motes.js";
import { houses } from "./houses.js";
import { BED, bed, cityParts, pane, RIB_KINDS, ribs } from "./parts.js";
import { BEDS, EDGE, EMPTY, groundOf, HEART, HOUSES, RIBS, WATCH } from "./plan.js";

const put = ({ x, y = 0, z, turn = 0, s = 1 }) => new Matrix4().makeRotationY(-turn).scale(new Vector3(s, s, s)).setPosition(x, y, z), rad = Math.PI / 180;
export const createShell = ({ canvas, samples = 4 }) => {
  marksReady(); const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: true }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.info.autoReset = false;
  // (The star is as wide as a hand held close: its light is taken to come from a little beside its middle, past the watch and down the way.)
  const scene = new Scene(), camera = new PerspectiveCamera(65, 1, 0.12, 12000), finish = createFinish(renderer, { samples }), grain = { value: createGrain() }, heart = new Vector3(0, Math.sin(HEART.high * rad), -Math.cos(HEART.high * rad)), toSun = new Vector3(Math.cos(13 * rad) * Math.sin(8 * rad), Math.sin(13 * rad), -Math.cos(13 * rad) * Math.cos(8 * rad));
  const all = { ...airOf({ air: 0.1, warmth: 0.2, water: 0, life: 0 }, { sand: "#3a2a26" }), grain, soil: { value: new Color(HUES.slate) }, sandy: { value: 0 }, indoors: { value: 0.3 }, lamps: { value: 1 }, dusted: { value: 0 }, mirrors: { value: 0 }, heart: { value: heart }, asleep: { value: 1 } };
  finish.last.uniforms.white.value = new Vector3(1, 1, 1); all.toSun.value = toSun; all.dustLow.value.setRGB(0.26, 0.115, 0.075); all.dustHigh.value.setRGB(0.045, 0.034, 0.045); all.halo.value.setRGB(0.85, 0.36, 0.13); all.airy.value.z = 0.00030; all.sunTint.value.setRGB(1, 0.60, 0.36);
  const stuff = layMore(createStuff(all, { extra: OURANTH })), clear = layMore(createStuff(all, { extra: OURANTH })), held = [stuff, clear], light = new DirectionalLight(all.sunTint.value.clone(), 9), dim = new AmbientLight(new Color(0.46, 0.47, 0.64), 1.05), sky = createHeaven(all), far_ = new DirectionalLight(new Color(0.66, 0.68, 0.95), 1.5); far_.position.set(0.55, 0.75, 0.62); scene.add(light, light.target, dim, far_, sky.mesh); scene.environmentIntensity = 0.55;
  Object.assign(clear, { transparent: true, opacity: 0.13, depthWrite: false });
  light.castShadow = true; light.shadow.mapSize.set(4096, 4096); light.shadow.bias = -0.0003; light.shadow.radius = 2.6; light.shadow.autoUpdate = false; const side = new Vector3(0, 1, 0).cross(toSun).normalize(), over = new Vector3().copy(toSun).cross(side), middle = new Vector3(); let reach = 130, last = null, near = null, env = null;
  const cast = (x, y, z) => { const square = (2 * reach) / light.shadow.mapSize.x, on = (w) => Math.round((x * w.x + y * w.y + z * w.z) / square) * square, s = light.shadow.camera; middle.copy(side).multiplyScalar(on(side)).addScaledVector(over, on(over)).addScaledVector(toSun, x * toSun.x + y * toSun.y + z * toSun.z); light.target.position.copy(middle); light.position.copy(middle).addScaledVector(toSun, 900); light.target.updateMatrixWorld(); Object.assign(s, { left: -reach, right: reach, top: reach, bottom: -reach, near: 10, far: 1800 }); s.updateProjectionMatrix(); light.shadow.normalBias = square * 1.4; light.shadow.needsUpdate = true; };
  const lit = () => { env?.dispose(); env = sky.around(renderer); scene.environment = env.texture; }; lit();
  const { shapes, far, ground } = cityParts(), walls = [...shapes]; for (const shape of [...shapes, ...far, ...ground]) { const mesh = new Mesh(shape, stuff); mesh.castShadow = !ground.includes(shape); mesh.receiveShadow = true; scene.add(mesh); held.push(shape); }
  const many = createMany(scene, stuff), set = (levels, rows, off) => { many.add(levels.map((made) => made.shapes), rows, off); for (const one of rows) for (const shape of levels.at(-1).shapes) walls.push(shape.clone().applyMatrix4(put(one))); };
  const [fine, rough] = [houses(false), houses(true)], beds = BEDS.filter((_, n) => n !== EMPTY); fine.forEach((made, k) => set([made, rough[k]], HOUSES.filter(({ kind }) => kind === k), 190)); set([bed(false), bed(true)], beds, 60); set([bed(false, true), bed(true, true)], [BEDS[EMPTY]], 60); for (let k = 0; k < RIB_KINDS; k += 1) set([ribs(false, k), ribs(true, k)], RIBS.map((z) => ({ x: 0, z, turn: 0 })).filter((_, n) => (n * 5 + 1) % 7 % RIB_KINDS === k), 120);
  const glass = pane(), panes = new InstancedMesh(glass, clear, beds.length); beds.forEach((one, n) => panes.setMatrixAt(n, put(one))); panes.frustumCulled = false; panes.renderOrder = 5; scene.add(panes); held.push(glass, panes); const motes = createMotes(all); scene.add(motes.mesh);
  const lamps = [{ x: 0, y: WATCH.high, z: WATCH.z, r: 60, hex: HUES.lamp }];
  return {
    /** Puts the sleepers into their beds. `net`, `skin`: their body as it hangs asleep, feet at 0, facing −z. */
    asleep(net, skin) { const mesh = new InstancedMesh(net, skin, beds.length); beds.forEach((one, n) => mesh.setMatrixAt(n, put({ ...one, y: BED.foot + 1.0 }))); mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = true; scene.add(mesh); held.push(mesh); },
    follow(x, z, now = false, y = 0) { motes.follow(x, y, z); if (now || !near || Math.hypot(x - near.x, z - near.z) > 6) { near = { x, z }; many.follow(x, y, z); } if (!now && last && Math.hypot(x - last.x, z - last.z) < 14) return false; last = { x, z }; cast(x, y, z); return true; },
    solid() { const made = createSolid(); for (const shape of walls) made.add({ position: shape.attributes.position.array, stuff: shape.attributes.stuff.array, index: shape.index.array }); return made; },
    set({ full, wide }) { finish.set({ samples: full ? 4 : 0, shade: full }); light.shadow.mapSize.setScalar(full ? 4096 : 2048); light.shadow.map?.dispose(); light.shadow.map = null; reach = wide || (full ? 130 : 80); last = null; },
    size(w, h, ratio = 1) { renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); },
    sunAt() {}, ground: groundOf, sea: -Infinity, edge: EDGE, lamps, lights: [], renderer, scene, camera, light, dim, all, stuff, finish,
    render(open = 1) { renderer.info.reset(); sky.mesh.position.copy(camera.position); finish.render(scene, camera, open); return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }; },
    dispose() { many.dispose(); motes.dispose(); for (const one of held) one.dispose(); sky.dispose(); env?.dispose(); grain.value.dispose(); finish.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
  };
};
