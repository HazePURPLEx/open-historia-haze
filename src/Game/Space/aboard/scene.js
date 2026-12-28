/*! Open Historia — the inside of a ship, drawn to walk through © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Put together from hull.js (what stands there), look.js (what it is made of) and outside.js (what the windows show). It knows no keys and no crew.
import { Color, Mesh, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PointLight, Scene, SpotLight, Vector2, Vector3, WebGLRenderer } from "three";
import { createFinish } from "../walk/finish.js";
import { createSolid } from "../walk/solid.js";
import { buildAboard } from "./hull.js";
import { createLook, haloStuff, paneStuff } from "./look.js";
import { createOutside } from "./outside.js";
import { WIDE } from "./plan.js";

// Lamps that throw shadows: one a room, the others only light.
const CAST = [{ x: 0.1, z: -2, tint: "#ffd2a0", power: 26 }, { x: 0, z: -6.2, tint: "#b9d2f0", power: 17 }, { x: -0.1, z: 3.4, tint: "#e4efff", power: 20 }, { x: 0.3, z: 6.5, tint: "#ffb163", power: 12 }], ALARM = new Color("#ff2a14");
export const createAboard = ({ canvas, place, samples = 4 }) => {
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: true }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.info.autoReset = false;
  const scene = new Scene(), camera = new PerspectiveCamera(65, 1, 0.05, 60), look = createLook(renderer), finish = createFinish(renderer, { samples }), made = buildAboard(), solid = createSolid(), outside = createOutside(renderer, place), size = { value: new Vector2(1, 1) }, glass = paneStuff(outside.picture, size), held = [], lights = [];
  scene.environment = look.env; scene.environmentIntensity = 0.34; scene.background = new Color(0);
  for (const shape of made.shapes) { const mesh = new Mesh(shape, look.stuff); mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh); held.push(shape); solid.add({ position: shape.attributes.position.array, stuff: shape.attributes.stuff.array, index: shape.index.array }); } for (const one of made.posts) solid.post(one.x, one.z, one.r); for (const s of [1, -1]) solid.line(s * WIDE, -9.2, s * WIDE, 9.8);
  const cores = made.glows.map((shape) => { const mesh = new Mesh(shape, look.stuff); scene.add(mesh); held.push(shape); return mesh; }), halo = new Mesh(new PlaneGeometry(4.4, 3.4), haloStuff()); halo.position.set(0, 1.12, 8.45); halo.renderOrder = 5; scene.add(halo); held.push(halo.geometry, halo.material);
  for (const shape of made.panes) { scene.add(new Mesh(shape, glass)); held.push(shape); }
  for (const { x, y, z, tint, power, reach } of made.lights) { const one = new PointLight(tint, power, reach, 1.7); one.position.set(x, y, z); one.userData = { power, tint: new Color(tint) }; scene.add(one); lights.push(one); }
  for (const { x, z, tint, power } of CAST) { const one = new SpotLight(tint, power, 7.5, 1.22, 0.9, 1.7); one.position.set(x, 2.34, z); one.target.position.set(x, 0, z + 0.01); one.castShadow = true; one.shadow.mapSize.set(1024, 1024); one.shadow.bias = -0.0008; one.shadow.normalBias = 0.02; one.shadow.radius = 4; Object.assign(one.shadow.camera, { near: 0.12, far: 7 }); one.userData = { power, tint: new Color(tint) }; scene.add(one, one.target); lights.push(one); }
  finish.last.uniforms.white.value = new Vector3(1, 1, 1); let seconds = 0, alarm = 0, dim = 0;
  return {
    renderer, scene, camera, solid, look, outside, cores, finish,
    size(w, h, ratio) { renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.getDrawingBufferSize(size.value); },
    /** `alarm`: 0 to 1, red light; `dim`: how much of the ordinary light is out. */
    set(next) { alarm = next.alarm ?? alarm; dim = next.dim ?? dim; },
    render(dt = 0) {
      seconds += dt; look.all.seconds.value = seconds; const beat = 0.55 + 0.45 * Math.sin(seconds * 5.2), keep = 1 - dim; for (const one of lights) { const { power, tint } = one.userData; one.intensity = power * keep * (1 - 0.72 * alarm) + power * alarm * beat * 0.75; one.color.copy(tint).lerp(ALARM, alarm * 0.92); } scene.environmentIntensity = 0.34 * keep * (1 - 0.6 * alarm);
      renderer.info.reset(); camera.updateMatrixWorld(true); outside.render(camera, seconds, size.value.x, size.value.y); finish.render(scene, camera);
    },
    dispose() { for (const one of held) one.dispose(); glass.dispose(); look.dispose(); finish.dispose(); outside.dispose(); for (const one of lights) one.dispose?.(); renderer.dispose(); },
  };
};
