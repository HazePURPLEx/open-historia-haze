/*! Open Historia — a superweapon at work, in a picture of its own © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For ActFilm.jsx: those that work on a star or by themselves (acts.js), and any that has nothing to do yet, over a world of no name.
import * as THREE from "three";
import { sameDice } from "../../../runtime/space/age/galaxyShape.js";
import { worldOf } from "../works/real/card.js";
import { fireOf } from "../zoom/sky.js";
import { createAct } from "./acts.js";

// From where each is seen (`at`, `to`, `lens` in degrees), and the way to its star.
const FROM = Object.freeze({
  stone: { at: [-2.1, 1.25, 3.7], to: [-0.55, 0.3, 0.2], lens: 32, sun: [-0.3, 0.65, 0.7], hue: [0.34, 0.22, 0.15] },
  comets: { at: [1.9, 1.1, 4.8], to: [0.35, 0.45, 0.2], lens: 34, sun: [-0.2, 0.25, 0.9], hue: [0.34, 0.22, 0.15] },
  thief: { at: [-0.7, 1.6, 3.7], to: [-0.25, 0.72, 0], lens: 34, sun: [0.5, 0.6, 0.62], hue: [0.3, 0.25, 0.21] },
  legion: { at: [-1.7, 1.75, 3.9], to: [-0.45, 0.6, 0.1], lens: 32, sun: [0.1, 0.75, 0.6], hue: [0.2, 0.27, 0.36], air: true },
  winter: { at: [0.1, 0.35, 5.2], to: [-0.5, 0.18, 0], lens: 34, sun: [-0.86, 0.4, -0.06], hue: [0.2, 0.27, 0.36], air: true },
  flare: { at: [2.3, 1.3, 6], to: [2.7, 0.85, 0], lens: 36, sun: [-0.8, -0.2, 0.5] },
  shore: { at: [1.4, 0.8, 9], to: [1.4, 0.3, 0], lens: 38, sun: [-0.8, 0.1, 0.5] },
  seed: { at: [-0.7, 0.6, 7.5], to: [-0.9, 0.25, 0], lens: 38, sun: [0.9, -0.2, 0.4], tint: [1, 0.62, 0.34], goes: 9.2 },
  rookery: { at: [1.6, 1.2, 5.6], to: [0.75, 0.15, 0], lens: 40, sun: [0.35, 0.75, 0.6] },
  dark: { at: [-2.2, 1.2, 5.2], to: [0.75, 0.4, 1.4], lens: 42, sun: [-0.3, 0.7, 0.6] },
  moon: { at: [0, 0.4, 4.6], to: [0.35, 0.05, 0], lens: 36, sun: [-0.62, 0.42, 0.66] },
  storm: { at: [-0.9, 0.95, 4.2], to: [-0.38, 0.92, 0.2], lens: 33, sun: [-0.85, 0.35, 0.6], hue: [0.2, 0.27, 0.36], air: true },
  knell: { at: [-0.6, 0.95, 4.6], to: [-0.25, 1.02, 0.2], lens: 37, sun: [0.55, 0.45, 0.7], hue: [0.4, 0.22, 0.13] },
  maw: { at: [2.1, 0.55, 3.9], to: [0.62, 0.08, 0], lens: 30, sun: [-0.1, 0.55, 0.8] },
  scythe: { at: [0, 0.8, 4.4], to: [0, 0.62, 0.3], lens: 34, sun: [0.5, 0.6, 0.62], hue: [0.2, 0.27, 0.36], air: true },
  grasp: { at: [-0.8, 1.05, 4.6], to: [-0.3, 1, 0.2], lens: 38, sun: [0.3, 0.6, 0.75], hue: [0.3, 0.25, 0.21] },
  hush: { at: [-0.7, 0.75, 4.3], to: [-0.26, 0.9, 0.1], lens: 35, sun: [0.4, 0.5, 0.75], hue: [0.2, 0.27, 0.36], air: true },
  sunderer: { at: [2.4, 3.2, 7.2], to: [0, -0.9, 0], lens: 40, sun: [0.55, 0.2, 0.8], up: [-1, 0.25, 0] },
});
const TINT = [1, 0.95, 0.85], STARS = 700;
// Null where there is no 3D. `draw(seconds)`, `resize(w, h, ratio)`.
export const createActStage = (canvas, key) => {
  const from = FROM[key]; let renderer = null; try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }); } catch { return null; }
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setClearColor(0x030407, 1); const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(from.lens, 1, 0.02, 400), act = createAct(key), tint = from.tint || TINT; let w = 1, h = 1;
  camera.up.set(...(from.up || [0, 1, 0])); camera.position.set(...from.at); camera.lookAt(...from.to); camera.updateMatrixWorld(); scene.add(act.group);
  const dice = sameDice(7), at = [], light = [], v = new THREE.Vector3(); for (let n = 0; n < STARS; n += 1) { v.set(dice() - 0.5, dice() - 0.5, dice() - 0.5).normalize().multiplyScalar(200); at.push(v.x, v.y, v.z); const l = 0.15 + 0.7 * dice() ** 3; light.push(l, l, l * 1.05); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(light, 3)); const dots = new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true }); scene.add(new THREE.Points(g, dots));
  const ball = act.about === "world" ? worldOf({ at: [0, 0, 0], size: 1, hue: from.hue, bare: !from.air }, from.sun, TINT) : null; if (ball) { ball.material.depthWrite = true; ball.renderOrder = -1; scene.add(ball); }
  const fire = act.about === "star" ? fireOf() : null; if (fire) { const { hot, solid, tint: its } = fire.m.uniforms; hot.value = solid.value = 1; its.value.setRGB(...tint); fire.mesh.renderOrder = -1; scene.add(fire.mesh); }
  return {
    lasts: act.lasts,
    resize: (wide, high, ratio) => { w = wide; h = high; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); dots.size = 1.6 * ratio; camera.aspect = w / h; camera.fov = w / h < 1.5 ? Math.min(80, (Math.atan(Math.tan((from.lens * Math.PI) / 360) * (1.5 / (w / h))) * 360) / Math.PI) : from.lens; camera.updateProjectionMatrix(); },
    draw: (seconds) => { if (fire) { fire.mesh.visible = !(seconds >= from.goes); const far = -v.set(0, 0, 0).applyMatrix4(camera.matrixWorldInverse).z; fire.size(h / 2 / far / Math.tan((camera.fov * Math.PI) / 360), w, h); } act.set({ seconds, sun: from.sun, eye: camera.position, tint }); renderer.render(scene, camera); },
    dispose: () => { act.dispose(); fire?.dispose(); ball?.geometry.dispose(); ball?.material.dispose(); g.dispose(); dots.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
  };
};
