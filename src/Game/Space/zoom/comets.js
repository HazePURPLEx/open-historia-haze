/*! Open Historia — comets on the one map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Three real ones go round the Sun, each where it is on the day of the game (their paths: Wikipedia, read 27 December 2026), and one to three made-up ones
// round most other stars. A comet is a small dark thing far out; as it swings past its star it grows a tail, always away from the star, and loses it again.
// Seen only: nothing in the game asks for them.
import * as THREE from "three";
import { sameDice } from "../../../runtime/space/age/galaxyShape.js";
import { seedOf } from "../../../runtime/space/age/madeGround.js";
import { NOISE } from "../works/real/kit.js";
import { outOf, smooth } from "./levels.js";

const RAD = Math.PI / 180, TAU = Math.PI * 2, dayOf = (date) => Date.parse(`${date}T00:00:00Z`) / 864e5;
// `a`: half its path's length, in AU; `e`: how long drawn; `years`: one time round; `last`: a day it was nearest; `node`, `peri`, `lean`: how the path lies.
const REAL = [
  { key: "encke", name: "Comet Encke", a: 2.218, e: 0.84711, years: 3.304, last: "2023-10-22", node: 334.01, peri: 187.28, lean: 11.34 },
  { key: "67p", name: "Comet 67P", a: 3.457, e: 0.64989, years: 6.43, last: "2021-11-02", node: 36.33, peri: 22.15, lean: 3.87 },
  { key: "halley", name: "Halley's Comet", a: 17.737, e: 0.96658, years: 75.47, last: "1986-02-09", node: 59.396, peri: 112.05, lean: 161.96 },
];
const spotAt = (one, real) => { const r = (one.a * (1 - one.e * one.e)) / (1 + one.e * Math.cos(real)), u = one.peri * RAD + real, x = r * Math.cos(u), y = r * Math.sin(u) * Math.cos(one.lean * RAD), out = outOf(r), turn = Math.atan2(y, x) + one.node * RAD; return { r, x: out * Math.cos(turn), y: out * Math.sin(turn) }; };
const kept = new Map();
export const cometsOf = (star) => {
  if (star.sun) return REAL; if (star.hole) return []; if (kept.has(star.key)) return kept.get(star.key);
  const dice = sameDice(seedOf(star.key) + 401), many = dice() < 0.2 ? 0 : 1 + Math.floor(dice() * 2.6), all = Array.from({ length: many }, (_, n) => { const near = 0.45 + dice() * 1.1, e = 0.62 + dice() * 0.24, a = near / (1 - e); return { key: `${star.key}:c${n}`, name: "", a, e, years: a ** 1.5, last: `20${10 + Math.floor(dice() * 9)}-0${1 + Math.floor(dice() * 9)}-11`, node: dice() * 360, peri: dice() * 360, lean: dice() * 20 }; });
  if (kept.size > 200) kept.clear(); kept.set(star.key, all); return all;
};
// Where one is on a day, from its star, in light years as the map draws them; `r` how far off it really is, in AU; `tail` 0 to 1.
export const cometAt = (one, date) => {
  let mean = (((dayOf(date) - dayOf(one.last)) / (one.years * 365.25)) % 1) * TAU; if (mean > Math.PI) mean -= TAU; else if (mean < -Math.PI) mean += TAU; let E = mean + one.e * Math.sin(mean);
  for (let n = 0; n < 30; n += 1) E -= (E - one.e * Math.sin(E) - mean) / (1 - one.e * Math.cos(E)); const real = 2 * Math.atan2(Math.sqrt(1 + one.e) * Math.sin(E / 2), Math.sqrt(1 - one.e) * Math.cos(E / 2)), at = spotAt(one, real);
  return { ...at, tail: smooth(3.6, 1.1, at.r) };
};
export const pathOf = (one) => Array.from({ length: 241 }, (_, n) => spotAt(one, ((n - 120) / 120) * Math.PI));

const ADDS = { transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
// Its tail: a straight thin one of gas, blue, blown out by the star; and a broad one of dust, the colour of sunlight, that bends behind it on its way.
const TAIL = `precision highp float; varying vec2 q; uniform float much, seconds, seed, bend, tail, small; ${NOISE}
  void main() {
    float d = length(q * vec2(1., .5)), x = q.x, y = q.y; float along = clamp(x, 0., 1.), end = pow(1. - along, 1.7) * smoothstep(-.012, .03, x);
    float wide = .012 + .075 * along, gas = exp(-pow(y / wide, 2.)) * end, rays = .4 + 1.1 * wave(vec3(x * 5. - seconds * .10, y / (wide + .02) * 3.2, seed)) * wave(vec3(x * 1.6 - seconds * .05, y / (wide + .02) * 8., seed + 4.));
    float mid = bend * along * along * .42, broad = .02 + .23 * along, off = (y - mid) / broad, dust = exp(-off * off * 1.6) * pow(1. - along, 1.35) * smoothstep(-.012, .04, x) * (.72 + .5 * wave(vec3(x * 3., off * 5., seed + 9.)));
    vec3 c = (vec3(.32, .62, 1.) * gas * rays * .95 + vec3(1., .86, .64) * dust * .62) * tail; float head = d / small; c += (vec3(.62, .95, .84) * exp(-head * 1.15) * .55 + vec3(1.) * exp(-head * head * 9.) * 1.3) * (.25 + .75 * tail);
    c *= smoothstep(1., .8, abs(y) / .5) * smoothstep(-.1, -.05, x); c = 1. - exp(-c * 1.5); if (max(c.r, max(c.g, c.b)) < .003) discard; gl_FragColor = vec4(c * much, 1.);
  }`;
export const createComets = (order) => {
  const group = new THREE.Group(), flat = new THREE.PlaneGeometry(1.1, 1); flat.translate(0.45, 0, 0); let all = [], day = "";
  const line = new THREE.ShaderMaterial({ ...ADDS, uniforms: { much: { value: 0 } }, vertexShader: "void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "uniform float much; void main() { gl_FragColor = vec4(vec3(.42, .66, .78) * much, 1.); }" });
  const clear = () => { for (const { mesh, way } of all) { group.remove(mesh, way); mesh.material.dispose(); way.geometry.dispose(); } all = []; };
  return {
    group,
    build: (star, date) => { clear(); day = date; all = cometsOf(star).map((one, n) => { const m = new THREE.ShaderMaterial({ ...ADDS, uniforms: { much: { value: 1 }, seconds: { value: 0 }, seed: { value: n * 13.7 }, bend: { value: n % 2 ? 1 : -1 }, tail: { value: 0 }, small: { value: 0.02 } }, vertexShader: "varying vec2 q; void main() { q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: TAIL }), mesh = new THREE.Mesh(flat, m), way = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pathOf(one).slice(0, -1).map(({ x, y }) => new THREE.Vector3(x, y, 0))), line); mesh.renderOrder = order; way.renderOrder = order - 1; mesh.frustumCulled = way.frustumCulled = false; group.add(mesh, way); return { one, mesh, way, m, at: cometAt(one, date) }; }); },
    on: (date) => { if (date === day) return; day = date; for (const it of all) it.at = cometAt(it.one, date); },
    // `star`: { x, y } from the middle of the view, in how far off he is, as `far` is in light years. `dot`: one point of the picture there.
    draw: ({ star, far, much, lines, dot, seconds }) => {
      group.visible = much > 0.003 || lines > 0.003; if (!group.visible) return; line.uniforms.much.value = lines * 0.1;
      for (const { mesh, way, m, at } of all) { const long = (0.0035 + 0.0115 * at.tail) / far; way.position.set(star.x, star.y, 0); way.scale.setScalar(1 / far); mesh.position.set(star.x + at.x / far, star.y + at.y / far, 0); mesh.rotation.z = Math.atan2(at.y, at.x); mesh.scale.setScalar(long); m.uniforms.much.value = much; m.uniforms.seconds.value = seconds; m.uniforms.tail.value = at.tail; m.uniforms.small.value = Math.max(0.011 * (0.5 + 0.5 * at.tail), (dot * 1.7) / long); }
    },
    // The names of the real ones, while they have a tail: [{ name, x, y }], from their star.
    names: () => all.filter(({ one, at }) => one.name && at.tail > 0.15).map(({ one, at }) => ({ name: one.name, x: at.x, y: at.y })),
    clear, dispose: () => { clear(); flat.dispose(); line.dispose(); },
  };
};
