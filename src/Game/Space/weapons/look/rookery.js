/*! Open Historia — the carrier as long as a country © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It lies along x, its bow to the right, about 3.6 long. Two dark hulls lie one over the other, and the slot between them is one hangar from stern to bow; flocks of small craft come and go.
import * as THREE from "three";
import { BOX, hull, lights, many, plain, shared, workOf } from "../../works/real/kit.js";
import { comesLater, createTowers } from "./body.js";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { clutter, sweep } from "./plates.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z), Z = V(0, 0, 1), FLOCKS = 40, EACH = 260;
const DARK = { paint: [0.075, 0.1, 0.145], rough: 0.36, metal: 0.55, seams: 0.8, glows: [0.01, 0.014, 0.021] }, EDGE = { paint: [0.62, 0.7, 0.8], rough: 0.32, metal: 0.45, seams: 0.4, glows: [0.2, 0.24, 0.31] }, WORKS = { paint: [0.09, 0.095, 0.105], rough: 0.42, metal: 0.65, seams: 0.8 };
// Half its width and how thick a hull is, from the stern (0) to the bow (1).
const half = (t) => 0.03 + 0.42 * (t < 0.2 ? 0.62 + 0.38 * (t / 0.2) : t < 0.45 ? 1 : ((1 - t) / 0.55) ** 0.92), thick = (t) => 0.012 + 0.17 * Math.min(1, t * 9 + 0.35) * ((1 - t) / 0.8 > 1 ? 1 : ((1 - t) / 0.8) ** 0.8), at = (t) => -1.7 + 3.5 * t;
// One hull: flat towards the slot, a broad raised back, sharp along its edge. `one`: 1 the upper, -1 the lower. `much`, `up`, `rise`: how broad, how high over it.
const slab = (one, from, to, much, up, rise, gap, steps = 90) => {
  const rows = []; for (let n = 0; n <= steps; n += 1) { const t = from + ((to - from) * n) / steps, whole = from === 0 && to === 1, end = whole ? 1 : Math.min(1, n / 4, (steps - n) / 9), w = half(t) * much * (0.7 + 0.3 * end), h = thick(t) * rise * end, y = gap + thick(t) * up; rows.push([[-w, y], [-w * 0.52, y + h], [w * 0.52, y + h], [w, y], [w * 0.94, y - 0.012], [-w * 0.94, y - 0.012]].map(([z, v]) => V(at(t), one * v, z))); }
  const out = [], tri = (...all) => { if (one < 0) all.reverse(); all.forEach((v) => out.push(v.x, v.y, v.z)); }; for (let n = 0; n < steps; n += 1) for (let k = 0; k < 6; k += 1) { const a = rows[n][k], b = rows[n][(k + 1) % 6], c = rows[n + 1][k], d = rows[n + 1][(k + 1) % 6]; tri(a, b, c, b, d, c); }
  for (let k = 1; k < 5; k += 1) { tri(rows[0][0], rows[0][k + 1], rows[0][k]); tri(rows[steps][0], rows[steps][k], rows[steps][k + 1]); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(out), 3)); g.computeVertexNormals(); return g;
};
// The hangar between the hulls: deep bays one beside another behind its open side, light far in at the back, craft hanging dark before it.
const BAYS = `if (abs(m.y) < .8) { float px = length(fwidth(o)); vec2 grid_ = vec2(19., 1.), q_ = vec2(o.x * grid_.x, o.y / .11 + .5), id_ = floor(vec2(q_.x, 0.)); vec2 in_ = vec2(fract(q_.x), q_.y) - .5, look_ = (eye - p).xy / max(.25, abs((eye - p).z)), deep_ = in_ - clamp(look_ * vec2(.3, .1), -.3, .3); float back_ = smoothstep(.5, .1, abs(deep_.x)) * smoothstep(.5, .05, abs(deep_.y)), wall_ = smoothstep(.43 - px * 19., .47, abs(in_.x)), warm_ = dice(vec3(id_, 6.)), rack_ = smoothstep(.1, .06, abs(fract(deep_.y * 4.) - .5) * .5) * step(.35, dice(vec3(floor(deep_.x * 11.), floor(deep_.y * 4.) + id_.x * 7., 2.))); c = paint * .4; own += mix(vec3(1., .52, .18), vec3(1., .72, .42), warm_) * (.2 + 1.25 * back_) * (1. - wall_) * (1. - .7 * rack_ * smoothstep(.02, .006, px)) * (.45 + .55 * step(.14, warm_)); }`;

export const createRookery = ({ metres = 0 } = {}) => comesLater((order) => {
  const all = shared(metres), dice = sameDice(71), parts = [], lamps = [], dark = [], light = [], metal = (what, more = {}) => hull(all, { grow: "0.", ...what, ...more, more: `c = paint * (1. + (tone - .5) * .16 + (small - .5) * .12 * fine + (dust - .5) * .22) * (1. - .55 * shut); ${more.more || ""}` });
  const big = metal(DARK, { plates: 6, lamps: 0.12 }), fine = metal(DARK, { plates: 17, lamps: 0.5, paint: [0.1, 0.13, 0.185] }), edge = metal(EDGE, { plates: 9 }), works = metal(WORKS, { plates: 34, lamps: 2 }), hangar = metal(WORKS, { plates: 20, more: BAYS });
  for (const one of [1, -1]) {
    const gap = 0.055; parts.push(plain(slab(one, 0, 1, one > 0 ? 1 : 0.88, 0, one > 0 ? 1 : 0.8, gap), big), plain(slab(one, 0.05, 0.4, 0.5, one > 0 ? 0.96 : 0.76, 0.34, gap), fine), plain(slab(one, 0.43, 0.74, 0.44, one > 0 ? 0.96 : 0.76, 0.26, gap), fine));
    for (const side of [-1, 1]) { const line = sweep((t) => V(at(t), one * (gap - 0.004), side * half(t) * (one > 0 ? 1 : 0.88)), () => Z, () => 0.011, () => 0.011, 120, 0.3); parts.push(plain(line.shape, edge)); }
    const back = sweep((t) => V(at(0.04 + 0.7 * t), one * (gap + thick(0.04 + 0.7 * t) * (one > 0 ? 1 : 0.8)), 0), () => Z, (t) => half(0.04 + 0.7 * t) * 0.9, () => 0.006, 80, 0.3); clutter(back, dice, 260, 0.016, light, true);
  }
  // The hangar's own body, set back from the hulls' edges all the way to the bow.
  { const n = 90, line = []; for (let k = 0; k <= n; k += 1) line.push([at((k / n) * 0.93), half((k / n) * 0.93) * 0.8]); const s = new THREE.Shape([...line.map(([x, z]) => new THREE.Vector2(x, z)), ...line.reverse().map(([x, z]) => new THREE.Vector2(x, -z))]), g = new THREE.ExtrudeGeometry(s, { depth: 0.11, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, -0.055, 0); parts.push(plain(g, hangar)); }
  // Piers between the hulls, so that the slot has a measure, and the bridge: a low fin near the stern.
  for (let n = 0; n < 13; n += 1) for (const side of [-1, 1]) { const t = 0.03 + n * 0.066; dark.push({ at: [at(t), 0, side * half(t) * 0.86], size: [0.018, 0.115, 0.05] }); }
  const fin = new THREE.ExtrudeGeometry(new THREE.Shape([[-1.42, 0], [-1.3, 0.13], [-1.08, 0.13], [-0.72, 0]].map(([x, y]) => new THREE.Vector2(x, y))), { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.02, bevelSegments: 1 }); fin.translate(0, 0.268, -0.015); parts.push(plain(fin, fine)); lamps.push({ at: [-1.3, 0.415, 0], size: 0.045, tint: [1, 0.35, 0.22] }); for (let n = 0; n < 7; n += 1) lamps.push({ at: [-1.06 + n * 0.02, 0.385 - n * 0.006, 0.036], size: 0.012, tint: [1, 0.8, 0.55] });
  parts.push(many(BOX(), works, dark), many(BOX(), fine, light));
  // Its engines: flat slots across the stern of both hulls.
  for (const one of [1, -1]) for (let n = 0; n < 4; n += 1) { const z = (n - 1.5) * 0.105, y = one * 0.095, g = new THREE.BoxGeometry(0.1, 0.05, 0.092); g.translate(-1.72, y, z); parts.push(plain(g, works)); const f = new THREE.PlaneGeometry(0.076, 0.03); f.rotateY(-Math.PI / 2); f.translate(-1.772, y, z); parts.push(plain(f, new THREE.MeshBasicMaterial({ color: 0xcfe4ff }))); lamps.push({ at: [-1.79, y, z], size: 0.16, tint: [0.45, 0.68, 1] }); }
  // The flocks: each goes its own long round out of a flank and back, its craft one behind another and a little apart.
  const g = new THREE.InstancedBufferGeometry(), shape = new THREE.PlaneGeometry(2, 2); g.index = shape.index; g.setAttribute("position", shape.attributes.position); const round = [], craft = [];
  for (let f = 0; f < FLOCKS; f += 1) { const side = f % 2 ? 1 : -1, x = -1.35 + 2.3 * dice(), y = 0, out = 0.3 + 0.8 * dice() ** 1.4, long = 0.35 + 0.7 * dice(), lift = (dice() - 0.42) * 1.3, turn = dice(), pace = 0.02 + 0.02 * dice(); for (let n = 0; n < EACH; n += 1) { round.push(x, y, side * (half((x + 1.7) / 3.5) * 0.85), long * (dice() < 0.03 ? -1 : 1)); craft.push(out * (0.88 + 0.24 * dice()), lift + (dice() - 0.5) * 0.16, turn + 0.2 * dice() ** 0.8, pace); } }
  g.setAttribute("round_", new THREE.InstancedBufferAttribute(new Float32Array(round), 4)); g.setAttribute("craft_", new THREE.InstancedBufferAttribute(new Float32Array(craft), 4)); g.instanceCount = FLOCKS * EACH;
  parts.push(plain(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, side: THREE.DoubleSide, uniforms: all,
    vertexShader: `attribute vec4 round_, craft_; uniform float seconds; uniform vec3 eye; varying vec2 q; varying float glow; vec3 way(float t) { float a = t * 6.28318; return vec3(round_.x + round_.w * sin(a) * (1. - .35 * cos(a)), round_.y + craft_.y * (1. - cos(a)) * .32, round_.z + sign(round_.z) * craft_.x * (1. - cos(a)) * .5); }
      void main() { float t = fract(craft_.z + seconds * craft_.w); vec3 a = (modelMatrix * vec4(way(t), 1.)).xyz, b = (modelMatrix * vec4(way(t - .0026), 1.)).xyz, along = a - b; float k = length(modelMatrix[0].xyz); q = position.xy; vec3 side = normalize(cross(along, eye - a)); vec3 at = mix(b, a, position.y * .5 + .5) + side * position.x * .0026 * k; glow = smoothstep(0., .06, t) * smoothstep(1., .94, t); gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.); }`,
    fragmentShader: "varying vec2 q; varying float glow; uniform float much; void main() { float d = 1. - abs(q.x), t = q.y * .5 + .5; gl_FragColor = vec4((vec3(.42, .66, 1.) * t * t * .7 + vec3(1., .96, .9) * smoothstep(.72, 1., t) * 1.1) * d * glow * much, 0.); }" })));
  // Gun towers along both flanks, over and under, their barrels to the side.
  const towers = []; for (const one of [1, -1]) for (const side of [-1, 1]) for (let n = 0; n < 7; n += 1) { const t = 0.14 + n * 0.105; towers.push({ at: [at(t), one * (0.055 + thick(t) * (one > 0 ? 1 : 0.8) * 0.8), side * half(t) * 0.6], way: [0, one, 0], spin: side * one * 1.25, size: 0.115 }); }
  const stood = createTowers(all, towers, { order }); parts.push(stood.group, lights(all, lamps)); return { work: workOf(all, parts), later: [stood] };
});
