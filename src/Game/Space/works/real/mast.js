/*! Open Historia — the Voice, as it would look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A mast of silver threads, wide at its foot and one point at its top, each thread straight and all of them leaning, with hoops that hold them; and what is said
// there going out from the point, round after round.
import * as THREE from "three";
import { ADDED, BEAM, hull, lights, many, plain, shared, workOf } from "./kit.js";

const THREADS = 26, STAGES = [[-1, 0.46], [-0.62, 0.3], [-0.24, 0.19], [0.14, 0.115], [0.5, 0.06], [0.8, 0.022]], TOP = 0.98;
const on = (r, a, y) => [r * Math.cos(a), y, r * Math.sin(a)];

export const createMast = () => {
  const all = shared(), silver = hull(all, { paint: [0.78, 0.81, 0.86], rough: 0.3, metal: 0.75, plates: 26, seams: 0.2 }), dark = hull(all, { paint: [0.34, 0.36, 0.4], rough: 0.45, metal: 0.6, plates: 24, lamps: 22, lamp: [0.75, 0.88, 1] }), parts = [], threads = [];
  for (let n = 1; n < STAGES.length; n += 1) { const [y, r] = STAGES[n - 1], [z, s] = STAGES[n], turn = Math.PI / 5; for (let k = 0; k < THREADS; k += 1) { const a = (k / THREADS) * Math.PI * 2; for (const way of [turn, -turn]) threads.push({ at: on(r, a, y), to: on(s, a + way, z), thick: 0.0036 - n * 0.00035 }); } }
  threads.push({ at: [0, 0.8, 0], to: [0, TOP, 0], thick: 0.007 }); for (let k = 0; k < 6; k += 1) threads.push({ at: on(0.022, k, 0.8), to: [0, 0.92, 0], thick: 0.003 }); parts.push(many(BEAM(), silver, threads));
  STAGES.forEach(([y, r], n) => { const g = new THREE.TorusGeometry(r, 0.013 - n * 0.0014, 10, 120); g.scale(1, 1, 1.6); g.rotateX(Math.PI / 2); g.translate(0, y, 0); parts.push(plain(g, dark)); }); for (let y = -0.9; y < 0.7; y += 0.127) { const n = STAGES.findIndex(([at]) => at > y), [a, r] = STAGES[n - 1], [b, s] = STAGES[n], t = (y - a) / (b - a), g = new THREE.TorusGeometry((r + (s - r) * t) * (1 - 0.19 * 4 * t * (1 - t)), 0.0034, 6, 90); g.rotateX(Math.PI / 2); g.translate(0, y, 0); parts.push(plain(g, silver)); }
  // The lift that runs up the middle of it, and the platform at each hoop.
  parts.push(many(BEAM(), dark, [{ at: [0, -1.02, 0], to: [0, 0.8, 0], thick: 0.0075 }, ...STAGES.slice(0, 5).flatMap(([y, r]) => Array.from({ length: 5 }, (_, k) => ({ at: [0, y, 0], to: on(r, k * 1.2566 + y, y), thick: 0.003 })))]));
  const waves = new THREE.ShaderMaterial({ ...ADDED, side: THREE.DoubleSide, depthTest: false, uniforms: all, vertexShader: "varying vec3 o; void main() { o = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: "varying vec3 o; uniform float much, built, seconds; void main() { if (built < 1.) discard; float r = length(o.xz), t = r * 1.9 - seconds * .11, f = fract(t), a = (pow(f, 14.) + .35 * pow(f, 3.)) * smoothstep(1., .97, f); a *= exp(-r * 1.15) * smoothstep(.02, .12, r) * smoothstep(3.1, 2.2, r); gl_FragColor = vec4(vec3(.6, .82, 1.) * a * .5 * much, 0.); }" });
  const flat = new THREE.RingGeometry(0.01, 3.1, 128, 1); flat.rotateX(-Math.PI / 2); flat.translate(0, 0, 0); const plane = plain(flat, waves); plane.position.y = TOP; parts.push(plane);
  parts.push(lights(all, [{ at: [0, TOP, 0], size: 0.34, tint: [1.1, 1.25, 1.45], when: 1 }, ...STAGES.slice(0, 5).flatMap(([y, r], n) => Array.from({ length: 4 }, (_, k) => ({ at: on(r, (k * Math.PI) / 2 + n, y), size: 0.028, tint: [0.7, 0.85, 1], when: (y + 1) / 2 })))], { beats: 0.12 }));
  return workOf(all, parts, {});
};
