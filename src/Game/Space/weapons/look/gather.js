/*! Open Historia — the light a Sunderer gathers before it fires, and what runs down its beam © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Streaks of light drawn in to its core from all round its open bow, lightning from the two halves to the core, and thin rings that run down close round the beam. In the weapon's own frame (satellite.js): it points along -y.
import * as THREE from "three";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { ADDED, NOISE, plain } from "../../works/real/kit.js";

const DRAWN = 620, ARCS = 16, RINGS = 5;
const copies = (flat, many, rows) => { const g = new THREE.InstancedBufferGeometry(); g.index = flat.index; g.setAttribute("position", flat.attributes.position); for (const [name, size, of] of rows) g.setAttribute(name, new THREE.InstancedBufferAttribute(Float32Array.from(Array.from({ length: many }, (_, n) => of(n)).flat()), size)); g.instanceCount = many; return g; };
// A ribbon turned to him, between two points of its own line.
const RIBBON = "vec4 ribbon(vec3 a, vec3 b, vec3 at, float side, float wide) { vec4 w = modelMatrix * vec4(at, 1.); vec3 way = mat3(modelMatrix) * (b - a), off = normalize(cross(way, eye - w.xyz) + 1e-6); w.xyz += off * side * max(wide * length(modelMatrix[0].xyz), length(eye - w.xyz) * .0006); return projectionMatrix * viewMatrix * w; }";

/** `all`, `own`: as in plates.js `bases`; `gathers`: { value } how strongly it draws light in; `core`: how high its core is, `bow`: where the beam leaves it, `ends`: { value } where the beam ends. */
export const createGather = (all, own, { gathers, core, bow, ends }) => {
  const dice = sameDice(77), uniforms = { ...all, ...own, gathers, ends }, strip = new THREE.PlaneGeometry(2, 1, 1, 6), long = new THREE.PlaneGeometry(2, 1, 1, 26);
  const drawn = plain(copies(strip, DRAWN, [["way", 3, () => { const a = dice() * 6.2832, y = 0.25 - 1.25 * dice(), r = Math.sqrt(Math.max(0, 1 - Math.min(1, y * y))); return [Math.cos(a) * r, Math.max(-1, y), Math.sin(a) * r]; }], ["much_", 4, () => [dice(), 0.9 + 3.4 * dice() ** 1.6, 0.35 + 0.4 * dice(), dice()]]]), new THREE.ShaderMaterial({ ...ADDED, side: THREE.DoubleSide, uniforms, vertexShader: `attribute vec3 way; attribute vec4 much_; uniform vec3 eye; uniform float seconds; varying vec2 q; varying float shows; ${RIBBON}
      vec3 there(float t) { float r = much_.y * pow(1. - t, 1.7) + .1, a = 2.6 * t * t; vec3 v = way * r; v.xz = mat2(cos(a), sin(a), -sin(a), cos(a)) * v.xz; return v + vec3(0., ${core.toFixed(3)}, 0.); }
      void main() { float t = fract(much_.x + seconds * much_.z), back = max(0., t - (.03 + .09 * t)), at = mix(t, back, position.y + .5); q = vec2(position.x, position.y + .5); shows = smoothstep(0., .25, t) * smoothstep(1., .93, t) * (.35 + .9 * t); gl_Position = ribbon(there(back), there(t + .004), there(at), position.x, .0045 + .006 * much_.w); }`,
    fragmentShader: "varying vec2 q; varying float shows; uniform float gathers, much; void main() { float x = 1. - abs(q.x), l = x * x * pow(1. - q.y, 1.5); gl_FragColor = vec4(mix(vec3(.08, .42, 1.), vec3(.8, .95, 1.), l * l) * l * shows * 1.7 * gathers * much, 0.); }" }));
  // (Each one comes and goes softly and wanders as it does: nothing blinks.)
  const arcs = plain(copies(long, ARCS, [["from", 3, (n) => [(n % 2 ? 1 : -1) * (0.42 + 0.1 * dice()), core - 0.25 - 1.55 * dice(), (dice() - 0.5) * 0.5]], ["much_", 3, () => [dice() * 9, 0.6 + 0.8 * dice(), dice()]]]), new THREE.ShaderMaterial({ ...ADDED, side: THREE.DoubleSide, uniforms, vertexShader: `attribute vec3 from, much_; uniform vec3 eye; uniform float seconds; varying vec2 q; varying float shows; ${NOISE} ${RIBBON}
      vec3 there(float t) { vec3 to = vec3(0., mix(from.y, ${core.toFixed(3)}, .72), 0.), v = mix(from, to, t); float free = sin(t * 3.1416), s = seconds * 2.2; for (int n = 0; n < 3; n++) { float k = 5. * pow(2.3, float(n)); v += (vec3(wave(vec3(t * k, s, much_.x)), wave(vec3(t * k, s, much_.x + 20.)), wave(vec3(t * k, s, much_.x + 40.))) - .5) * free * .42 * pow(.5, float(n)); } return v; }
      void main() { float t = position.y + .5, turn = seconds * much_.y + much_.x; q = vec2(position.x, t); shows = pow(max(0., sin(turn * 3.1416)), 3.); gl_Position = ribbon(there(max(0., t - .03)), there(min(1., t + .03)), there(t), position.x, .034); }`,
    fragmentShader: "varying vec2 q; varying float shows; uniform float gathers, much; void main() { float d = abs(q.x); gl_FragColor = vec4((vec3(.85, .96, 1.) * exp(-d * d * 190.) * 1.8 + vec3(.06, .36, 1.) * exp(-d * 5.) * smoothstep(1., .5, d) * .55) * shows * gathers * much, 0.); }" }));
  const flat = new THREE.PlaneGeometry(2, 2); flat.rotateX(-Math.PI / 2);
  const rings = plain(copies(flat, RINGS, [["at", 1, (n) => [n / RINGS]]]), new THREE.ShaderMaterial({ ...ADDED, side: THREE.DoubleSide, uniforms, vertexShader: `attribute float at; uniform float seconds, ends; varying vec2 q; varying float t; void main() { t = fract(at + seconds * .8); q = position.xz; float r = .135 + .035 * t; gl_Position = projectionMatrix * modelViewMatrix * vec4(position.x * r, mix(${bow.toFixed(3)}, ends, t), position.z * r, 1.); }`,
    fragmentShader: "varying vec2 q; varying float t; uniform float ringing, much; void main() { float d = length(q); if (d > 1.) discard; float a = exp(-pow((d - .84) / .06, 2.)); gl_FragColor = vec4(mix(vec3(.6, .85, 1.), vec3(.06, .36, 1.), t) * a * smoothstep(0., .06, t) * pow(1. - t, 1.4) * .4 * min(1.4, ringing) * much, 0.); }" }));
  return [drawn, arcs, rings];
};
