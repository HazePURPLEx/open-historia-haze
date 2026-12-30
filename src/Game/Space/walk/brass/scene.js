/*! Open Historia — the round city of the Kessari, drawn to walk through © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Opened by Game/Space/cities/. It gives what ../scene.js createWalk gives, so that the same walker, the same people and the same evening (Game/Space/talk/night.js) can use it.
import { AmbientLight, Color, DirectionalLight, Mesh, PCFShadowMap, PerspectiveCamera, Scene, Vector3, WebGLRenderer } from "three";
import { breath } from "../breath.js";
import { airOf, createSky } from "../air.js";
import { createFinish } from "../finish.js";
import { createSolid } from "../solid.js";
import { createGrain, createStuff } from "../stuff.js";
import { HUES, KESSARI } from "./look.js";
import { cityParts, desert } from "./parts.js";
import { EDGE, groundOf } from "./plan.js";

export const createBrass = async ({ canvas, sun = [38, 205], samples = 4 }) => {
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: true }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.info.autoReset = false;
  const scene = new Scene(), camera = new PerspectiveCamera(65, 1, 0.12, 9000), finish = createFinish(renderer, { samples }), toSun = new Vector3(), grain = { value: createGrain() };
  finish.last.uniforms.white.value = new Vector3(1, 0.99, 0.965); const all = { ...airOf({ air: 0.1, warmth: 1, water: 0, life: 0 }, { sand: HUES.dune }), grain, soil: { value: new Color(HUES.dune) }, sandy: { value: 0 }, indoors: { value: 0.55 }, lamps: { value: 0 }, dusted: { value: 0 }, mirrors: { value: 0 } }; all.toSun.value = toSun; all.dustLow.value.setRGB(1.02, 0.70, 0.43); all.dustHigh.value.setRGB(0.27, 0.36, 0.50); all.airy.value.z = 0.00016; all.sunTint.value.setRGB(1, 0.90, 0.75);
  const stuff = createStuff(all, { extra: KESSARI }), held = [stuff], light = new DirectionalLight(all.sunTint.value.clone(), 6.4), dim = new AmbientLight(new Color(0.66, 0.46, 0.29), 1.0), sky = createSky(all); scene.add(light, light.target, dim, sky.mesh); scene.environmentIntensity = 0.85;
  light.castShadow = true; light.shadow.mapSize.set(4096, 4096); light.shadow.bias = -0.0002; const side = new Vector3(), over = new Vector3(), middle = new Vector3(); let reach = 130, last = null, env = null;
  const sunAt = (way, late = 0) => { toSun.copy(way).normalize(); all.late.value = late; side.set(0, 1, 0).cross(toSun).normalize(); over.copy(toSun).cross(side); env?.dispose(); env = sky.around(renderer); scene.environment = env.texture; last = null; };
  const high = (sun[0] * Math.PI) / 180, turn = (sun[1] * Math.PI) / 180; sunAt(new Vector3(Math.cos(high) * Math.sin(turn), Math.sin(high), -Math.cos(high) * Math.cos(turn)));
  await breath(); const { shapes, lamps } = cityParts(); await breath(); const far = desert(); for (const shape of [...shapes, far]) { const mesh = new Mesh(shape, stuff); mesh.castShadow = shape !== far; mesh.receiveShadow = true; scene.add(mesh); held.push(shape); }
  return {
    follow(x, z, now = false) {
      if (!now && last && Math.hypot(x - last.x, z - last.z) < 14) return false; last = { x, z }; const square = (2 * reach) / light.shadow.mapSize.x, on = (w) => Math.round((x * w.x + z * w.z) / square) * square, s = light.shadow.camera;
      middle.copy(side).multiplyScalar(on(side)).addScaledVector(over, on(over)).addScaledVector(toSun, x * toSun.x + z * toSun.z); light.target.position.copy(middle); light.position.copy(middle).addScaledVector(toSun, 700); light.target.updateMatrixWorld(); Object.assign(s, { left: -reach, right: reach, top: reach, bottom: -reach, near: 100, far: 1300 }); s.updateProjectionMatrix(); light.shadow.normalBias = reach * 0.0005; renderer.shadowMap.needsUpdate = true; return true;
    },
    solid() { const made = createSolid(); for (const shape of shapes) made.add({ position: shape.attributes.position.array, stuff: shape.attributes.stuff.array, index: shape.index.array }); return made; },
    set({ full }) { finish.set({ samples: full ? 4 : 0, shade: full }); light.shadow.mapSize.setScalar(full ? 4096 : 2048); light.shadow.map?.dispose(); light.shadow.map = null; reach = full ? 130 : 90; last = null; },
    size(w, h, ratio = 1) { renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); },
    sunAt, ground: groundOf, sea: -Infinity, edge: EDGE, lamps, lights: [], renderer, scene, camera, light, dim, all, stuff, finish,
    render(open = 1) { renderer.info.reset(); sky.mesh.position.copy(camera.position); finish.render(scene, camera, open); return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }; },
    dispose() { for (const one of held) one.dispose(); sky.dispose(); env?.dispose(); grain.value.dispose(); finish.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
  };
};
