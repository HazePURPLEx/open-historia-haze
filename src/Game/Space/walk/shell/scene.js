/*! Open Historia — the city of the Ouranth, drawn to walk through © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Nothing in the game opens this yet. It gives what ../scene.js createWalk gives. Neither the star nor the white sun moves, so there is no evening here: `sunAt` leaves the light where it is.
import { AmbientLight, Color, DirectionalLight, HemisphereLight, Matrix4, Mesh, PCFShadowMap, PerspectiveCamera, Scene, Vector3, WebGLRenderer } from "three";
import { airOf } from "../air.js";
import { createFinish } from "../finish.js";
import { createMany } from "../hold/many.js";
import { createSolid } from "../solid.js";
import { createGrain, createStuff } from "../stuff.js";
import { flight, KINDS, post } from "./built.js";
import { AIR, createHeaven, heart } from "./heaven.js";
import { bridge, crown, halo, valley } from "./landmarks.js";
import { createLights } from "./lights.js";
import { HUES, layMore, ouranth } from "./look.js";
import { marksReady } from "./marks.js";
import { BRIDGES, CROWN, EDGE, EDGES, FLIGHTS, groundOf, HALO, POSTS, STANDING } from "./plan.js";

const put = ({ x, y = 0, z, turn = 0, s = 1 }) => new Matrix4().makeRotationY(-turn).scale(new Vector3(s, s, s)).setPosition(x, y, z), rad = Math.PI / 180, WARM = [1.5, 1.0, 0.55], PALE = [1.0, 0.82, 1.7];
/** How near a building must be to be drawn finely. */
const NEAR = { bud: 420, home: 360, tall: 320, row: 340, front: 380, front2: 380, hall: 400, slim: 420, spire: 700, needle: 700, wing: 700 };
export const createShell = ({ canvas, samples = 4 }) => {
  marksReady(); const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: true }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.info.autoReset = false;
  // (The white sun: behind and to the left of whoever comes up the valley, low enough to throw long shadows across it.)
  const scene = new Scene(), camera = new PerspectiveCamera(65, 1, 0.12, 14000), finish = createFinish(renderer, { samples }), grain = { value: createGrain() }, toStar = heart(), toSun = new Vector3(-Math.cos(27 * rad) * Math.sin(48 * rad), Math.sin(27 * rad), Math.cos(27 * rad) * Math.cos(48 * rad));
  const all = { ...airOf({ air: 0.1, warmth: 0.2, water: 0, life: 0 }, { sand: "#3a2a26" }), grain, soil: { value: new Color(HUES.slate) }, sandy: { value: 0 }, indoors: { value: 0.3 }, lamps: { value: 1 }, dusted: { value: 0 }, mirrors: { value: 0 }, heart: { value: toStar }, asleep: { value: 1 } };
  finish.last.uniforms.white.value = new Vector3(1, 1, 1); all.toSun.value = toSun; all.airy.value.z = 0.00034; all.sunTint.value.setRGB(1, 0.95, 0.93);
  const kinds = ouranth(CROWN.z); kinds.head = `uniform vec3 heart;${AIR}${kinds.head}`; kinds.seen = "seenHere"; const stuff = layMore(createStuff(all, { extra: kinds, both: true })), held = [stuff], light = new DirectionalLight(new Color(1, 0.94, 0.88), 4.3), star = new DirectionalLight(new Color(1, 0.42, 0.14), 1.1), dim = new AmbientLight(new Color(0.52, 0.46, 0.72), 0.28), above = new HemisphereLight(new Color(0.40, 0.42, 0.72), new Color(0.40, 0.26, 0.26), 0.55), sky = createHeaven(all, toSun); star.position.copy(toStar).setY(0.34); scene.add(light, light.target, star, dim, above, sky.mesh); scene.environmentIntensity = 0.65;
  light.castShadow = true; light.shadow.mapSize.set(4096, 4096); light.shadow.bias = -0.0003; light.shadow.radius = 2; light.shadow.autoUpdate = false; const side = new Vector3(0, 1, 0).cross(toSun).normalize(), over = new Vector3().copy(toSun).cross(side), middle = new Vector3(); let reach = 130, last = null, near = null, env = null;
  const cast = (x, y, z) => { const square = (2 * reach) / light.shadow.mapSize.x, on = (w) => Math.round((x * w.x + y * w.y + z * w.z) / square) * square, s = light.shadow.camera; middle.copy(side).multiplyScalar(on(side)).addScaledVector(over, on(over)).addScaledVector(toSun, x * toSun.x + y * toSun.y + z * toSun.z); light.target.position.copy(middle); light.position.copy(middle).addScaledVector(toSun, 1800); light.target.updateMatrixWorld(); Object.assign(s, { left: -reach, right: reach, top: reach, bottom: -reach, near: 10, far: 3600 }); s.updateProjectionMatrix(); light.shadow.normalBias = square * 1.4; light.shadow.needsUpdate = true; };
  env = sky.around(renderer); scene.environment = env.texture;
  const walls = [], stand = (shape, one = null) => { const mesh = new Mesh(shape, stuff); if (one) mesh.applyMatrix4(put(one)); mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh); held.push(shape); walls.push(one ? shape.clone().applyMatrix4(put(one)) : shape); }; stand(valley()); stand(crown().shapes[0], { x: 0, z: CROWN.z }); stand(halo().shapes[0], HALO); for (const { z, y, half } of BRIDGES) stand(bridge(half, y).shapes[0], { x: 0, y, z });
  const many = createMany(scene, stuff), set = (levels, rows, off) => { many.add(levels.map((made) => made.shapes), rows, off); for (const one of rows) for (const shape of levels.at(-1).shapes) walls.push(shape.clone().applyMatrix4(put(one))); };
  for (const [name, make] of Object.entries(KINDS)) set([make(false), make(true)], STANDING.filter(({ kind }) => kind === name), NEAR[name]); set([post(false), post(true)], POSTS, 160); const steps = flight(); set([steps, steps], FLIGHTS, 1);
  const high = { value: 900 }, shine = createLights(all, [...POSTS.map(({ x, z, turn }) => [x + Math.sin(turn) * 2.55, 6.3, z - Math.cos(turn) * 2.55, 10, WARM]), ...EDGES.map(([x, y, z], n) => [x, y, z, 8, n % 5 ? WARM : PALE]), [0, 592, CROWN.z, 90, PALE]], high); scene.add(shine.mesh);
  return {
    follow(x, z, now = false, y = 0) { if (now || !near || Math.hypot(x - near.x, z - near.z) > 6) { near = { x, z }; many.follow(x, y, z); } if (!now && last && Math.hypot(x - last.x, z - last.z) < 14) return false; last = { x, z }; cast(x, y, z); return true; },
    solid() { const made = createSolid(); for (const shape of walls) made.add({ position: shape.attributes.position.array, stuff: shape.attributes.stuff.array, index: shape.index.array }); return made; },
    set({ full, wide }) { finish.set({ samples: full ? 4 : 0, shade: full }); light.shadow.mapSize.setScalar(full ? 4096 : 2048); light.shadow.map?.dispose(); light.shadow.map = null; reach = wide || (full ? 130 : 80); last = null; },
    size(w, h, ratio = 1) { renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); high.value = h * ratio; camera.aspect = w / h; camera.updateProjectionMatrix(); },
    sunAt() {}, ground: groundOf, sea: -Infinity, edge: EDGE, lamps: [], lights: [], renderer, scene, camera, light, dim, all, stuff, finish,
    render(open = 1) { renderer.info.reset(); sky.mesh.position.copy(camera.position); finish.render(scene, camera, open); return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }; },
    dispose() { many.dispose(); shine.dispose(); for (const one of held) one.dispose(); sky.dispose(); env?.dispose(); grain.value.dispose(); finish.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
  };
};
