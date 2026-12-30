/*! Open Historia — the night street, drawn with WebGL or with WebGPU © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. `window.trial` is what the app round it (app/panel.js) asks: which ways there are, how to change, what a picture costs.
import { Color, DirectionalLight, HemisphereLight, LinearFilter, LinearSRGBColorSpace, Mesh, PCFShadowMap, PMREMGenerator, PerspectiveCamera, PointLight, Scene, SphereGeometry, PlaneGeometry, Vector3, WebGLRenderer, HalfFloatType } from "three";
import { GPUTimer, PMREMGenerator as PMREMGpu, RenderTarget, WebGPURenderer } from "three/webgpu";
import { LeanNodesHandler } from "./leanNodes.js";
import { ClusteredLighting } from "three/addons/lighting/ClusteredLighting.js";
import { createFilm } from "../../../src/Game/Space/made/film.js";
import { createFilmGpu } from "./filmGpu.js";
import { createLooks } from "./look.js";
import { plugGl, plugGpu } from "./plug.js";
import { WATER, createStreet } from "./street.js";
import { FILE, createPeople } from "./people.js";
import { clockOf, startTrial } from "./trial.js";

const VIEWS = [
  { name: "The canal", at: [-0.6, 3.9, 13], to: [1.2, 15.5, -100], fov: 58 },
  { name: "The garden path", at: [-23.4, 3.1, -6], to: [-17, 5.2, -70], fov: 62 },
  { name: "The station", at: [19.4, 3.7, -3], to: [15.6, 5.0, -60], fov: 62 },
  { name: "From above", at: [-14, 62, 36], to: [2, 12, -170], fov: 55 },
];
// `lamps`: how many of the street's lamps are real lights at once. The others only glow.
const WAYS = {
  webgl: { name: "WebGL", says: "what the game draws with now", lamps: 16 },
  webgpu: { name: "WebGPU", says: "the same picture, drawn with the newer way", lamps: 16 },
  more: { name: "WebGPU with extras", says: "174 real lamps instead of 16, and wet ground mirrors the street", lamps: 0 },
};
const PEOPLE = 400, street = createStreet(); let file = null;

class Net4 extends PlaneGeometry { constructor() { super(16, 760, 1, 1); this.rotateX(-Math.PI / 2); this.translate(0, 0, -340); } }
/** Everything of one way of drawing. Nothing of it is shared with the other, as it would be in the game: each has its own copy on the graphics card. */
const make = async (way, him) => {
  const from = performance.now(), gpu = way !== "webgl", more = way === "more", canvas = document.createElement("canvas"); canvas.className = "stage"; const lost = [];
  const renderer = gpu ? new WebGPURenderer({ canvas, antialias: false, powerPreference: "high-performance" }) : new WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  if (gpu) { if (more) renderer.lighting = new ClusteredLighting(512, 32, 24, 64); await renderer.init(); if (!renderer.backend.isWebGPUBackend) throw new Error("This computer has no WebGPU"); renderer.onDeviceLost = (e) => lost.push(e.message || "lost"); } else { renderer.setNodesHandler(new LeanNodesHandler()); renderer.debug.onShaderError = (gl, program, v, f) => { console.error("shader", gl.getProgramInfoLog(program), gl.getShaderInfoLog(v), gl.getShaderInfoLog(f)); }; }
  renderer.outputColorSpace = LinearSRGBColorSpace; renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.info.autoReset = false;
  const mirror = new RenderTarget(8, 8, { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, samples: 0 }), looks = createLooks({ mirror: mirror.texture }), scene = new Scene(), camera = new PerspectiveCamera(58, 1, 0.2, 2600), held = [mirror, looks], hidden = [], movers = new Map();
  for (const it of street.parts) for (const name of ["glass", "solid", "glow", "leaf", "under"]) { if (it[name].empty) continue; const g = it[name].geometry(), mesh = new Mesh(g, looks[name]); held.push(g); mesh.receiveShadow = name !== "glass" && name !== "glow"; mesh.castShadow = !it.moves && name !== "glow" && name !== "under"; mesh.matrixAutoUpdate = !!it.moves; if (it.moves) { mesh.castShadow = false; if (!movers.has(it)) movers.set(it, []); movers.get(it).push(mesh); } if (name === "under") hidden.push(mesh); scene.add(mesh); }
  const sea = new Mesh(new Net4(), looks.water), dome = new Mesh(new SphereGeometry(2000, 48, 32), looks.sky); sea.position.y = WATER; hidden.push(sea); dome.frustumCulled = false; scene.add(sea, dome); held.push(sea.geometry, dome.geometry);
  const moon = new DirectionalLight(new Color(0.62, 0.86, 0.95), 0.38); moon.position.set(12, 90, -190); moon.target.position.set(0, 0, -40); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); moon.shadow.bias = -0.0006; moon.shadow.normalBias = 0.12; Object.assign(moon.shadow.camera, { left: -90, right: 90, top: 110, bottom: -110, near: 10, far: 420 }); moon.shadow.autoUpdate = false; moon.shadow.needsUpdate = true; const all = new HemisphereLight(new Color(0.10, 0.42, 0.48), new Color(0.04, 0.10, 0.10), 0.42); scene.add(moon, moon.target, all);
  const many = WAYS[way].lamps || street.lamps.length, lights = Array.from({ length: many }, () => { const l = new PointLight(0xffffff, 0, 10, 2); scene.add(l); return l; });
  const light = (l, lamp, k) => { l.color.setRGB(...lamp.c); l.intensity = lamp.k * k; l.distance = lamp.reach; l.position.set(lamp.at[0], lamp.at[1], lamp.at[2] + (lamp.train ? train : 0)); }; let train = 0;
  const lit = () => { if (many >= street.lamps.length) { street.lamps.forEach((lamp, n) => light(lights[n], lamp, 1)); return; } const near = street.lamps.map((lamp) => ({ lamp, d: Math.hypot(lamp.at[0] - him.eye.x, lamp.at[1] - him.eye.y, lamp.at[2] + (lamp.train ? train : 0) - him.eye.z) })).sort((a, b) => a.d - b.d), edge = near[many]?.d ?? 1e9; lights.forEach((l, n) => { const it = near[n]; light(l, it.lamp, Math.min(1, Math.max(0, (edge - it.d) / (edge * 0.25)))); }); };
  const film = (gpu ? createFilmGpu : createFilm)({ renderer, camera, bright: 1.05, shine: 0.16, more }); held.push(film);
  const back = new PerspectiveCamera(), mirrored = () => { back.copy(camera); back.up.set(0, -1, 0); back.position.set(him.eye.x, 2 * WATER - him.eye.y, him.eye.z); const d = new Vector3(0, 0, -1).applyQuaternion(camera.quaternion); back.lookAt(back.position.x + d.x, back.position.y - d.y, back.position.z + d.z); back.updateMatrixWorld(); back.projectionMatrix.copy(camera.projectionMatrix); };
  const time = (s) => { looks.uniforms.seconds.value = s; const round = s % 46, at = round < 14 ? -230 + 230 * (1 - (1 - round / 14) ** 2.2) : round < 28 ? 0 : 420 * ((round - 28) / 18) ** 2.2; train = at - 6; for (const m of movers.get(street.train)) m.position.z = train; for (const b of street.birds) { const z = -(((b.start + s * b.speed) % 760) + 760) % 760 + 60; for (const m of movers.get(b.part)) { m.position.set(b.x + Math.sin(s * 0.2 + b.start) * 2, b.high + Math.sin(s * 0.4 + b.start), z); m.rotation.y = b.speed > 0 ? 0 : Math.PI; } } };
  let w = 0, h = 0; const size = (a, b, ratio) => { w = Math.round(a * ratio); h = Math.round(b * ratio); renderer.setPixelRatio(1); renderer.setSize(w, h, false); canvas.style.width = `${a}px`; canvas.style.height = `${b}px`; film.size(w, h); mirror.setSize(Math.max(2, w >> 1), Math.max(2, h >> 1)); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  const plug = (gpu ? plugGpu : plugGl)(renderer); held.push(plug); const clock = clockOf({ renderer, gl: gpu ? null : renderer.getContext(), GPUTimer, plug }), gl = gpu ? null : renderer.getContext();
  const draw = () => {
    camera.position.copy(him.eye); camera.rotation.set(him.tilt, him.turn, 0, "YXZ"); camera.fov = him.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); time(him.moment); lit(); folk.step(Math.max(0, Math.min(0.1, him.moment - before)), him.eye); before = him.moment; renderer.info.reset(); clock.begin();
    if (him.eye.y > WATER) { mirrored(); const away = [...hidden, ...folk.under].filter((m) => m.visible); for (const m of away) m.visible = false; renderer.setRenderTarget(mirror); renderer.render(scene, back); renderer.setRenderTarget(null); for (const m of away) m.visible = true; }
    looks.uniforms.press.value = 0.4; film.render(camera, () => renderer.render(scene, camera)); looks.uniforms.press.value = 0; clock.end();
  };
  const adapter = gpu ? renderer.backend.device.adapterInfo : null, name = gpu ? [adapter?.vendor, adapter?.architecture, adapter?.description].filter(Boolean).join(" ") : gl.getParameter(gl.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL);
  // What glass and metal see around them: the street itself, taken once from the middle of the canal.
  size(320, 180, 1); { const p = new (gpu ? PMREMGpu : PMREMGenerator)(renderer); time(him.moment); lit(); for (const m of hidden) m.visible = false; const seen = p.fromScene(scene, 0.0, 0.5, 2500, { size: 256, position: new Vector3(0, 17, -52) }); for (const m of hidden) m.visible = true; scene.environment = seen.texture; scene.environmentIntensity = 0.8; held.push(seen); p.dispose(); }
  camera.position.copy(him.eye); file ||= fetch(FILE).then((got) => got.arrayBuffer()); let before = him.moment; const folk = await createPeople({ scene, camera, looks, moon, file: await file, most: PEOPLE, more }); held.push(folk);
  return { way, canvas, renderer, size, draw, ...clock, name, lost, began: from, calls: () => ({ calls: renderer.info.render.drawCalls ?? renderer.info.render.calls, triangles: renderer.info.render.triangles }), dispose() { for (const one of held) one.dispose?.(); renderer.dispose(); if (gl) renderer.forceContextLoss(); canvas.remove(); } };
};
startTrial({ name: "Night street", ways: WAYS, views: VIEWS, make });
