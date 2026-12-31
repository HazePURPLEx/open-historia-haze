/*! Open Historia — the test page that stands today's buildings in the red town © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. twelve.mjs opens it.
import { Group, InstancedMesh, Matrix4, WebGLRenderer } from "three";
import { createThings } from "../../../../../src/Game/Space/human/things.js";
import { fitted } from "../../../../../src/Game/Space/made/look.js";
import { createMade } from "../../../../../src/Game/Space/made/scene.js";
import land from "../../../../../src/Game/Space/made/worlds/colony-town.js";
import { shaded } from "./shaded.js";
import { domeShape, paneLook, quarter, todayLook, wayShape } from "./today.js";
import { treesOf } from "./trees.js";

const canvas = document.getElementById("c"); let made = null, stood = [], look = null, pane = null, dome = null;
window.stand = async ({ stand, ways = [], eye, to, fov = 40, w = 1200, h = 750, wide = 120, dots = 1, at = [0, 0] }) => {
  if (!made) { made = createMade({ canvas, renderer: new WebGLRenderer({ canvas, antialias: true, stencil: true, preserveDrawingBuffer: true }), say: land, worker: () => new Worker("/landWorker.js", { type: "module" }) }); made.graphics("maximum"); look = todayLook(made.all); pane = paneLook(made.all); dome = domeShape(); }
  const { scene, all, camera } = made; made.size(w, h, dots); made.follow(eye[0], eye[2], true); await made.ready(); for (const one of stood) scene.remove(one); stood = []; let many = 0; const add = (mesh) => { mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; scene.add(mesh); stood.push(mesh); return mesh; };
  for (const { what, x, z, turn = 0, size = 1, domed = 0, thick = 0, keep = null, ...how } of stand) { const { shape, trees, things, mid } = quarter(what, { ...how, keep: keep && ((a, b, c) => a > keep[0] && a < keep[1] && c > keep[2] && c < keep[3] && b < (keep[4] || 999)) }), y = made.land.height(x, z), m = new Matrix4().makeRotationY(turn).multiply(new Matrix4().makeScale(size, size, size)).setPosition(x, y, z), mesh = add(new InstancedMesh(shape, look, 1)); mesh.setMatrixAt(0, m); many += shape.attributes.position.count / 3; const s = Math.sin(turn), c = Math.cos(turn); if (things.length) { const g = new Group(); g.scale.setScalar(size); g.rotation.y = turn; g.position.set(x - (c * mid.x + s * mid.z) * size, y, z - (c * mid.z - s * mid.x) * size); scene.add(g); stood.push(g); const t = createThings(g, things, { light: (m) => { fitted(m, all); return m; }, dust: "#9a4a2c" }); await t.ready; t.near?.(mid.x, mid.z); g.traverse((one) => { one.visible = true; one.frustumCulled = false; }); }
    if (thick) for (let n = 0; n < thick; n += 1) { const a = n * 2.39996, r = 50 * Math.sqrt((n + 0.5) / thick); if (Math.hypot(Math.cos(a) * r - 14, Math.sin(a) * r + 7) > 28) trees.push({ x: Math.cos(a) * r, y: 0, z: Math.sin(a) * r, r: 2.4 + 2.6 * ((n * 0.618) % 1), bush: n % 4 === 0 }); }
    for (const one of treesOf(all, trees.map((t) => ({ ...t, x: x + (c * t.x + s * t.z) * size, z: z + (c * t.z - s * t.x) * size, y: y + t.y * size, r: t.r * size })))) add(one); if (domed) { const d = new Matrix4().makeScale(domed / 56, domed / 56, domed / 56).setPosition(x, y, z), f = add(new InstancedMesh(dome.frame, look, 1)), g = add(new InstancedMesh(dome.glass, pane, 1)); f.setMatrixAt(0, d); g.setMatrixAt(0, d); g.castShadow = false; g.renderOrder = 6; } }
  for (const [x0, z0, x1, z1, half = 4, high = 6.4] of ways) { const { frame, glass } = wayShape(Math.hypot(x1 - x0, z1 - z0), half, high), m = new Matrix4().makeRotationY(Math.atan2(x1 - x0, z1 - z0)).setPosition(x0, made.land.height(x0, z0), z0), f = add(new InstancedMesh(frame, look, 1)), g = add(new InstancedMesh(glass, pane, 1)); f.setMatrixAt(0, m); g.setMatrixAt(0, m); g.castShadow = false; g.renderOrder = 6; }
  const base = made.land.height(...at); shaded(made, [at[0], base, at[1]], wide); camera.fov = fov; camera.near = 0.3; camera.updateProjectionMatrix(); camera.position.set(eye[0], base + eye[1], eye[2]); camera.lookAt(to[0], base + to[1], to[2]); camera.updateMatrixWorld(); made.follow(eye[0], eye[2], true); await made.settled(); all.seconds.value = 12; made.render(); const said = made.render(); made.renderer.getContext().finish(); return { url: canvas.toDataURL("image/jpeg", 0.94), many, said };
};
window.ready = true;
