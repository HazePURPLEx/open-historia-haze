/*! Open Historia — the Fate Engine's powers: a bubble that closes round somebody or something © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Only how it looks, for a ship as for somebody on foot (`half`: half the width, height and length of what is in it): a thin skin of light, all but clear in the middle so that he can aim through it, with cells that show at its edge. It closes from behind to the nose, and opens the same way. What it does is its caller's (fly/battle/powers.js).
import * as THREE from "three";
import { ADDED } from "../../works/real/kit.js";

const TINT = new THREE.Vector3(0.45, 0.78, 1);
export const createBubble = (all) => {
  const m = new THREE.ShaderMaterial({ ...ADDED, side: THREE.DoubleSide, uniforms: { eye: all.eye, seconds: all.seconds, tint: { value: TINT }, closed: { value: 0 } },
    vertexShader: "varying vec3 o, n, p; void main() { o = position; vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; n = normalize(transpose(inverse(mat3(modelMatrix))) * position); gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: `precision highp float; varying vec3 o, n, p; uniform vec3 eye, tint; uniform float seconds, closed;
      float cell(vec2 v) { vec2 r = vec2(1., 1.7320508), a = mod(v, r) - r * .5, b = mod(v - r * .5, r) - r * .5; vec2 g = dot(a, a) < dot(b, b) ? a : b; g = abs(g); return max(dot(g, normalize(r)), g.x); }
      void main() { float front = 1. - (o.z * .5 + .5), edge = closed * 1.15 - front; if (edge < 0.) discard; float face = abs(dot(normalize(n), normalize(eye - p))), rim = pow(1. - face, 4.5); vec2 at = vec2(atan(o.x, o.y) * 4.77465, o.z * 9.);
        float lines = smoothstep(.43, .495, cell(at)), lip = exp(-edge * 26.) * (1. - smoothstep(1., 1.14, closed * 1.15)); float beat = .88 + .12 * sin(seconds * 2.4 + o.z * 5.);
        gl_FragColor = vec4(tint * (rim * (.42 + .45 * lines) + .012 + .035 * lines * (1. - face) + lip * .9) * beat, 0.); }` });
  const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 5), m); mesh.visible = false; mesh.frustumCulled = false; mesh.renderOrder = 7; let closed = 0;
  return { mesh, /** `it`: { at, turn, half } of what is inside, or null. */ draw: (it, on, dt, calm = false) => { closed = Math.max(0, Math.min(1, closed + (on ? 1 : -1) * dt * (calm ? 99 : 3.2))); mesh.visible = Boolean(it && closed > 0); if (!mesh.visible) return; const [w, h, l] = it.half; mesh.position.copy(it.at); mesh.quaternion.copy(it.turn); mesh.scale.set(w * 1.7, Math.max(h * 2.2, w * 1.1), l * 1.6); m.uniforms.closed.value = closed; }, dispose: () => { mesh.geometry.dispose(); m.dispose(); } };
};
