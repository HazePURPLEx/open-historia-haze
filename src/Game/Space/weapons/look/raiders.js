/*! Open Historia — pirates' craft, seen from far off © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What the superweapons that guard are seen to fire at (acts.js), and the swarm that a Rookery sends at them.
import * as THREE from "three";
import { ADDED, BOX, hull, lights, plain, shared, workOf } from "../../works/real/kit.js";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";

export const createRaider = () => {
  const all = shared(), paint = hull(all, { paint: [0.2, 0.15, 0.13], plates: 14, seams: 0.8, lamps: 1.5, grow: "0." }), body = new THREE.ConeGeometry(0.22, 1.7, 5); body.scale(1, 1, 0.55); body.rotateZ(Math.PI / 2); const parts = [plain(body, paint)];
  for (const [x, y, z, a, b, c] of [[0.45, 0, 0.26, 0.7, 0.07, 0.24], [0.45, 0, -0.26, 0.7, 0.07, 0.24], [0.6, 0.12, 0, 0.45, 0.16, 0.1], [0.82, 0, 0, 0.2, 0.24, 0.34]]) { const g = BOX(); g.scale(a, b, c); g.translate(x, y, z); parts.push(plain(g, paint)); }
  parts.push(lights(all, [{ at: [0.97, 0, 0.1], size: 0.5, tint: [1, 0.5, 0.25] }, { at: [0.97, 0, -0.1], size: 0.5, tint: [1, 0.5, 0.25] }])); return workOf(all, parts);
};
// A few hundred craft out of its flanks to round `to`: `far` 0 in the hangar, 1 all about the place they are sent to.
export const createSwarm = (many = 900) => {
  const dice = sameDice(37), g = new THREE.InstancedBufferGeometry(), flat = new THREE.PlaneGeometry(2, 2), one = [], from = []; for (let n = 0; n < many; n += 1) { one.push(dice() * 6.2832, dice(), 0.35 + 0.65 * dice(), dice() * 6.2832); from.push(-1.2 + 2.2 * dice(), 0, (dice() < 0.5 ? -1 : 1) * 0.3); }
  g.index = flat.index; g.setAttribute("position", flat.attributes.position); g.setAttribute("one", new THREE.InstancedBufferAttribute(new Float32Array(one), 4)); g.setAttribute("start", new THREE.InstancedBufferAttribute(new Float32Array(from), 3)); g.instanceCount = many;
  const own = { to: { value: new THREE.Vector3() }, eye: { value: new THREE.Vector3() }, far: { value: 0 }, seconds: { value: 0 }, much: { value: 1 } };
  const mesh = plain(g, new THREE.ShaderMaterial({ ...ADDED, side: THREE.DoubleSide, uniforms: own, vertexShader: `attribute vec4 one; attribute vec3 start; uniform vec3 to, eye; uniform float far, seconds; varying vec2 q; varying float seen; vec3 at(float s, float f) { float k = clamp(f * 1.7 - one.y * .7, 0., 1.), e = k * k * (3. - 2. * k), a = one.x + s * (.7 + one.z), r = .28 + .4 * one.z; float lean = one.w, tip = fract(one.w * 7.) * 2. - 1.; vec3 u = vec3(cos(lean), 0., sin(lean)), w_ = normalize(vec3(-sin(lean) * tip, 1. - abs(tip) * .8, cos(lean) * tip)), round_ = (cos(a) * u + sin(a) * w_) * r, out_ = start + vec3(0., sin(one.w) * .16, sign(start.z) * (.5 + .4 * one.z)) * sin(k * 3.14159); return mix(out_, to + round_, e); }
    void main() { q = position.xy; float k0 = clamp(far * 1.7 - one.y * .7, 0., 1.); seen = smoothstep(0., .04, k0); float k = length(modelMatrix[0].xyz); vec3 A = (modelMatrix * vec4(at(seconds, far), 1.)).xyz, B = (modelMatrix * vec4(at(seconds - .06, far - .008), 1.)).xyz, along = A - B, side = normalize(cross(along, eye - A) + 1e-7); gl_Position = projectionMatrix * viewMatrix * vec4(mix(B, A, q.y * .5 + .5) + side * q.x * .0034 * k, 1.); }`,
    fragmentShader: "varying vec2 q; varying float seen; uniform float much; void main() { float d = 1. - abs(q.x), t = q.y * .5 + .5; gl_FragColor = vec4((vec3(.42, .66, 1.) * t * t * .8 + vec3(1., .96, .9) * smoothstep(.7, 1., t) * 1.2) * d * seen * much, 0.); }" }));
  return { mesh, set: ({ to, far, seconds, eye, much }) => { own.to.value.copy(to); own.far.value = far; own.seconds.value = seconds; own.eye.value.copy(eye); own.much.value = much; mesh.visible = far > 0 && much > 0.003; } };
};
