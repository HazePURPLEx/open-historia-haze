/*! Open Historia — the Lighthouse, as it would look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A spindle with neither ground nor top, as tall as a world: fluted plates, three wheels where its keepers live, and a cage of posts at its head with the lamp in
// it, whose two beams go slowly round.
import * as THREE from "three";
import { ADDED, BEAM, hull, lights, many, NOISE, plain, shared, workOf } from "./kit.js";

const TALL = [[-1, 0.004], [-0.93, 0.022], [-0.72, 0.04], [-0.5, 0.062], [-0.2, 0.088], [0.05, 0.094], [0.3, 0.074], [0.5, 0.05], [0.58, 0.044], [0.6, 0.075], [0.625, 0.08], [0.635, 0.03]], LAMP = 0.735;
const wide = (y) => { for (let n = 1; n < TALL.length; n += 1) if (y <= TALL[n][0]) { const [a, r] = TALL[n - 1], [b, s] = TALL[n]; return r + ((s - r) * (y - a)) / (b - a); } return 0.03; };
const round = (many_, take) => Array.from({ length: many_ }, (_, n) => take((n / many_) * Math.PI * 2, n));

export const createTower = () => {
  const all = shared(), steel = hull(all, { paint: [0.5, 0.52, 0.55], rough: 0.42, metal: 0.55, plates: 24, lamps: 9 }), dark = hull(all, { paint: [0.2, 0.21, 0.23], rough: 0.55, metal: 0.5, plates: 30, seams: 0.3 }), home = hull(all, { paint: [0.56, 0.55, 0.52], rough: 0.5, metal: 0.4, plates: 34, lamps: 22 });
  const parts = [plain(new THREE.LatheGeometry(TALL.flatMap(([y, r], n) => { const next = TALL[n + 1]; return next ? Array.from({ length: 5 }, (_, k) => new THREE.Vector2(r + ((next[1] - r) * k) / 5, y + ((next[0] - y) * k) / 5)) : [new THREE.Vector2(r, y)]; }), 56), steel)];
  // Ribs up its sides, and rings of plate round them.
  const fins = []; for (let y = -0.9; y < 0.54; y += 0.12) fins.push(...round(12, (a) => { const p = (at) => [Math.cos(a) * wide(at) * 1.06, at, Math.sin(a) * wide(at) * 1.06]; return { at: p(y), to: p(y + 0.12), thick: 0.0055 }; })); parts.push(many(BEAM(), dark, fins));
  for (let y = -0.78; y < 0.55; y += 0.19) { const g = new THREE.TorusGeometry(wide(y) * 1.05, 0.009, 8, 56); g.rotateX(Math.PI / 2); g.translate(0, y, 0); parts.push(plain(g, dark)); }
  const wheels = [[-0.46, 0.2, 0.011], [-0.02, 0.34, 0.014], [0.05, 0.3, 0.007], [0.38, 0.17, 0.01]]; for (const [y, r, thick] of wheels) { const g = new THREE.TorusGeometry(r, thick, 14, 120); g.scale(1, 1, 1.5); g.rotateX(Math.PI / 2); g.translate(0, y, 0); parts.push(plain(g, home)); parts.push(many(BEAM(), dark, round(8, (a) => ({ at: [Math.cos(a) * wide(y), y, Math.sin(a) * wide(y)], to: [Math.cos(a) * r, y, Math.sin(a) * r], thick: thick * 0.3 })))); }
  // The head of it.
  parts.push(many(BEAM(), dark, round(16, (a) => ({ at: [Math.cos(a) * 0.066, 0.625, Math.sin(a) * 0.066], to: [Math.cos(a) * 0.066, 0.85, Math.sin(a) * 0.066], thick: 0.0024 })))); parts.push(plain(new THREE.LatheGeometry([[0.07, 0.85], [0.078, 0.856], [0.076, 0.866], [0.05, 0.878], [0.018, 0.9], [0.009, 0.94], [0.004, 1.06], [0.001, 1.07]].map(([r, y]) => new THREE.Vector2(r, y)), 40), steel));
  const beam = new THREE.ShaderMaterial({ ...ADDED, side: THREE.DoubleSide, uniforms: all, vertexShader: "varying vec2 w; varying vec3 n, p, o; void main() { w = uv; o = position; vec4 at = modelMatrix * vec4(position, 1.); p = at.xyz; n = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * at; }",
    fragmentShader: `varying vec2 w; varying vec3 n, p, o; uniform vec3 eye; uniform float much, built, seconds; ${NOISE} void main() { if (built < 1.) discard; float side = abs(dot(normalize(n), normalize(eye - p))), out_ = 1. - w.y, dust = .55 + .9 * cloudy(o * 2.2 + vec3(seconds * .02, 0., 0.), 4); float a = pow(side, 2.6) * (exp(-out_ * 5.) * 1.05 + .16 * exp(-out_ * 1.6)) * smoothstep(1., .7, out_) * dust; gl_FragColor = vec4(vec3(1., .93, .78) * a * .62 * much, 0.); }` });
  const cones = new THREE.Group(); for (const way of [1, -1]) { const g = new THREE.CylinderGeometry(0.03, 0.62, 6, 192, 12, true); g.translate(0, -3, 0); g.rotateZ((way * Math.PI) / 2); cones.add(plain(g, beam)); } cones.position.y = LAMP; cones.rotation.z = 0.06; parts.push(cones);
  parts.push(lights(all, [{ at: [0, LAMP, 0], size: 0.62, tint: [1.5, 1.35, 1.05], when: 1 }, ...wheels.flatMap(([y, r]) => round(3, (a) => ({ at: [Math.cos(a) * r, y + 0.03, Math.sin(a) * r], size: 0.03, tint: [1, 0.35, 0.22], when: (y + 1) / 2 })))]));
  return workOf(all, parts, { moves: (seconds) => { cones.rotation.y = 0.35 + (seconds / 70) * Math.PI * 2; } });
};
