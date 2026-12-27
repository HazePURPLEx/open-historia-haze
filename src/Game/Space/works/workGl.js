/*! Open Historia — a great work as it would look, on a card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A small picture with a graphics card behind it, for those that are more than a drawing (WorkPicture.jsx says which, and shows a still one until this is
// there, or where it can't be). The work itself is the same that stands on the map (ringGl.js).
import * as THREE from "three";
import { sameDice, starsOf } from "../../../runtime/space/age/galaxyShape.js";
import { fireOf } from "../zoom/sky.js";
import { createRing, ROUND_IN } from "./ringGl.js";

// From where each is seen, in sizes of its star, and how large it is there. The Ring: from just over its own ground, to where it goes round behind the star.
const FROM = Object.freeze({ ring: { round: 7, at: [0.4, -5.7, 1.25], to: [-3.2, -1.7, 0], up: [0.25, 0.1, 1], lens: 56, tint: [1, 0.93, 0.78] } });
const FEW = 190;

// (While it is being built, what stands of it ends in front of him: so far round it is turned, in parts of a round.)
const ENDS = 0.6;
// Null where there is no 3D, or only a slow one (`slow`: that will do). `draw({ seconds, built })`.
export const createWorkGl = (canvas, key, w, h, ratio, { slow = false } = {}) => {
  const from = FROM[key]; let renderer = null; try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, failIfMajorPerformanceCaveat: !slow, powerPreference: "high-performance" }); } catch { return null; }
  renderer.setClearColor(0x05070a, 1); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(from.lens, w / h, 0.05, 400), lean = new THREE.Euler(), fire = fireOf(), ring = createRing(renderer, { round: from.round });
  camera.up.set(...from.up); camera.position.set(...from.at); camera.lookAt(...from.to); camera.updateMatrixWorld();
  const far = -new THREE.Vector3().applyMatrix4(camera.matrixWorldInverse).z; fire.size((h / 2) / far / Math.tan((from.lens * Math.PI) / 360), w, h); fire.m.uniforms.hot.value = 1; fire.m.uniforms.solid.value = 1; fire.m.uniforms.tint.value.setRGB(...from.tint);
  const dice = sameDice(key.length * 97 + key.charCodeAt(0)), { tint, big } = starsOf(FEW, 41), g = new THREE.BufferGeometry(), flat = Float32Array.from({ length: FEW * 3 }, (_, n) => (n % 3 === 2 ? 0 : dice() * 2 - 1));
  g.setAttribute("position", new THREE.BufferAttribute(flat, 3)); g.setAttribute("tint0", new THREE.BufferAttribute(tint, 3, true)); g.setAttribute("big", new THREE.BufferAttribute(big, 1));
  const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending, uniforms: { ratio: { value: ratio } }, vertexShader: "attribute vec3 tint0; attribute float big; uniform float ratio; varying vec3 tint; varying float seen; void main() { tint = tint0; seen = .16 + .34 * big * big; gl_PointSize = (.8 + big * .75) * ratio; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: "varying vec3 tint; varying float seen; void main() { float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(tint, seen * smoothstep(1., .2, d)); }" }), stars = new THREE.Points(g, m);
  stars.frustumCulled = false; stars.renderOrder = 0; ring.order(1, 3); fire.mesh.renderOrder = 2; scene.add(stars, ring.back, fire.mesh, ring.front);
  return {
    draw: ({ seconds = 0, built = 1 }) => { ring.set({ lean, eye: camera.position, tint: from.tint, built, seconds: built < 1 ? (ENDS - built) * ROUND_IN : seconds }); renderer.render(scene, camera); },
    dispose: () => { ring.dispose(); fire.dispose(); g.dispose(); m.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
  };
};
