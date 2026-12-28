/*! Open Historia — comets on the one map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Three real ones go round the Sun (their paths: Wikipedia, read 27 December 2026), and one to three made-up ones round most other stars. When he comes to the
// star each is where it is on the day of the game, and from there it goes on along its path while he looks, far faster than life, or he would never see it move.
// A comet is a small dark thing far out; as it swings past its star it grows a tail, always away from the star, and loses it again.
// Seen only: nothing in the game asks for them.
import * as THREE from "three";
import { sameDice } from "../../../runtime/space/age/galaxyShape.js";
import { seedOf } from "../../../runtime/space/age/madeGround.js";
import { NOISE } from "../works/real/kit.js";
import { C, outOf, S, smooth } from "./levels.js";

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
const tailAt = (r) => smooth(3.6, 1.1, r);
// Where one is on a day, from its star, in light years as the map draws them; `r` how far off it really is, in AU; `tail` 0 to 1.
export const cometAt = (one, date) => {
  let mean = (((dayOf(date) - dayOf(one.last)) / (one.years * 365.25)) % 1) * TAU; if (mean > Math.PI) mean -= TAU; else if (mean < -Math.PI) mean += TAU; let E = mean + one.e * Math.sin(mean);
  for (let n = 0; n < 30; n += 1) E -= (E - one.e * Math.sin(E) - mean) / (1 - one.e * Math.cos(E)); const real = 2 * Math.atan2(Math.sqrt(1 + one.e) * Math.sin(E / 2), Math.sqrt(1 - one.e) * Math.cos(E / 2)), at = spotAt(one, real);
  return { ...at, real, tail: tailAt(at.r) };
};
const PARTS = 480; export const pathOf = (one) => Array.from({ length: PARTS + 1 }, (_, n) => spotAt(one, ((n * 2) / PARTS - 1) * Math.PI));
// Its way while he looks: `on(real, seconds)` is where it has come to from there. So fast in the picture that he sees it go, light years of the map a second, and
// two and a half times that close to its star.
const PACE = 0.0008;
export const wayOf = (one) => {
  const path = pathOf(one), when = [0]; for (let n = 1; n <= PARTS; n += 1) { const a = path[n - 1], b = path[n]; when.push(when[n - 1] + Math.hypot(b.x - a.x, b.y - a.y) / (PACE * (1 + 1.5 * tailAt((a.r + b.r) / 2)))); } const round = when[PARTS];
  const at = (t) => { t = ((t % round) + round) % round; let a = 0, b = PARTS; while (b - a > 1) { const mid = (a + b) >> 1; if (when[mid] <= t) a = mid; else b = mid; } const part = (t - when[a]) / (when[b] - when[a]), p = path[a], q = path[b], mix = (k) => p[k] + (q[k] - p[k]) * part, r = mix("r"); return { r, x: mix("x"), y: mix("y"), dx: q.x - p.x, dy: q.y - p.y, tail: tailAt(r) }; };
  return { round, on: (real, seconds) => { const n = ((real / Math.PI + 1) / 2) * PARTS, a = Math.min(PARTS - 1, Math.max(0, Math.floor(n))); return at(when[a] + (when[a + 1] - when[a]) * (n - a) + seconds); } };
};

const ADDS = { transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
// Its tail: a straight thin one of gas, blue, blown out by the star; and a broad one of dust, the colour of sunlight, that bends behind it on its way.
const TAIL = `precision highp float; varying vec2 q; uniform float much, seconds, seed, bend, tail, small, fore; ${NOISE}
  void main() {
    float d = length(q * vec2(max(fore, .35), 1.)), x = q.x, y = q.y; float along = clamp(x, 0., 1.), end = pow(1. - along, 1.7) * smoothstep(-.012, .03, x);
    float wide = .012 + .075 * along, gas = exp(-pow(y / wide, 2.)) * end, rays = .4 + 1.1 * wave(vec3(x * 5. - seconds * .10, y / (wide + .02) * 3.2, seed)) * wave(vec3(x * 1.6 - seconds * .05, y / (wide + .02) * 8., seed + 4.));
    float mid = bend * along * along * .42, broad = .02 + .23 * along, off = (y - mid) / broad, dust = exp(-off * off * 1.6) * pow(1. - along, 1.35) * smoothstep(-.012, .04, x) * (.72 + .5 * wave(vec3(x * 3., off * 5., seed + 9.)));
    vec3 c = (vec3(.32, .62, 1.) * gas * rays * .95 + vec3(1., .86, .64) * dust * .62) * tail; float head = d / small; c += (vec3(.62, .95, .84) * exp(-head * 1.15) * .55 + vec3(1.) * exp(-head * head * 9.) * 1.3) * (.25 + .75 * tail);
    c *= smoothstep(1., .8, abs(y) / .5) * smoothstep(-.1, -.05, x); c = 1. - exp(-c * 1.5); if (max(c.r, max(c.g, c.b)) < .003) discard; gl_FragColor = vec4(c * much, 1.);
  }`;
export const createComets = (order) => {
  const group = new THREE.Group(), flat = new THREE.PlaneGeometry(1.1, 1); flat.translate(0.45, 0, 0); let all = [], day = "", since = null; const eye = new THREE.Vector3(), away = new THREE.Vector3(), side = new THREE.Vector3();
  const line = new THREE.ShaderMaterial({ ...ADDS, uniforms: { much: { value: 0 } }, vertexShader: "void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "uniform float much; void main() { gl_FragColor = vec4(vec3(.42, .66, .78) * much, 1.); }" });
  const clear = () => { for (const { mesh, way } of all) { group.remove(mesh, way); mesh.material.dispose(); way.geometry.dispose(); } all = []; };
  return {
    group,
    build: (star, date) => { clear(); day = date; all = cometsOf(star).map((one, n) => { const m = new THREE.ShaderMaterial({ ...ADDS, uniforms: { much: { value: 1 }, seconds: { value: 0 }, seed: { value: n * 13.7 }, bend: { value: 1 }, tail: { value: 0 }, small: { value: 0.02 }, fore: { value: 1 }, side: { value: new THREE.Vector3() }, away: { value: new THREE.Vector3() } }, vertexShader: "varying vec2 q; uniform vec3 side, away; void main() { q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(away * q.x + side * q.y, 1.); }", fragmentShader: TAIL }), mesh = new THREE.Mesh(flat, m), way = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pathOf(one).slice(0, -1).map(({ x, y }) => new THREE.Vector3(x, y, 0))), line); mesh.renderOrder = order; way.renderOrder = order - 1; mesh.frustumCulled = way.frustumCulled = false; group.add(mesh, way); const at = cometAt(one, date); return { one, mesh, way, m, at, real: at.real, goes: wayOf(one) }; }); since = null; },
    on: (date) => { if (date === day) return; day = date; for (const it of all) { it.at = cometAt(it.one, date); it.real = it.at.real; } since = null; },
    // `star`: { x, y } from the middle of the view, in how far off he is, as `far` is in light years. `dot`: one point of the picture there.
    draw: ({ star, far, much, lines, dot, seconds }) => {
      group.visible = much > 0.003 || lines > 0.003; if (!group.visible) return; line.uniforms.much.value = lines * 0.1;
      if (since === null) since = seconds;
      for (const it of all) {
        const { mesh, way, m } = it, at = it.at = it.goes.on(it.real, seconds - since), long = (0.0035 + 0.0115 * at.tail) / far, out = Math.hypot(at.x, at.y) || 1; way.position.set(star.x, star.y, 0); way.scale.setScalar(1 / far); mesh.position.set(star.x + at.x / far, star.y + at.y / far, 0); mesh.scale.setScalar(long);
        // (A tail is round, so its broad side is to him from wherever he looks; and the dust in it hangs back behind the way the comet goes.)
        eye.set(-mesh.position.x, -S - mesh.position.y, C).normalize(); away.set(at.x / out, at.y / out, 0); side.crossVectors(eye, away); const fore = side.length(); side.normalize(); const { uniforms: u } = m; u.away.value.copy(away); u.side.value.copy(side); u.fore.value = fore; u.bend.value = side.x * at.dx + side.y * at.dy > 0 ? -1 : 1;
        u.much.value = much; u.seconds.value = seconds; u.tail.value = at.tail; u.small.value = Math.max(0.011 * (0.5 + 0.5 * at.tail), (dot * 1.7) / long);
      }
    },
    // The names of the real ones, while they have a tail: [{ name, x, y }], from their star.
    names: () => all.filter(({ one, at }) => one.name && at.tail > 0.15).map(({ one, at }) => ({ name: one.name, x: at.x, y: at.y })),
    clear, dispose: () => { clear(); flat.dispose(); line.dispose(); },
  };
};
