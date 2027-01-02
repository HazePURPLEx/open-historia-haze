/*! Open Historia — the inside of a ship, drawn to walk through © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Put together from hull.js (what stands there), look.js (what it is made of) and outside.js (what the windows show). It knows no keys and no crew.
import { Color, Mesh, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PointLight, Scene, SpotLight, Vector2, Vector3, WebGLRenderer } from "three";
import { between as inSteps, breathe } from "../ground/laidOut.js";
import { createFinish } from "../walk/finish.js";
import { createSolid } from "../walk/solid.js";
import { buildAboard } from "./hull.js";
import { createLook, haloStuff, paneStuff } from "./look.js";
import { createOutside, createStood } from "./outside.js";
import { INSIDES, WIDE } from "./plan.js";
import { makeBenchScreen } from "./bench.js";
import { createScreens } from "./screens.js";
import { createThing } from "./things.js";
import { createVesper } from "./vesper.js";
import { sceneReady } from "../zoom/madeReady.js";

// Lamps that throw shadows: one a room, the others only light. (`z`: from the front of the room.)
const CAST = { mess: { x: 0.1, z: 2.4, tint: "#ffd2a0", power: 26 }, bridge: { x: 0, z: 3, tint: "#b9d2f0", power: 17 }, quarters: { x: -0.1, z: 2.4, tint: "#e4efff", power: 20 }, engines: { x: 0.3, z: 0.9, tint: "#ffb163", power: 12 } }, ALARM = new Color("#ff2a14");
/** `place`: fly/places.js placeToFly's; `stood`: ground.js's pictures instead, where the ship stands on the ground; `inside`: one of plan.js INSIDES; `between`: on the way from one world to another, with only stars in the windows. A step at a time (ground/laidOut.js `between`). */
export const makeAboard = function* ({ canvas, place, stood = null, inside = INSIDES.bastion, between = false, samples = 4 }) {
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: true }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.info.autoReset = false;
  const scene = new Scene(), camera = new PerspectiveCamera(65, 1, 0.05, 60), look = createLook(renderer), finish = createFinish(renderer, { samples }); yield; const made = buildAboard(inside), solid = createSolid(true); yield; const outside = stood ? createStood(renderer, stood) : createOutside(renderer, place, { between }), size = { value: new Vector2(1, 1) }, glass = paneStuff(outside.picture, size), held = [], lights = []; yield;
  scene.environment = look.env; scene.environmentIntensity = 0.34; scene.background = new Color(0);
  for (const shape of made.shapes) { const mesh = new Mesh(shape, look.stuff); mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh); held.push(shape); solid.add({ position: shape.attributes.position.array, stuff: shape.attributes.stuff.array, index: shape.index.array }); } for (const one of made.posts) solid.post(one.x, one.z, one.r); for (const [a, b, c, d] of made.edges) solid.line(a, b, c, d); for (const s of [1, -1]) solid.line(s * WIDE, inside.rooms[0].from, s * WIDE, inside.stern); yield* solid.work();
  const things = [], halo = new Mesh(new PlaneGeometry(4.4, 3.4), haloStuff()); halo.position.set(0, 1.12, inside.core); halo.renderOrder = 5; scene.add(halo); held.push(halo.geometry, halo.material);
  for (const shape of made.panes) { scene.add(new Mesh(shape, glass)); held.push(shape); }
  for (const { x, y, z, tint, power, reach } of made.lights) { const one = new PointLight(tint, power, reach, 1.7); one.position.set(x, y, z); one.userData = { power, tint: new Color(tint) }; scene.add(one); lights.push(one); }
  for (const { key, from } of inside.rooms) { const { x, z: aft, tint, power } = CAST[key], z = from + aft, one = new SpotLight(inside.white ? CAST.quarters.tint : tint, power, 7.5, 1.22, 0.9, 1.7); one.position.set(x, 2.34, z); one.target.position.set(x, 0, z + 0.01); one.castShadow = true; one.shadow.mapSize.set(1024, 1024); one.shadow.bias = -0.0008; one.shadow.normalBias = 0.02; one.shadow.radius = 4; Object.assign(one.shadow.camera, { near: 0.12, far: 7 }); one.userData = { power, tint: one.color.clone() }; scene.add(one, one.target); lights.push(one); }
  finish.last.uniforms.white.value = new Vector3(1, 1, 1); let seconds = 0, alarm = 0, dim = 0, runs = 0, gone = false;
  return {
    renderer, scene, camera, solid, look, outside, finish,
    /** The head of the ship's computer, and the console's screens, once they are there. */
    vesper: null, screens: null,
    size(w, h, ratio) { renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.getDrawingBufferSize(size.value); },
    /** What stands about as a model of its own is fetched: after that it is drawn like all the rest. */
    async furnish(calm = false) {
      const all = await Promise.all((inside.things || []).map(async (one) => [one, await (one.what === "vesper" ? createVesper(one, { calm }) : createThing(one, { calm }))]));
      for (const [one, thing] of all) { await breathe(); if (gone) { thing.dispose(); continue; } scene.add(thing.group); things.push(thing); if (one.what === "vesper") this.vesper = thing; if (one.what === "console") { this.screens = createScreens(); thing.group.add(this.screens.group); } if (one.what === "arms") { const screen = await inSteps(makeBenchScreen()); if (gone) { screen.dispose(); continue; } held.push(screen); thing.group.add(screen.mesh); } }
    },
    /** Once nothing of it, nor of what its windows show, has to be made ready any more as it is drawn. */
    async readied() { for (const it of [outside, { scene, camera }]) if (!gone) await sceneReady(renderer, it.scene, it.camera, { gone: () => gone }); if (!gone) await finish.ready(); },
    /** `alarm`: 0 to 1, red light; `dim`: how much of the ordinary light is out; `runs`: 0 to 1, how hard the hyperdrive works. */
    set(next) { alarm = next.alarm ?? alarm; dim = next.dim ?? dim; runs = next.runs ?? runs; halo.material.uniforms.much.value = 1 + 1.5 * runs; },
    render(dt = 0) {
      seconds += dt; look.all.seconds.value = seconds; for (const one of things) one.step(dt, runs); const beat = 0.55 + 0.45 * Math.sin(seconds * 5.2), keep = 1 - dim; for (const one of lights) { const { power, tint } = one.userData; one.intensity = power * keep * (1 - 0.72 * alarm) + power * alarm * beat * 0.75; one.color.copy(tint).lerp(ALARM, alarm * 0.92); } scene.environmentIntensity = 0.34 * keep * (1 - 0.6 * alarm);
      renderer.info.reset(); camera.updateMatrixWorld(true); outside.render(camera, seconds, size.value.x, size.value.y); finish.render(scene, camera);
    },
    dispose() { gone = true; this.screens?.dispose(); for (const one of things) one.dispose(); for (const one of held) one.dispose(); glass.dispose(); look.dispose(); finish.dispose(); outside.dispose(); for (const one of lights) one.dispose?.(); renderer.dispose(); renderer.forceContextLoss(); },
  };
};
