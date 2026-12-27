/*! Open Historia — the Star Well, as it would look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Iron rings one above another, down to the face of the star itself, red hot at the bottom; and up through them all what is drawn out of it.
import * as THREE from "three";
import { ADDED, BEAM, BOX, HEART, hull, leant, lights, many, NOISE, plain, shared, workOf } from "./kit.js";

const RINGS = 12, LOW = 1.06, HIGH = 3.5, LEGS = 8;
const upAt = (n) => LOW + (HIGH - LOW) * (n / (RINGS - 1)) ** 1.25, wideAt = (y) => 0.3 + 0.2 * ((y - LOW) / (HIGH - LOW));
const around = (many_, take) => Array.from({ length: many_ }, (_, n) => take((n / many_) * Math.PI * 2, n));

export const createWell = () => {
  const all = shared(), grow = `1. - (o.y - ${LOW.toFixed(2)}) / 3.`, heat = "float hot = exp(-(o.y - 1.) * 2.1); own += vec3(1.5, .42 + .4 * hot, .1 + .35 * hot * hot) * hot * (1.1 + .5 * dust) * (1. - .5 * shut);";
  const iron = hull(all, { paint: [0.27, 0.26, 0.26], rough: 0.5, metal: 0.55, plates: 22, lamps: 9, round: true, grow, more: heat }), leg = hull(all, { paint: [0.22, 0.22, 0.23], rough: 0.55, plates: 30, round: true, grow, more: heat }), home = hull(all, { paint: [0.36, 0.36, 0.36], plates: 26, lamps: 24, round: true, grow });
  const parts = [], legs = []; for (let n = 0; n < RINGS; n += 1) {
    const y = upAt(n), r = wideAt(y), last = n === RINGS - 1, shape = [[0.9, -0.05], [1.14, -0.05], [1.2, -0.02], [1.2, 0.02], [1.14, 0.05], [0.9, 0.05], [0.9, -0.05]].map(([w, h]) => new THREE.Vector2(r * w * (last ? 1.12 : 1), y + h * (last ? 1.7 : 0.9))); parts.push(plain(new THREE.LatheGeometry(shape, 96), last ? home : iron));
    if (!last) { const z = upAt(n + 1), s = wideAt(z); for (const a of around(LEGS, (v) => v)) { const p = (w, at, turn = 0) => [Math.cos(a + turn) * w * 1.1, at, Math.sin(a + turn) * w * 1.1]; legs.push({ at: p(r, y), to: p(s, z), thick: 0.011 }); if (n > 3) legs.push({ at: p(r, y), to: p(s, z, (Math.PI * 2) / LEGS), thick: 0.005 }); } }
  }
  parts.push(many(BEAM(), leg, legs), many(BOX(), home, around(16, (a, n) => ({ at: [Math.cos(a) * 0.66, HIGH + 0.02, Math.sin(a) * 0.66], turn: [0, -a, 0], size: [0.13, 0.05 + 0.05 * (n % 3), 0.05] }))));
  const flow = new THREE.ShaderMaterial({ ...ADDED, side: THREE.DoubleSide, uniforms: all, vertexShader: "varying vec3 n, p, o; void main() { o = position; vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; n = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: `varying vec3 n, p, o; uniform vec3 eye, tint; uniform float much, built, seconds; ${NOISE} void main() { if (built < 1.) discard; float up = (o.y - 1.) / 2.6, a = atan(o.z, o.x), core = pow(abs(dot(normalize(n), normalize(eye - p))), 1.5); vec3 q = vec3(cos(a + o.y * 2.) * 1.3, o.y * 1.6 - seconds * .16, sin(a + o.y * 2.) * 1.3); float s = cloudy(q * vec3(2.4, 1., 2.4) + cloudy(q * 1.7, 3), 5), line = smoothstep(.3, .75, s); vec3 c = mix(vec3(1.5, .95, .5), vec3(1.2, .38, .1), up) * (.35 + 1.5 * line); gl_FragColor = vec4(c * core * (1.15 - .75 * up) * smoothstep(1.02, .8, up) * .62 * much, 0.); }` });
  const tube = [], many_ = 60; for (let n = 0; n <= many_; n += 1) { const t = n / many_; tube.push(new THREE.Vector2(0.13 + 0.2 * Math.exp(-t * 9) + 0.045 * Math.sin(t * 17), 0.93 + t * 2.68)); } const streams = [1, 0.55].map((s) => { const g = new THREE.LatheGeometry(tube, 64); g.scale(s, 1, s); return plain(g, flow); });
  parts.push(...streams, lights(all, around(8, (a) => ({ at: [Math.cos(a) * 0.66, HIGH + 0.11, Math.sin(a) * 0.66], size: 0.07, tint: [1, 0.72, 0.42], when: 0.2 }))));
  return workOf(all, [HEART(), leant(parts, 0.42, 0, -0.72)], {});
};
