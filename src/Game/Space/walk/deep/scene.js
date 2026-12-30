/*! Open Historia — the city of the Naiun under the sea, drawn to walk through © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Opened by Game/Space/cities/. It gives what ../scene.js createWalk gives. Down here it is always dark: the hour only changes how much blue comes down from above (`hourAt`), and the
// lamps burn day and night, so Game/Space/talk/night.js is made with `own: false` and told dark(1).
import { AmbientLight, Color, DirectionalLight, Matrix4, Mesh, PCFShadowMap, PerspectiveCamera, PointLight, Scene, SphereGeometry, Vector3, WebGLRenderer } from "three";
import { breath } from "../breath.js";
import { lookOf } from "../../talk/night.js";
import { airOf } from "../air.js";
import { createAround } from "../around.js";
import { createFinish } from "../finish.js";
import { createSolid } from "../solid.js";
import { createGrain, createStuff } from "../stuff.js";
import { createBed } from "./bed.js";
import { DEEP, HUES, NAIUN } from "./look.js";
import { cityParts, groundHome, lampStalk, smallTrees, STALKS } from "./parts.js";
import { BEYOND, EDGE, groundOf, HEART, HOMES, silt, TREES } from "./plan.js";
import { createCrowd } from "./crowd.js";
import { createReef, createWater } from "./reef.js";

const UP = new Vector3(0.22, 1, 0.16).normalize(), put = ({ x, z, turn, s = 1 }, y = 0) => new Matrix4().makeRotationY(-turn).scale(new Vector3(s, s, s)).setPosition(x, y, z), moved = (light, one, y = 0) => { const k = one.s || 1, c = Math.cos(-one.turn) * k, s = Math.sin(-one.turn) * k; return { ...light, x: one.x + light.x * c + light.z * s, y: light.y * k + y, z: one.z - light.x * s + light.z * c }; };
export const createDeep = async ({ canvas, samples = 4 }) => {
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: true }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.info.autoReset = false;
  const scene = new Scene(), camera = new PerspectiveCamera(65, 1, 0.12, 2400), finish = createFinish(renderer, { samples }), grain = { value: createGrain() }; finish.last.uniforms.white.value = new Vector3(0.97, 1, 1.04);
  const all = { ...airOf({ air: 0, warmth: 0, water: 1, life: 1 }, { sand: HUES.silt }), grain, soil: { value: new Color(HUES.silt) }, sandy: { value: 0 }, indoors: { value: 0.3 }, lamps: { value: 0.22 }, dusted: { value: 0 }, mirrors: { value: 0 }, day: { value: 1 } }; all.toSun.value = UP.clone(); all.airy.value.y = 0.1;
  const stuff = createStuff(all, { extra: NAIUN }), soft = createStuff(all, { extra: { ...NAIUN, key: "deep-soft" } }), lay = soft.onBeforeCompile;
  // (Weed bends in the current, the more the higher it is; a ray beats its wings.)
  soft.onBeforeCompile = (s) => { lay(s); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float seconds;").replace("#include <begin_vertex>", `#include <begin_vertex>\nif(abs(stuff.x-${DEEP.weed}.)<.5){float h=max(0.,position.y),w=h*h*.0085;vec3 at_=instanceMatrix[3].xyz;transformed.x+=w*(1.+sin(seconds*.55+at_.x*.12+h*.32));transformed.z+=w*.6*sin(seconds*.43+at_.z*.15+h*.27);}if(abs(stuff.x-${DEEP.wing}.)<.5&&abs(position.x)>.1){float o=abs(position.x);transformed.y+=o*o*.17*sin(seconds*1.5+instanceMatrix[3].x*.4-position.z*.7);}`); };
  const water = createWater(all), shell = new SphereGeometry(1, 48, 32); water.mesh.geometry = shell; water.mesh.frustumCulled = false; water.mesh.renderOrder = -10; const held = [stuff, soft, water.far, shell, grain.value];
  const light = new DirectionalLight(new Color(0.34, 0.68, 1), 1), dim = new AmbientLight(new Color(0.44, 0.40, 0.72), 0.5), heart = new PointLight(new Color("#b4dcf0"), 9000, 150, 2), inner = new PointLight(new Color("#a5dcf5"), 300, 34, 2); heart.position.set(HEART[0], HEART[1] + 32, HEART[2]); inner.position.set(0, 8.6, 1.5); scene.add(light, light.target, dim, heart, inner, water.mesh);
  light.castShadow = true; light.shadow.mapSize.set(2048, 2048); light.shadow.bias = -0.0004; const side = new Vector3(0, 1, 0).cross(UP).normalize(), over = UP.clone().cross(side), middle = new Vector3(), reach = 95; let last = null, env = null, asked = -1;
  const shed = createAround(), hourAt = (hour) => { const much = 0.12 + 0.88 * Math.min(1, lookOf(hour).sky * 1.15); if (Math.abs(much - asked) < 0.01) return; asked = much; all.day.value = much; light.intensity = 0.95 * much; dim.intensity = 0.34 + 0.55 * much; scene.environmentIntensity = 1.6; env?.dispose(); env = shed.of(renderer, water.mesh, 0.02); scene.environment = env.texture; }; hourAt(11);
  await breath(); const { shapes, lamps, lights } = cityParts(), walls = [...shapes]; for (const shape of shapes) { const mesh = new Mesh(shape, stuff); mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh); held.push(shape); }
  await breath(); const bed = createBed(), floor = new Mesh(bed, stuff); floor.receiveShadow = true; scene.add(floor); held.push(bed);
  const crowd = createCrowd(scene), set = (fine, rough, rows, reach, near) => { crowd.add([fine, ...rough].map((made) => made.shapes), rows.map((one) => ({ x: one.x, y: near ? 0 : silt(one.x, one.z) + 0.4, z: one.z, a: -one.turn, s: one.s })), stuff, reach); for (const one of rows) { lights.push(...fine.lights.map((shine) => moved(shine, one, near ? 0 : silt(one.x, one.z)))); if (near) for (const shape of fine.shapes) walls.push(shape.clone().applyMatrix4(put(one))); } };
  for (const k of [0, 1, 2]) { const made = []; for (const [cell, low] of [[0.42], [0.56, true], [0.8, true]]) { await breath(); made.push(...smallTrees(cell, low, k)); } const [fine, ...rest] = made; set(fine, rest, TREES.filter(({ kind }) => kind === k), [38, 105, 1e9], true); set(fine, rest, BEYOND.filter(({ kind }) => kind === k), [38, 105, 1e9], false); } await breath(); set(groundHome(0.24), [groundHome(0.4, true)], HOMES, [34, 170], true); set(lampStalk(false), [lampStalk(true)], STALKS, [20, 170], true);
  await breath(); const reef = createReef(scene, all, stuff, soft, lights, crowd); let near = null;
  return {
    follow(x, z, now = false) {
      if (now || !near || Math.hypot(x - near.x, z - near.z) > 3) { near = { x, z }; crowd.follow(x, z); }
      if (!now && last && Math.hypot(x - last.x, z - last.z) < 14) return false; last = { x, z }; const square = (2 * reach) / light.shadow.mapSize.x, on = (w) => Math.round((x * w.x + z * w.z) / square) * square, s = light.shadow.camera;
      middle.copy(side).multiplyScalar(on(side)).addScaledVector(over, on(over)).addScaledVector(UP, x * UP.x + z * UP.z); light.target.position.copy(middle); light.position.copy(middle).addScaledVector(UP, 300); light.target.updateMatrixWorld(); Object.assign(s, { left: -reach, right: reach, top: reach, bottom: -reach, near: 100, far: 460 }); s.updateProjectionMatrix(); light.shadow.normalBias = 0.12; renderer.shadowMap.needsUpdate = true; return true;
    },
    solid() { const made = createSolid(); for (const shape of walls) made.add({ position: shape.attributes.position.array, stuff: shape.attributes.stuff.array, index: shape.index.array }); return made; },
    set({ full }) { finish.set({ samples: full ? 4 : 0, shade: full }); last = null; },
    size(w, h, ratio = 1) { renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); reef.tall = h * ratio; },
    hourAt, ground: groundOf, sea: -Infinity, edge: EDGE, lamps, lights: [], renderer, scene, camera, light, dim, all, stuff, finish,
    render(open = 1) { renderer.info.reset(); reef.swim(all.seconds.value); water.mesh.position.copy(camera.position); finish.render(scene, camera, open); return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }; },
    dispose() { reef.dispose(); crowd.dispose(); for (const one of held) one.dispose(); env?.dispose(); shed.dispose(); finish.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
  };
};
