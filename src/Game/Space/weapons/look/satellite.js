/*! Open Historia — the great ship whose beam breaks worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It lies along y, its bow at 1.85 and its stern at 6.2, and its beam goes down from the core at `CORE`. Its hull is a found one (../bodies.js, body.js): the bow is two halves, and `open` (0 to 1)
// slides them apart from what lies between them, a long cage of rings with the core at its upper end.
import * as THREE from "three";
import { ADDED, BOX, lights, many, NOISE, plain, SEEN } from "../../works/real/kit.js";
import { BODIES } from "../bodies.js";
import { comesLater, createBody } from "./body.js";
import { bases, ended, made, sweep } from "./plates.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z), Z = V(0, 0, 1), CORE = BODIES.sunderer.core[1], FIRE = [1, 0.42, 0.1];
const STEEL = { paint: [0.1, 0.105, 0.12], rough: 0.32, metal: 0.6, seams: 0.8 };
const beam = (all, own, from, to, wide, end) => plain(new THREE.PlaneGeometry(2, 1, 1, 60), new THREE.ShaderMaterial({ ...ADDED, side: THREE.DoubleSide, uniforms: { ...all, ...own }, vertexShader: `uniform vec3 eye; varying vec2 q; varying float y_; void main() { float t = .5 - position.y; y_ = mix(${from.toFixed(3)}, ${to.toFixed(3)}, t); vec4 w = modelMatrix * vec4(0., y_, 0., 1.); vec3 way = normalize(mat3(modelMatrix) * vec3(0., 1., 0.)), side = normalize(cross(way, eye - w.xyz)); q = vec2(position.x, t); w.xyz += side * position.x * mix(${wide.toFixed(3)}, ${end.toFixed(3)}, t) * 4. * length(modelMatrix[0].xyz); gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `varying vec2 q; varying float y_; uniform float seconds, ringing, much; ${NOISE} void main() { float d = abs(q.x) * 4., n = cloudy(vec3(q.x * 3., y_ * 2.5 + seconds * 5., seconds), 3); float heart = smoothstep(.5, .08, d), haze = exp(-d * 1.05) * (.5 + .5 * n) * smoothstep(4., 1.8, d); gl_FragColor = vec4((vec3(1., .9, .66) * heart * 1.15 + vec3(1., .33, .05) * haze * 1.7) * ringing * much, 0.); }` }));

// `reach`: how far it is from its fore end to the ground, in its own lengths. `set` takes `open` (0 shut, 1 open), `rings` (how strongly the beam burns) and `charge` (how bright the core is).
// (`metres`: for somebody who flies up to it, how long one of its lengths really is. Its hull has decks and lit windows then.)
export const LONG = BODIES.sunderer.long;
export const createSatellite = ({ reach = 13, metres = 0 } = {}) => comesLater((order) => {
  const { all, own } = bases(metres), parts = [], core = { charge: { value: 0 }, core: { value: V(0, 0, 0) }, scale: { value: 1 } };
  const LIT = "vec3 way_ = (core - p) / scale; float off_ = length(way_); own += (c + .02) * vec3(1., .4, .1) * charge * max(0., dot(f, way_ / off_) * .85 + .15) * 1.7 / (.06 + off_ * off_);", KNOWS = "uniform float charge, scale; uniform vec3 core;";
  const steel = made(all, { ...own, ...core }, { ...STEEL, plates: 26, more: LIT }); steel.fragmentShader = `${KNOWS} ${steel.fragmentShader}`;
  const body = createBody("sunderer", all, { metres, more: LIT, head: KNOWS, uniforms: core, order }); parts.push(body.group);
  // The cage between its two halves. (Shut, it is inside them.)
  const cage = new THREE.Group(); parts.push(cage);
  for (let n = 0; n < 4; n += 1) { const a = Math.PI / 4 + (n * Math.PI) / 2, x = Math.cos(a), z = Math.sin(a), bar = sweep((t) => V(x * (0.05 + 0.165 * Math.sin(Math.min(1, t * 1.22) * 1.57)), 1.98 + 2.5 * t, z * (0.05 + 0.165 * Math.sin(Math.min(1, t * 1.22) * 1.57)) * 0.6), () => Z, () => 0.05, () => 0.06, 60, 0.3); cage.add(plain(bar.shape, steel)); }
  // (Each hoop is a round of heavy blocks, large and small by turns, on a thin ring.)
  const blocks = []; for (const [y, r] of [[2.3, 0.07], [2.75, 0.11], [3.2, 0.15], [3.62, 0.18], [4.46, 0.19]]) { const g = new THREE.TorusGeometry(r, 0.016, 8, 48); g.scale(1, 0.8, 1); g.rotateX(Math.PI / 2); g.translate(0, y, 0); cage.add(plain(g, steel)); const count = 10 + Math.round(r * 40); for (let n = 0; n < count; n += 1) { const a = (n / count) * Math.PI * 2, big = n % 2 ? 0.7 : 1; blocks.push({ at: [Math.cos(a) * r, y, Math.sin(a) * r * 0.8], turn: [0, -a, 0], size: [0.055 * big, 0.085 * big, ((Math.PI * 2 * r) / count) * 0.82] }, { at: [Math.cos(a) * (r + 0.03), y + (n % 2 ? 0.03 : -0.02), Math.sin(a) * (r + 0.03) * 0.8], turn: [0, -a, 0], size: [0.02, 0.03, 0.02] }); } }
  cage.add(many(BOX(), steel, blocks));
  // The core: a ball of fire, and the light it gives.
  const ball = plain(new THREE.SphereGeometry(0.15, 48, 32), new THREE.ShaderMaterial({ transparent: true, uniforms: { ...all, ...core }, vertexShader: "varying vec3 o, n, p; void main() { o = position * 7.; n = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }", fragmentShader: `varying vec3 o, n, p; uniform vec3 eye; uniform float charge, seconds, much; ${NOISE} ${SEEN} void main() { float a = cloudy(o * 2.2 + seconds * .3, 5), v = max(0., dot(normalize(n), normalize(eye - p))); vec3 c = mix(vec3(1.5, .42, .06), vec3(3.2, 2.5, 1.5), smoothstep(.15, .8, v + (a - .5) * .5)); gl_FragColor = vec4(seenAs(c * (.02 + 1.05 * charge)), much); }` })); ball.position.y = CORE; parts.push(ball);
  const charged = { ...all, much: core.charge }; parts.push(lights(charged, [{ at: [0, CORE, 0], size: 1.25, tint: FIRE }]), beam(all, own, CORE - 0.1, 2.85 - reach, 0.055, 0.13));
  const work = ended(all, own, parts), { set } = work, spot = V(0, 0, 0), turn = new THREE.Quaternion();
  work.set = ({ open = 0, charge = 0, ...more }) => {
    body.open(open); cage.visible = open > 0.02;
    if (more.facing) turn.copy(more.facing); core.charge.value = charge; core.scale.value = more.size ?? 1; core.core.value.copy(spot.set(0, CORE, 0).applyQuaternion(turn).multiplyScalar(more.size ?? 1)).add(V(more.x || 0, more.y || 0, more.z || 0)); set(more);
  };
  return { work, later: [body] };
});
