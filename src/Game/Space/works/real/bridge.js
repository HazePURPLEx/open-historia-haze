/*! Open Historia — the Long Bridge, as it would look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Great gates one behind the other, each a city in the round, with something like still water standing in it; and a thread of light through the middle of them all.
import * as THREE from "three";
import { ADDED, BOX, hull, lights, many, NOISE, OVER, plain, shared, VERTEX, workOf } from "./kit.js";

// Each: x, y, z and size. (Each is made less than the one before it, for the reason told in lanterns.js.)
const GATES = Array.from({ length: 6 }, (_, n) => { const on = 1 - 0.58 ** n; return [-0.72 + 1.85 * on, -0.12 + 0.5 * on + 0.12 * on * on, 0.3 - 2.3 * on, 0.66 * 0.58 ** n]; });
const around = (many_, take) => Array.from({ length: many_ }, (_, n) => take((n / many_) * Math.PI * 2, n));

export const createBridge = () => {
  const all = shared(), grow = "atan(o.x, -o.y) / 6.2832 + .5", steel = hull(all, { paint: [0.32, 0.335, 0.36], rough: 0.5, metal: 0.5, plates: 26, lamps: 14, grow }), pale = hull(all, { paint: [0.46, 0.46, 0.45], rough: 0.45, metal: 0.4, plates: 34, lamps: 26, grow }), hot = hull(all, { paint: [0.2, 0.3, 0.4], glows: [0.35, 0.8, 1.35], seams: 0.3, grow }), parts = [];
  const rim = new THREE.LatheGeometry([[0.86, -0.05], [0.92, -0.085], [1.0, -0.07], [1.03, -0.03], [1.03, 0.03], [1.0, 0.07], [0.92, 0.085], [0.86, 0.05], [0.86, -0.05]].map(([r, y]) => new THREE.Vector2(r, y)), 160); rim.rotateX(Math.PI / 2);
  const lip = new THREE.TorusGeometry(0.858, 0.008, 8, 160), edge = new THREE.TorusGeometry(1.045, 0.01, 8, 160), water = new THREE.CircleGeometry(0.86, 96);
  const sea = new THREE.ShaderMaterial({ ...OVER, side: THREE.DoubleSide, depthWrite: false, uniforms: all, vertexShader: VERTEX, fragmentShader: `varying vec3 o, p, n, m; uniform vec3 eye; uniform float much, built, seconds; ${NOISE} void main() { if (built < 1.) discard; float r = length(o.xy) / .86, a = atan(o.y, o.x); vec3 q = vec3(o.xy * 3.4, seconds * .05); float w = cloudy(q + 1.6 * vec3(cloudy(q * 1.3 + 4., 4), cloudy(q * 1.3 + 11., 4), 0.), 6), line = pow(1. - abs(w * 2. - 1.), 9.), wall = pow(r, 7.), mid = exp(-r * 6.); vec3 c = vec3(.006, .02, .034) + vec3(.06, .17, .25) * line * (.2 + .6 * r) + vec3(.26, .6, .85) * wall * .75 * (.6 + .8 * w) + vec3(.6, .85, 1.) * mid * .55; float solid = .55 + .3 * wall; gl_FragColor = vec4((1. - exp(-c * 1.5)) * much, solid * much); }` });
  for (const [n, [x, y, z, size]] of [...GATES.entries()].reverse()) {
    const next = GATES[n + 1], g = new THREE.Group(), blocks = []; g.position.set(x, y, z); g.scale.setScalar(size); if (next) g.lookAt(new THREE.Vector3(x * 2 - next[0], y * 2 - next[1], z * 2 - next[2])); else g.rotation.y = -0.23;
    for (const a of around(72, (v) => v)) { const k = Math.round(a * 11.459), big = k % 9 === 0; blocks.push({ at: [Math.cos(a) * 1.03, Math.sin(a) * 1.03, 0], turn: [0, 0, a], size: big ? [0.1, 0.05, 0.12] : [0.02 + 0.012 * (k % 3), 0.06, 0.06] }, { at: [Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0.088], turn: [0, 0, a], size: big ? [0.1, 0.03, 0.025] : [0.05, 0.02, 0.012] }); }
    for (const a of around(4, (v) => v + 0.39)) blocks.push({ at: [Math.cos(a) * 1.2, Math.sin(a) * 1.2, 0], turn: [0, 0, a], size: [0.34, 0.018, 0.03] });
    g.add(plain(water.clone(), sea), plain(rim.clone(), steel), many(BOX(), pale, blocks), plain(lip.clone(), hot), plain(edge.clone(), pale), lights(all, [...around(4, (a) => ({ at: [Math.cos(a + 0.39) * 1.38, Math.sin(a + 0.39) * 1.38, 0], size: 0.09, tint: [1, 0.72, 0.42], when: 1 })), ...around(8, (a) => ({ at: [Math.cos(a) * 1.13, Math.sin(a) * 1.13, 0.08], size: 0.05, tint: [0.7, 0.88, 1.1], when: 0.7 }))])); parts.push(g);
  }
  // The thread: from in front of the first to the last of them.
  const path = new THREE.CatmullRomCurve3([new THREE.Vector3(-2.1, -0.5, 2), ...GATES.map(([x, y, z]) => new THREE.Vector3(x, y, z))]), thread = new THREE.ShaderMaterial({ ...ADDED, depthWrite: false, uniforms: all, vertexShader: "varying vec2 w; varying vec3 n, p; void main() { w = uv; vec4 at = modelMatrix * vec4(position, 1.); p = at.xyz; n = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * at; }", fragmentShader: "varying vec2 w; varying vec3 n, p; uniform vec3 eye; uniform float much, built, seconds; void main() { if (built < 1.) discard; float a = pow(max(0., dot(normalize(n), normalize(eye - p))), 5.), run = pow(.5 + .5 * sin(w.x * 90. - seconds * 1.1), 6.); gl_FragColor = vec4(vec3(.5, .82, 1.15) * a * (.5 + .9 * run) * smoothstep(0., .1, w.x) * much, 0.); }" });
  parts.push(plain(new THREE.TubeGeometry(path, 260, 0.007, 8), thread));
  return workOf(all, parts, {});
};
