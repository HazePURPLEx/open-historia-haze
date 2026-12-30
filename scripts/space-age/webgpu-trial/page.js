/*! Open Historia — the night street, drawn with WebGL or with WebGPU © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. `window.trial` is what the app round it (app/panel.js) asks: which ways there are, how to change, what a picture costs.
import { Color, DirectionalLight, HemisphereLight, LinearFilter, LinearSRGBColorSpace, Mesh, PCFShadowMap, PMREMGenerator, PerspectiveCamera, PointLight, Scene, SphereGeometry, Vector3, WebGLRenderer, HalfFloatType } from "three";
import { GPUTimer, PMREMGenerator as PMREMGpu, RenderTarget, WebGPURenderer } from "three/webgpu";
import { WebGLNodesHandler } from "three/addons/tsl/WebGLNodesHandler.js";
import { ClusteredLighting } from "three/addons/lighting/ClusteredLighting.js";
import { createFilm } from "../../../src/Game/Space/made/film.js";
import { createFilmGpu } from "./filmGpu.js";
import { createLooks } from "./look.js";
import { WATER, createStreet } from "./street.js";

const VIEWS = [
  { name: "The canal", at: [-0.6, 3.9, 13], to: [1.2, 15.5, -100], fov: 58 },
  { name: "The garden path", at: [-23.4, 3.1, -6], to: [-17, 5.2, -70], fov: 62 },
  { name: "The station", at: [16.6, 3.7, -4], to: [15.6, 5.0, -60], fov: 62 },
  { name: "From above", at: [-14, 62, 36], to: [2, 12, -170], fov: 55 },
];
// `lamps`: how many of the street's lamps are real lights at once. The others only glow.
export const WAYS = {
  webgl: { name: "WebGL", says: "how the game draws today", lamps: 16 },
  webgpu: { name: "WebGPU", says: "the same picture", lamps: 16 },
  more: { name: "WebGPU with more", says: "every lamp is a real light, wet stone and metal reflect", lamps: 0 },
};
const rest = (ms = 0) => new Promise((go) => { setTimeout(go, ms); }), street = createStreet(), asked = new URLSearchParams(location.search), host = document.getElementById("play");
let own = null, view = 0, eye = new Vector3(), turn = 0, tilt = 0, fov = 58, moment = 0, stopped = asked.has("still"), dots = asked.has("still") ? 1 : devicePixelRatio;
const stand = (n) => { const v = VIEWS[n]; view = n; eye.set(...v.at); const d = new Vector3(...v.to).sub(eye).normalize(); turn = Math.atan2(-d.x, -d.z); tilt = Math.asin(d.y); fov = v.fov; };

/** Everything of one way of drawing. Nothing of it is shared with the other, as it would be in the game: each has its own copy on the graphics card. */
const make = async (way) => {
  const from = performance.now(), gpu = way !== "webgl", more = way === "more", canvas = document.createElement("canvas"); canvas.className = "stage"; const lost = [];
  const renderer = gpu ? new WebGPURenderer({ canvas, antialias: false, powerPreference: "high-performance" }) : new WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  if (gpu) { if (more) renderer.lighting = new ClusteredLighting(512, 32, 24, 64); await renderer.init(); if (!renderer.backend.isWebGPUBackend) throw new Error("This computer has no WebGPU"); renderer.onDeviceLost = (e) => lost.push(e.message || "lost"); } else { renderer.setNodesHandler(new WebGLNodesHandler()); renderer.debug.onShaderError = (gl, program, v, f) => { console.error("shader", gl.getProgramInfoLog(program), gl.getShaderInfoLog(v), gl.getShaderInfoLog(f)); }; }
  renderer.outputColorSpace = LinearSRGBColorSpace; renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.info.autoReset = false;
  const mirror = new RenderTarget(8, 8, { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, samples: 0 }), looks = createLooks({ mirror: mirror.texture }), scene = new Scene(), camera = new PerspectiveCamera(58, 1, 0.2, 2600), held = [mirror, looks], hidden = [], movers = new Map();
  for (const it of street.parts) for (const name of ["glass", "solid", "glow", "leaf", "under"]) { if (it[name].empty) continue; const g = it[name].geometry(), mesh = new Mesh(g, looks[name]); held.push(g); mesh.receiveShadow = name === "solid" || name === "leaf"; mesh.castShadow = !it.moves && name !== "glow" && name !== "under"; mesh.matrixAutoUpdate = !!it.moves; if (it.moves) { mesh.castShadow = false; if (!movers.has(it)) movers.set(it, []); movers.get(it).push(mesh); } if (name === "under") hidden.push(mesh); scene.add(mesh); }
  const sea = new Mesh(new Net4(), looks.water), dome = new Mesh(new SphereGeometry(2000, 48, 32), looks.sky); sea.position.y = WATER; hidden.push(sea); dome.frustumCulled = false; scene.add(sea, dome); held.push(sea.geometry, dome.geometry);
  const moon = new DirectionalLight(new Color(0.62, 0.86, 0.95), 0.38); moon.position.set(12, 90, -190); moon.target.position.set(0, 0, -40); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); moon.shadow.bias = -0.0006; moon.shadow.normalBias = 0.12; Object.assign(moon.shadow.camera, { left: -90, right: 90, top: 110, bottom: -110, near: 10, far: 420 }); moon.shadow.autoUpdate = false; moon.shadow.needsUpdate = true; const all = new HemisphereLight(new Color(0.10, 0.42, 0.48), new Color(0.04, 0.10, 0.10), 0.42); scene.add(moon, moon.target, all);
  const many = WAYS[way].lamps || street.lamps.length, lights = Array.from({ length: many }, () => { const l = new PointLight(0xffffff, 0, 10, 2); scene.add(l); return l; });
  const light = (l, lamp, k) => { l.color.setRGB(...lamp.c); l.intensity = lamp.k * k; l.distance = lamp.reach; l.position.set(lamp.at[0], lamp.at[1], lamp.at[2] + (lamp.train ? train : 0)); }; let train = 0;
  const lit = () => { if (many >= street.lamps.length) { street.lamps.forEach((lamp, n) => light(lights[n], lamp, 1)); return; } const near = street.lamps.map((lamp) => ({ lamp, d: Math.hypot(lamp.at[0] - eye.x, lamp.at[1] - eye.y, lamp.at[2] + (lamp.train ? train : 0) - eye.z) })).sort((a, b) => a.d - b.d), edge = near[many]?.d ?? 1e9; lights.forEach((l, n) => { const it = near[n]; light(l, it.lamp, Math.min(1, Math.max(0, (edge - it.d) / (edge * 0.25)))); }); };
  const film = (gpu ? createFilmGpu : createFilm)({ renderer, camera, bright: 1.05, shine: 0.16, more }); held.push(film);
  const back = new PerspectiveCamera(), mirrored = () => { back.copy(camera); back.up.set(0, -1, 0); back.position.set(eye.x, 2 * WATER - eye.y, eye.z); const d = new Vector3(0, 0, -1).applyQuaternion(camera.quaternion); back.lookAt(back.position.x + d.x, back.position.y - d.y, back.position.z + d.z); back.updateMatrixWorld(); back.projectionMatrix.copy(camera.projectionMatrix); };
  const time = (s) => { looks.uniforms.seconds.value = s; const round = s % 46, at = round < 14 ? -230 + 230 * (1 - (1 - round / 14) ** 2.2) : round < 28 ? 0 : 420 * ((round - 28) / 18) ** 2.2; train = at - 6; for (const m of movers.get(street.train)) m.position.z = train; for (const b of street.birds) { const z = -(((b.start + s * b.speed) % 760) + 760) % 760 + 60; for (const m of movers.get(b.part)) { m.position.set(b.x + Math.sin(s * 0.2 + b.start) * 2, b.high + Math.sin(s * 0.4 + b.start), z); m.rotation.y = b.speed > 0 ? 0 : Math.PI; } } };
  let w = 0, h = 0; const size = (a, b, ratio) => { w = Math.round(a * ratio); h = Math.round(b * ratio); renderer.setPixelRatio(1); renderer.setSize(w, h, false); canvas.style.width = `${a}px`; canvas.style.height = `${b}px`; film.size(w, h); mirror.setSize(Math.max(2, w >> 1), Math.max(2, h >> 1)); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  // What a picture costs the graphics card: asked of the card itself, and answered a few pictures later.
  const card = []; let timer = null, open = false, busy = 0; const gl = gpu ? null : renderer.getContext(), ext = gl?.getExtension("EXT_disjoint_timer_query_webgl2"), asks = []; if (gpu && renderer.hasFeature("timestamp-query")) timer = new GPUTimer(renderer);
  const begin = () => { if (gpu) { if (timer && busy < 3) { timer.begin(); open = true; } } else if (ext && asks.length < 4) { const q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); asks.push(q); open = true; } };
  const end = () => { if (open) { open = false; if (gpu) { busy += 1; timer.end().then((r) => { busy -= 1; if (r?.delta > 0) card.push(r.delta); }, () => { busy -= 1; }); } else gl.endQuery(ext.TIME_ELAPSED_EXT); } if (!gpu && ext) while (asks.length && gl.getQueryParameter(asks[0], gl.QUERY_RESULT_AVAILABLE)) { const q = asks.shift(); if (!gl.getParameter(ext.GPU_DISJOINT_EXT)) card.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6); gl.deleteQuery(q); } };
  // No more than two pictures are on their way to the card at once, the same for both: else one that is slow would be asked for more than it can draw.
  const under = []; let queued = 0; const full = () => { if (gl) { while (under.length && gl.getSyncParameter(under[0], gl.SYNC_STATUS) === gl.SIGNALED) gl.deleteSync(under.shift()); queued = under.length; } return queued >= 2; }, sent = () => { if (gl) { under.push(gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)); gl.flush(); } else { queued += 1; renderer.backend.device.queue.onSubmittedWorkDone().then(() => { queued -= 1; }); } };
  const draw = () => {
    camera.position.copy(eye); camera.rotation.set(tilt, turn, 0, "YXZ"); camera.fov = fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); time(moment); lit(); renderer.info.reset(); begin();
    if (eye.y > WATER) { mirrored(); for (const m of hidden) m.visible = false; renderer.setRenderTarget(mirror); renderer.render(scene, back); renderer.setRenderTarget(null); for (const m of hidden) m.visible = true; }
    film.render(camera, () => renderer.render(scene, camera)); end();
  };
  const done = () => (gpu ? renderer.backend.device.queue.onSubmittedWorkDone() : new Promise((go) => { gl.finish(); const p = new Uint8Array(4); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p); go(); }));
  const adapter = gpu ? renderer.backend.device.adapterInfo : null, name = gpu ? [adapter?.vendor, adapter?.architecture, adapter?.description].filter(Boolean).join(" ") : gl.getParameter(gl.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL);
  // What glass and metal see around them: the street itself, taken once from the middle of the canal.
  size(320, 180, 1); { const p = new (gpu ? PMREMGpu : PMREMGenerator)(renderer), keep = [eye.clone(), turn, tilt]; time(moment); lit(); for (const m of hidden) m.visible = false; const seen = p.fromScene(scene, 0.0, 0.5, 2500, { size: 256, position: new Vector3(0, 17, -52) }); for (const m of hidden) m.visible = true; scene.environment = seen.texture; scene.environmentIntensity = 0.8; held.push(seen); p.dispose(); eye.copy(keep[0]); }
  return { way, canvas, renderer, size, draw, done, full, sent, card, name, lost, began: from, calls: () => ({ calls: renderer.info.render.drawCalls ?? renderer.info.render.calls, triangles: renderer.info.render.triangles }), dispose() { for (const one of held) one.dispose?.(); renderer.dispose(); if (gl) renderer.forceContextLoss(); canvas.remove(); } };
};
import { PlaneGeometry } from "three"; class Net4 extends PlaneGeometry { constructor() { super(16, 760, 1, 1); this.rotateX(-Math.PI / 2); this.translate(0, 0, -340); } }

const fit = () => { if (own) own.size(innerWidth, innerHeight, dots); };
let changing = null; const frames = [], work = [];
/** Goes over to another way of drawing, and says how long that took: until its first whole picture was there. */
const use = async (way) => {
  if (changing) await changing; if (own?.way === way) return null; let free; changing = new Promise((go) => { free = go; });
  try { const from = performance.now(); own?.dispose(); own = null; await rest(20); const next = await make(way); next.size(innerWidth, innerHeight, dots); const made = performance.now(); next.draw(); await next.done(); next.draw(); await next.done(); host.append(next.canvas); own = next; own.took = { build: Math.round(made - from), all: Math.round(performance.now() - from) }; frames.length = work.length = 0; own.card.length = 0; skip = 2; return own.took; } finally { changing = null; free(); }
};
const middle = (list, part = 0.5) => { if (!list.length) return null; const s = [...list].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(s.length * part))]; };
const cost = (last = 90) => { const f = frames.slice(-last), c = own?.card.slice(-last) || []; const sum = f.reduce((s, v) => s + v, 0); return own && { way: own.way, perSecond: sum ? Math.round(1000 * f.length / sum) : null, slowest: middle(f, 0.99), card: middle(c), work: middle(work.slice(-last)), pictures: f.length, ...own.calls(), size: `${own.canvas.width} x ${own.canvas.height}`, took: own.took, name: own.name }; };

// Walking about: W A S D, the mouse, Q and E down and up, Shift is faster.
const keys = new Set(); let pulled = null; addEventListener("keydown", (e) => { if (e.ctrlKey || e.metaKey) return; keys.add(e.code); }); addEventListener("keyup", (e) => keys.delete(e.code)); addEventListener("blur", () => keys.clear());
host.addEventListener("pointerdown", (e) => { pulled = [e.clientX, e.clientY]; host.setPointerCapture(e.pointerId); }); host.addEventListener("pointermove", (e) => { if (!pulled) return; turn += (e.clientX - pulled[0]) * 0.0032; tilt = Math.max(-1.4, Math.min(1.4, tilt + (e.clientY - pulled[1]) * 0.0032)); pulled = [e.clientX, e.clientY]; }); host.addEventListener("pointerup", () => { pulled = null; });
const go = (dt) => { const f = (keys.has("KeyW") || keys.has("ArrowUp")) - (keys.has("KeyS") || keys.has("ArrowDown")), s = (keys.has("KeyD") || keys.has("ArrowRight")) - (keys.has("KeyA") || keys.has("ArrowLeft")), u = keys.has("KeyE") - keys.has("KeyQ"); if (!f && !s && !u) return; const k = (keys.has("ShiftLeft") || keys.has("ShiftRight") ? 26 : 6) * dt; eye.x += (-Math.sin(turn) * Math.cos(tilt) * f + Math.cos(turn) * s) * k; eye.z += (-Math.cos(turn) * Math.cos(tilt) * f - Math.sin(turn) * s) * k; eye.y = Math.max(0.6, Math.min(240, eye.y + (Math.sin(tilt) * f + u) * k)); };

let last = 0, failed = "", skip = 2; const step = (now) => { requestAnimationFrame(step); if (!own || changing || stopped) { last = now; return; } if (own.full()) return; const dt = Math.min(0.1, (now - last) / 1000), whole = now - last; last = now; go(dt); moment += dt; const t = performance.now(); try { own.draw(); own.sent(); } catch (error) { failed = String(error?.message || error); console.error(error); stopped = true; return; } work.push(performance.now() - t); if (skip > 0) skip -= 1; else frames.push(whole); if (frames.length > 20000) frames.splice(0, 10000); if (work.length > 20000) work.splice(0, 10000); if (own.card.length > 20000) own.card.splice(0, 10000); };
/** Each way in each place, one after another: `long` milliseconds each, after a short time to settle. */
const measure = async ({ ways = Object.keys(WAYS), views = [0, 1, 2], long = 5000, tell = () => {} } = {}) => { const rows = []; for (const way of ways) { try { tell(WAYS[way].name); await use(way); } catch (error) { rows.push({ way, error: String(error?.message || error) }); continue; } for (const v of views) { stand(v); moment = 16; tell(`${WAYS[way].name}, ${VIEWS[v].name}`); await rest(1200); await own.done(); frames.length = work.length = 0; own.card.length = 0; const t0 = performance.now(); await rest(long); const many = frames.length; await own.done(); const all = performance.now() - t0; rows.push({ view: VIEWS[v].name, ...cost(1e9), perSecond: Math.round((1000 * many) / all) || Number(((1000 * many) / all).toFixed(1)) }); } } return rows; };
window.trial = { name: "Night street", ways: Object.entries(WAYS).map(([id, w]) => ({ id, name: w.name, says: w.says })), views: VIEWS.map((v) => v.name), use, stand, cost, measure, get way() { return own?.way; }, get failed() { return failed || own?.lost[0] || ""; }, get view() { return view; }, still(on = true) { stopped = on; }, at(s) { moment = s; }, async once() { own.draw(); await own.done(); }, look(e, to, f) { eye.set(...e); const d = new Vector3(...to).sub(eye).normalize(); turn = Math.atan2(-d.x, -d.z); tilt = Math.asin(d.y); fov = f ?? fov; } };
addEventListener("resize", fit); stand(0); moment = 16; requestAnimationFrame(step); dispatchEvent(new Event("trial-ready"));
