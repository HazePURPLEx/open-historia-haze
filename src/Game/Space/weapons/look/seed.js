/*! Open Historia — the Black Seed, as it would look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Three rings one in another, each turning its own way, and held in the middle of them a black hole no larger than a hill, with its light round it.
import * as THREE from "three";
import { BEAM, BOX, hull, lights, many, NOISE, OVER, plain, shared, workOf } from "../../works/real/kit.js";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { clutter, sweep } from "./plates.js";

const FACES = "varying vec2 q; uniform vec3 eye; void main() { q = position.xy / 1.63; float k = length(modelMatrix[0].xyz); vec3 c = modelMatrix[3].xyz, f = normalize(eye - c), r = normalize(cross(vec3(0., 1., 0.), f)), u = cross(f, r); gl_Position = projectionMatrix * viewMatrix * vec4(c + (r * position.x + u * position.y) * k, 1.); }";
// The hole by itself, its dark .092 in half its width.
export const holeOf = (all) => {
  return plain(new THREE.PlaneGeometry(1.5, 1.5), new THREE.ShaderMaterial({ ...OVER, uniforms: all, vertexShader: FACES, fragmentShader: `precision highp float; varying vec2 q; uniform float much, seconds; ${NOISE} void main() { float a = .3, c = cos(a), s = sin(a); vec2 p = vec2(c * q.x + s * q.y, -s * q.x + c * q.y); float r = length(p), R = .092, dark = smoothstep(R + .003, R - .003, r), line = exp(-pow((r - R * 1.07) / .0055, 2.)) * 1.5, over = exp(-pow((r - R * 1.3) / .024, 2.)) * (.55 + .45 * smoothstep(-.05, .1, p.y));
    vec2 d = vec2(p.x, p.y * 6.5); float t = length(d), turn = atan(d.y, d.x), streak = cloudy(vec3(t * 55., cos(turn - seconds * .8 + t * 9.) * 2., sin(turn - seconds * .8 + t * 9.) * 2.), 4), disc = smoothstep(R * 1.25, R * 1.7, t) * smoothstep(.36, .13, t) * (.35 + streak) * (p.y < 0. || t > R * 1.02 ? 1. : 0.), beam = 1. - .55 * p.x / (.05 + r); disc *= mix(1., step(p.y, 0.), dark);
    vec3 hot = mix(vec3(1., .42, .12), vec3(1., .88, .68), smoothstep(.3, .1, t)), l = hot * disc * 1.5 * beam + vec3(1., .85, .62) * (line + over * .55) * (1. - dark) * beam + vec3(1., .6, .3) * .035 / (.06 + r * 2.2) * smoothstep(.46, .2, r) * (1. - dark); l = 1. - exp(-l * 1.5); float cover = max(dark, clamp(disc, 0., 1.) * .8); gl_FragColor = vec4(l * much, cover * much); }` }));
};
export const createSeed = ({ metres = 0 } = {}) => {
  const all = shared(metres), dice = sameDice(83), rings = [], glow = "float near_ = 1. / (1. + 9. * dot(o, o)); own += vec3(1., .72, .42) * near_ * max(0., dot(m, normalize(-o))) * 1.5;";
  const steel = hull(all, { paint: [0.17, 0.175, 0.19], plates: 24, seams: 0.8, lamps: 3, grow: "o.y * .5 + .5", more: glow }), dark = hull(all, { paint: [0.07, 0.07, 0.08], plates: 34, seams: 0.6, grow: "o.y * .5 + .5", more: glow }), brass = hull(all, { paint: [0.5, 0.36, 0.2], plates: 30, seams: 0.7, rough: 0.3, metal: 0.85, grow: "o.y * .5 + .5", more: glow });
  // (Each hangs on two pins in the one outside it: the second turns on x, the third on y.)
  for (const [r, wide, high, count, pin] of [[0.95, 0.085, 0.15, 900, null], [0.75, 0.07, 0.12, 620, [1, 0]], [0.57, 0.055, 0.095, 420, [0, 1]]]) {
    const g = new THREE.Group(), one = sweep((t) => new THREE.Vector3(Math.cos(t * Math.PI * 2) * r, Math.sin(t * Math.PI * 2) * r, 0), () => new THREE.Vector3(0, 0, 1), () => high, () => wide, 150, 0.3), blocks = [], teeth = [], lamps = []; clutter(one, dice, count, 0.03, blocks);
    // Its magnets, all towards the middle.
    for (let n = 0; n < 36; n += 1) { const a = (n / 36) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); teeth.push({ at: [c * (r - wide * 0.6), s * (r - wide * 0.6), 0], turn: [0, 0, a], size: [wide * 0.5, wide * 0.8, high * 0.7] }); if (n % 6 === 1) lamps.push({ at: [c * (r + wide * 0.62), s * (r + wide * 0.62), 0], size: 0.05, tint: n % 12 === 1 ? [1, 0.45, 0.25] : [0.7, 0.88, 1] }); }
    g.add(plain(one.shape, steel), many(BOX(), dark, blocks), many(BOX(), brass, teeth), lights(all, lamps)); if (pin) g.add(many(BEAM(), brass, [-1, 1].map((e) => ({ at: pin.map((v) => v * e * r).concat(0), to: pin.map((v) => v * e * (r + 0.17)).concat(0), thick: 0.024 })))); rings.at(-1)?.add(g); rings.push(g);
  }
  // The hole: a dark ball, the thin bright line of light that goes round it, and the disc of what falls in, seen over and under it as well.
  const hole = holeOf(all);
  // (`spin`: how much further its rings have turned than time alone turns them; `held`: the hole is still in it.)
  let more_ = 0, held_ = true; const work = workOf(all, [rings[0], hole], { moves: (seconds, built) => { hole.visible = built >= 1 && held_; rings[0].rotation.set(1.05, 0.3, 0.1); rings[1].rotation.x = 0.95 + seconds * 0.04 + more_; rings[2].rotation.y = 0.9 - seconds * 0.07 - more_ * 1.4; } }), { set } = work;
  work.set = ({ spin = 0, held = true, ...more }) => { more_ = spin; held_ = held; set(more); }; return work;
};
