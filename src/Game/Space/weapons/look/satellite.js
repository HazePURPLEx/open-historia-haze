/*! Open Historia — the satellite whose beam breaks worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It lies along y, between 1.85 and 6.2, and its beam goes down from the core at `CORE`. Four blades hold on at the two ends, two and two; shut, they lie together
// round the core as one long splinter, and `open` (0 to 1) turns them away from it.
import * as THREE from "three";
import { ADDED, BOX, lights, many, NOISE, plain, SEEN } from "../../works/real/kit.js";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { bases, clutter, ended, made, sweep } from "./plates.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z), X = V(1, 0, 0), Z = V(0, 0, 1), CORE = 4.05, WIDE = 0.31, FIRE = [1, 0.42, 0.1];
const DARK = { paint: [0.075, 0.1, 0.145], rough: 0.34, metal: 0.55, seams: 0.8, glows: [0.026, 0.036, 0.055] }, EDGE = { paint: [0.62, 0.7, 0.8], rough: 0.32, metal: 0.45, seams: 0.4, glows: [0.5, 0.58, 0.7] }, WORKS = { paint: [0.09, 0.095, 0.105], rough: 0.42, metal: 0.65, seams: 0.8 }, STEEL = { paint: [0.27, 0.285, 0.31], rough: 0.3, metal: 0.75, seams: 0.6 };
// How half a blade's width, and its thickness, go from its point (0) to its broad end (1).
const half = (t) => 0.012 + WIDE * (t < 0.82 ? (t / 0.82) ** 0.9 : 1 - ((t - 0.82) / 0.18) * 0.5), thick = (t) => 0.012 + 0.105 * Math.sin(Math.min(1, t * 1.25) * 1.57) * (t > 0.86 ? 1 - ((t - 0.86) / 0.14) * 0.72 : 1);

// A slab with a flat back and a raised middle, its faces flat and its edges sharp. `from`, `to`: which part of the blade; `much`: how broad; `up`: how high over it.
const slab = (long, from, to, much, up, rise, steps = 60) => {
  const rows = []; for (let n = 0; n <= steps; n += 1) { const t = from + ((to - from) * n) / steps, end = from > 0 || to < 1 ? Math.min(1, n / 5, (steps - n) / 5) : 1, w = half(t) * much * (0.75 + 0.25 * end), h = thick(t) * rise * end, y = t * long, low = thick(t) * up; rows.push([[-w, low], [-w * 0.46, low + h], [w * 0.46, low + h], [w, low], [w * 0.8, low - h * 0.3], [-w * 0.8, low - h * 0.3]].map(([x, z]) => V(x, y, z))); }
  const out = [], tri = (...all) => all.forEach((v) => out.push(v.x, v.y, v.z)); for (let n = 0; n < steps; n += 1) for (let k = 0; k < 6; k += 1) { const a = rows[n][k], b = rows[n][(k + 1) % 6], c = rows[n + 1][k], d = rows[n + 1][(k + 1) % 6]; tri(a, b, c, b, d, c); }
  for (let k = 1; k < 5; k += 1) { tri(rows[0][0], rows[0][k + 1], rows[0][k]); tri(rows[steps][0], rows[steps][k], rows[steps][k + 1]); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(out), 3)); g.computeVertexNormals(); return g;
};
const beam = (all, own, from, to, wide, end) => plain(new THREE.PlaneGeometry(2, 1, 1, 60), new THREE.ShaderMaterial({ ...ADDED, side: THREE.DoubleSide, uniforms: { ...all, ...own }, vertexShader: `uniform vec3 eye; varying vec2 q; varying float y_; void main() { float t = .5 - position.y; y_ = mix(${from.toFixed(3)}, ${to.toFixed(3)}, t); vec4 w = modelMatrix * vec4(0., y_, 0., 1.); vec3 way = normalize(mat3(modelMatrix) * vec3(0., 1., 0.)), side = normalize(cross(way, eye - w.xyz)); q = vec2(position.x, t); w.xyz += side * position.x * mix(${wide.toFixed(3)}, ${end.toFixed(3)}, t) * 4. * length(modelMatrix[0].xyz); gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `varying vec2 q; varying float y_; uniform float seconds, ringing, much; ${NOISE} void main() { float d = abs(q.x) * 4., n = cloudy(vec3(q.x * 3., y_ * 2.5 + seconds * 5., seconds), 3); float heart = smoothstep(.5, .08, d), haze = exp(-d * 1.05) * (.5 + .5 * n) * smoothstep(4., 1.8, d); gl_FragColor = vec4((vec3(1., .9, .66) * heart * 1.15 + vec3(1., .33, .05) * haze * 1.7) * ringing * much, 0.); }` }));

// `reach`: how far it is from its fore end to the ground, in its own lengths. `set` takes `open` (0 shut, 1 open), `rings` (how strongly the beam burns) and `charge` (how bright the core is).
// (`metres`: for somebody who flies up to it, how long one of its lengths really is. All its faces have decks, hatches and lit windows then (kit.js hull), and thousands of blocks stand on them.)
export const LONG = 4.35;
export const createSatellite = ({ reach = 13, metres = 0 } = {}) => {
  const { all, own } = bases(metres), near = metres > 0, dice = sameDice(41), parts = [], blades = [], core = { charge: { value: 0 }, core: { value: V(0, 0, 0) }, scale: { value: 1 } };
  const metal = (what) => { const m = made(all, { ...own, ...core }, { ...what, more: "vec3 way_ = (core - p) / scale; float off_ = length(way_); own += (c + .02) * vec3(1., .4, .1) * charge * max(0., dot(f, way_ / off_) * .85 + .15) * 1.7 / (.06 + off_ * off_);" }); m.fragmentShader = `uniform float charge, scale; uniform vec3 core; ${m.fragmentShader}`; return m; };
  const dark = metal({ ...DARK, plates: 7, lamps: 0.25 }), fine = metal({ ...DARK, paint: [0.1, 0.13, 0.185], plates: 16, lamps: 0.5 }), edge = metal({ ...EDGE, plates: 9 }), works = metal({ ...WORKS, plates: 30, lamps: 2 }), steel = metal({ ...STEEL, plates: 26 });
  // The blades. (Each in a frame of its own: y from its point to its broad end, z outwards.)
  for (const fore of [true, false]) for (const one of [-1, 1]) {
    const long = fore ? 2.36 : 2.3, g = new THREE.Group(), list = [], blocks = [], add = (shape, of) => list.push(plain(shape, of));
    add(slab(long, 0, 1, 1, 0, 1), dark); add(slab(long, 0.3, 0.62, 0.42, 0.98, 0.3), fine); add(slab(long, 0.66, 0.9, 0.44, 0.9, 0.42), fine);
    for (const side of [-1, 1]) { const line = sweep((t) => V(side * half(t), t * long, thick(t) * 0.02), () => X, (t) => 0.018 + 0.016 * t, (t) => 0.02 + 0.014 * t, 90, 0.3); add(line.shape, edge); }
    const rib = sweep((t) => V(0, (0.16 + 0.76 * t) * long, -thick(0.16 + 0.76 * t) * 0.3 - 0.02), () => X, (t) => 0.03 + 0.2 * Math.sin(t * 3.1), () => 0.05, 60, 0.3); add(rib.shape, works); clutter(rib, dice, 260, 0.024, blocks); list.push(many(BOX(), works, blocks));
    if (near) {
      const stands = [], pick = sameDice((fore ? 71 : 83) + one);
      // (Streets of them down its middle, fewer on the slopes at both sides; here and there a tower.)
      for (let n = 0; n < 2600; n += 1) { const t = 0.08 + 0.9 * pick() ** 0.8, w = half(t), top = thick(t), slope = pick() < 0.42, side = pick() < 0.5 ? -1 : 1, x = slope ? side * w * (0.5 + 0.44 * pick()) : (pick() * 2 - 1) * w * 0.44, z = slope ? top * (1 - (Math.abs(x) / w - 0.46) / 0.54) : top, tall = pick() ** 9, big = Math.min(w * 0.3, 0.006 + 0.034 * pick() ** 3); stands.push({ at: [x, t * long, z + 0.002], turn: [0, slope ? side * Math.atan2(top, w * 0.54) : 0, 0], size: [big * (0.5 + pick()), big * (0.7 + 2.2 * pick()), 0.008 + big * 0.7 * pick() + 0.075 * tall] }); }
      list.push(many(BOX(), fine, stands));
      const small = []; for (let n = 0; n < 46; n += 1) { const t = 0.1 + 0.88 * (n / 45); for (const side of [-1, 1]) small.push({ at: [side * half(t) * 1.02, t * long, 0.004], size: n % 5 ? 0.0075 : 0.016, tint: n % 5 ? [1, 0.8, 0.55] : [1, 0.16, 0.08] }); } list.push(lights(all, small));
    }
    const lamps = [{ at: [0, 0.02, 0.02], size: 0.07, tint: [1, 0.35, 0.2] }]; for (const side of [-1, 1]) lamps.push({ at: [side * half(0.82), 0.82 * long, 0.03], size: 0.05, tint: [1, 0.8, 0.55] }); list.push(lights(all, lamps));
    g.add(...list); parts.push(g); blades.push({ g, fore, one });
  }
  // What the blades hold on to: a thin frame along its length, with the core in a cage at its middle.
  const spine = sweep((t) => V(0, 4.42 + 1.62 * t, 0), () => X, (t) => 0.13 - 0.08 * t, (t) => 0.13 - 0.08 * t, 60, 0.3), blocks = []; parts.push(plain(spine.shape, works)); clutter(spine, dice, 420, 0.026, blocks);
  const bars = []; for (let n = 0; n < 4; n += 1) { const a = Math.PI / 4 + (n * Math.PI) / 2, x = Math.cos(a), z = Math.sin(a), bar = sweep((t) => V(x * (0.05 + 0.165 * Math.sin(Math.min(1, t * 1.22) * 1.57)), 1.98 + 2.5 * t, z * (0.05 + 0.165 * Math.sin(Math.min(1, t * 1.22) * 1.57)) * 0.6), () => Z, () => 0.02, () => 0.026, 60, 0.3); bars.push(bar); parts.push(plain(bar.shape, steel)); }
  for (const [y, r] of [[2.3, 0.07], [2.75, 0.11], [3.2, 0.15], [3.62, 0.18], [4.46, 0.19]]) { const g = new THREE.TorusGeometry(r, 0.018, 8, 48); g.scale(1, 0.8, 1); g.rotateX(Math.PI / 2); g.translate(0, y, 0); parts.push(plain(g, steel)); }
  parts.push(many(BOX(), works, blocks));
  // The core: a ball of fire, and the light it gives.
  const ball = plain(new THREE.SphereGeometry(0.15, 48, 32), new THREE.ShaderMaterial({ transparent: true, uniforms: { ...all, ...core }, vertexShader: "varying vec3 o, n, p; void main() { o = position * 7.; n = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }", fragmentShader: `varying vec3 o, n, p; uniform vec3 eye; uniform float charge, seconds, much; ${NOISE} ${SEEN} void main() { float a = cloudy(o * 2.2 + seconds * .3, 5), v = max(0., dot(normalize(n), normalize(eye - p))); vec3 c = mix(vec3(1.5, .42, .06), vec3(3.2, 2.5, 1.5), smoothstep(.15, .8, v + (a - .5) * .5)); gl_FragColor = vec4(seenAs(c * (.02 + 1.05 * charge)), much); }` })); ball.position.y = CORE; parts.push(ball);
  const charged = { ...all, much: core.charge }; parts.push(lights(charged, [{ at: [0, CORE, 0], size: 1.25, tint: FIRE }]), beam(all, own, CORE - 0.1, 2.85 - reach, 0.055, 0.13));
  const work = ended(all, own, parts), set = work.set, spot = V(0, 0, 0), turn = new THREE.Quaternion();
  work.set = ({ open = 0, charge = 0, ...more }) => {
    for (const { g, fore, one } of blades) { const y = fore ? 1.88 : 6.18, away = open * (fore ? 0.4 : 0.37) + 0.075; g.scale.set(1, fore ? 1 : -1, one); g.position.set(0, y - (fore ? open * 0.1 : -open * 0.1), one * ((fore ? 0.03 : 0.055) + 0.08 * open)); g.rotation.x = one * away * (fore ? 1 : -1); }
    if (more.facing) turn.copy(more.facing); core.charge.value = charge; core.scale.value = more.size ?? 1; core.core.value.copy(spot.set(0, CORE, 0).applyQuaternion(turn).multiplyScalar(more.size ?? 1)).add(V(more.x || 0, more.y || 0, more.z || 0)); set(more);
  }; return work;
};
