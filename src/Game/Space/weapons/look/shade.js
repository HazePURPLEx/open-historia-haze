/*! Open Historia — the shade that brings the Long Winter © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A sheet as wide as a world, one in size, that lies across z: its star is behind it (-z) and the world it darkens in front (+z). Sixteen black sails lie one over another like the leaves of a shutter,
// each with a girder along its edge, round an armoured hub (forge.js). They come out of the hub turning. `spread` in `set`: 0 folded round its hub, 1 open.
import * as THREE from "three";
import { lights, NOISE, OVER, plain, SEEN, shared, workOf } from "../../works/real/kit.js";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { armour } from "../../made/ships/armour.js";
import { shadowed } from "../../made/ships/ownShade.js";
import { forge, IS } from "../../made/ships/forge.js";
import { watched } from "./plates.js";

const SAILS = 16, WIDE = ((Math.PI * 2) / SAILS) * 1.42, TWIST = 0.95, IN = 0.1, STEPS = 40, METRE = 1 / 26000;

// One sail, cut along its length: how far across (0 to 1), how far beside that and above it, which way its face looks (across, out), and what it is (0 film, 1 girder, 2 rib).
const sail = () => {
  const strips = [], box = (u, wide, high, is) => strips.push([[u, -wide, high, 0, 1, is], [u, wide, high, 0, 1, is]], [[u, wide, high, 1, 0, is], [u, wide, -high, 1, 0, is]], [[u, wide, -high, 0, -1, is], [u, -wide, -high, 0, -1, is]], [[u, -wide, -high, -1, 0, is], [u, -wide, high, -1, 0, is]]);
  for (let n = 0; n < 8; n += 1) strips.push([[n / 8, 0, 0, 0, 1, 0], [(n + 1) / 8, 0, 0, 0, 1, 0]]); box(1, 0.0046, 0.008, 1); box(0.68, 0.0022, 0.0045, 2); box(0.34, 0.0022, 0.0045, 2);
  const how = [], face = [], index = []; for (const [a, b] of strips) { const from = how.length / 4; for (let n = 0; n <= STEPS; n += 1) for (const [u, off, z, nt, nz, is] of [a, b]) { how.push(n / STEPS, u, off, z); face.push(nt, nz, is); } for (let n = 0; n < STEPS; n += 1) { const k = from + n * 2; index.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array((how.length / 4) * 3), 3)); g.setAttribute("how", new THREE.BufferAttribute(new Float32Array(how), 4)); g.setAttribute("face", new THREE.BufferAttribute(new Float32Array(face), 3)); g.setIndex(index);
  g.setAttribute("which", new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: SAILS }, (_, n) => n)), 1)); g.instanceCount = SAILS; return g;
};

// The hub: a drum of armour in steps, twelve stays that run out over the sails, and a spire to the world and one to the star.
let body = null;
const hub = () => {
  const F = forge({ metre: METRE, dice: sameDice(17), closed: true }), SIDES = 24, ring = (r, z) => Array.from({ length: SIDES }, (_, n) => { const a = ((n + 0.5) / SIDES) * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r, z]; });
  const cuts = [[0.03, 0.098], [0.062, 0.09], [0.07, 0.062], [0.112, 0.054], [0.128, 0.03], [0.142, 0.024], [0.142, -0.018], [0.118, -0.03], [0.072, -0.044], [0.06, -0.08], [0.03, -0.088]], sorts = [{ size: 260, what: { machines: 0.4 } }, { size: 320, is: IS.works, what: { panes: 0.5 } }, { size: 420, city: 0.4, high: [8, 26] }, { size: 300, what: { panes: 0.4 } }, { size: 300, is: IS.works }, { size: 420, city: 0.6, what: { panes: 0.5 } }, { size: 420 }, { size: 420, city: 0.3 }, { size: 300, is: IS.works }, { size: 260 }];
  for (let n = 1; n < cuts.length; n += 1) F.loft([ring(...cuts[n - 1]), ring(...cuts[n])], Array(SIDES).fill(sorts[n - 1]), [null, null]);
  F.clad([-0.03, -0.03, 0.097], [0.03, -0.03, 0.097], [0.03, 0.03, 0.097], [-0.03, 0.03, 0.097], { size: 200, out: [0, 0, 1], what: { machines: 0.5 } });
  for (let n = 0; n < 12; n += 1) { const a = ((n + 0.5) / 12) * Math.PI * 2, X = [Math.cos(a), Math.sin(a)], Y = [-X[1], X[0]], put = (r, off, z) => [X[0] * r + Y[0] * off, X[1] * r + Y[1] * off, z], long = n % 2 ? 0.27 : 0.4, cut = (r, w, z0, z1) => [put(r, -w, z0), put(r, w, z0), put(r, w * 0.6, z1), put(r, -w * 0.6, z1)];
    F.loft([cut(0.1, 0.0125, 0.034, 0.074), cut(0.17, 0.0105, 0.026, 0.056), cut(long, 0.004, 0.026 + 0.035 * long * long, 0.036 + 0.035 * long * long)], [null, { size: 260, what: { panes: 0.5 } }, { size: 260, is: n % 6 ? IS.plate : IS.red, what: { machines: 0.5 } }, { size: 260, what: { panes: 0.5 } }], [null, {}]); }
  F.mast(F.frame([0, 0, 0.094], [1, 0, 0], [0, 0, 1]), 5600); F.mast(F.frame([0, 0, -0.085], [1, 0, 0], [0, 0, -1]), 3600);
  return F.done();
};

export const createShade = () => {
  const all = shared(), shadow = shadowed(all, { size: 2048 }), spread = { value: 1 }, own = { ...all, spread };
  const sails = plain(sail(), new THREE.ShaderMaterial({ ...OVER, side: THREE.DoubleSide, uniforms: own,
    vertexShader: `attribute vec4 how; attribute vec3 face; attribute float which; uniform float spread; varying vec3 p, n, k; varying vec2 q; varying float r_, out_;
    void main() { float t = how.x, u = how.y, late = fract(which * .618) * .12, open_ = smoothstep(late, .88 + late, spread), end = mix(.93, 1.01, u) + .012 * sin(which * 2.4), full = mix(${IN}, end, t), r = mix(${IN} + .05 * t, full, open_), a = which * ${((Math.PI * 2) / SAILS).toFixed(6)} + (u - .5) * ${WIDE.toFixed(4)} * mix(.3, 1., open_) + ${TWIST} * r + (1. - open_) * 2.6 * t;
      vec2 e = vec2(cos(a), sin(a)), s = vec2(-e.y, e.x); vec3 v = vec3(e * r + s * how.z * (1.35 - .8 * t), .035 * r * r + (u - .5) * (.012 + .05 * r) * mix(.4, 1., open_) + how.w * (1.35 - .8 * t)), m = normalize(vec3(s * (face.x - face.y * .16), face.y) - vec3(e, 0.) * .07 * r * face.y);
      vec4 w = modelMatrix * vec4(v, 1.); p = w.xyz; n = normalize(mat3(modelMatrix) * m); q = vec2(t, u); k = vec3(face.z, which, how.z); r_ = full; out_ = t; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `precision highp float; varying vec3 p, n, k; varying vec2 q; varying float r_, out_; uniform vec3 sun, tint, eye; uniform float much, seconds; ${NOISE} ${SEEN}
    float line(float x, float wide) { float d = fwidth(x); return smoothstep(wide + d, wide, abs(fract(x + .5) - .5)) * min(1., wide * 2. / max(d, 1e-5)); }
    void main() { vec3 f = normalize(n), v = normalize(eye - p); if (dot(f, v) < 0.) f = -f; float nl = dot(f, sun), back = smoothstep(.04, -.12, nl) * max(.6, -nl), toStar = max(0., dot(-v, sun)), is = floor(k.x + .5), id = floor(k.y + .5);
      // (Every sail is sewn of strips of film, each strip of sheets, none quite as black or as smooth as the next.)
      vec2 cell = vec2(q.x * 26., q.y * 6. + .001), w = floor(cell); float tone = dice(vec3(w, id)), broad = dice(vec3(floor(cell / vec2(4., 2.)), id + 20.)), fold = wave(vec3(q.x * 60., q.y * 9., id * 7.)) * .6 + wave(vec3(q.x * 23., q.y * 31., id * 3.)) * .4;
      f = normalize(f + .10 * (vec3(tone, broad, .5) - .5) + .05 * (vec3(fold, .5, .5) - .5)); vec3 h = normalize(sun + v); float front = max(dot(f, sun), 0.), nh = max(dot(f, h), 0.), thin = pow(1. - max(dot(f, v), 0.), 4.);
      vec3 c = is < .5 ? vec3(.020, .022, .027) * (.55 + .5 * tone + .5 * broad) : is < 1.5 ? vec3(.33, .35, .38) * (.8 + .4 * dice(vec3(floor(q.x * 90.), id, 9.))) : vec3(.12, .13, .15); float seam_ = is < .5 ? max(line(cell.x, .035), line(cell.y, .03)) : line(q.x * 90., .06);
      vec3 l = c * tint * front * 2.4 + c * vec3(.45, .6, .9) * .5 + vec3(.05, .08, .13) * thin * .5; l += tint * (is < .5 ? .30 * pow(nh, 90.) + .10 * pow(nh, 14.) * tone : .4 * pow(nh, 30.)) * step(0., nl); l *= 1. - .55 * seam_;
      // (The star burns through where one sail ends over the next, along the rim, and a little through every seam that lies before it.)
      float edge = smoothstep(.44, .29, q.y) * step(is, .5), rim = pow(smoothstep(.93, 1., out_), 3.), before = pow(toStar, 10.), near_ = pow(toStar, 60.);
      l += tint * vec3(1., .62, .30) * back * (rim * (1.5 + 5. * before) + edge * edge * (.42 + 2.2 * before) + (seam_ * .5 + .05 + .10 * fold) * (is < .5 ? .10 * before + .9 * near_ : 0.));
      // (Lamps along the girders.)
      if (is > .5 && is < 1.5) { float a = q.x * 110., d = fwidth(a), mid_ = abs(k.z), wide_ = fwidth(k.z); l += vec3(.45, .72, 1.) * smoothstep(.0016 + wide_, .0016 - wide_ * .5, mid_) * 1.5 * step(.55, dice(vec3(floor(a), id, 4.))) * mix(smoothstep(.2, .1, abs(fract(a) - .5)), .25, smoothstep(.3, 1., d)) * 1.1; }
      gl_FragColor = vec4(seenAs(l), 1.) * much; }` }));
  const metal = armour(all, { shadow, pale: 1.2, head: "uniform float charge;", uniforms: { charge: { value: 0.6 } } }), lamps = [{ at: [0, 0, 0.31], size: 0.05, tint: [1, 0.35, 0.22] }]; for (let n = 0; n < 6; n += 1) { const a = ((n * 2 + 0.5) / 12) * Math.PI * 2; lamps.push({ at: [Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0.045], size: 0.03, tint: [0.6, 0.82, 1] }); }
  const work = workOf(all, [sails, plain(body ||= hub(), metal), lights(all, lamps)]), { set, dispose } = work; watched(work, shadow); work.dispose = () => { shadow.dispose(); dispose(); }; work.set = ({ spread: how = 1, ...more }) => { spread.value = how; set(more); }; return work;
};
