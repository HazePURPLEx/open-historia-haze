/*! Open Historia — the great ship whose beam breaks worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It lies along y, its bow at 1.85 and its stern at 6.2, and its beam goes down from the core at `CORE`. Its hull is built in dreadnought.js: the bow is two halves, and `open` (0 to 1)
// slides them apart from what lies between them, a long cage of rings with the core at its upper end.
import * as THREE from "three";
import { ADDED, lights, NOISE, plain, SEEN } from "../../works/real/kit.js";
import { BODIES } from "../bodies.js";
import { cageShape, hullShapes, HULL_LONG } from "./dreadnought.js";
import { armour } from "../../made/ships/armour.js";
import { shadowed } from "../../made/ships/ownShade.js";
import { createGather } from "../../made/strikes/gather.js";
import { bases, ended } from "./plates.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z), CORE = BODIES.sunderer.core[1], LIGHT = [0.12, 0.5, 1], BOW = 1.95;
const beam = (all, own, from, to, wide, end) => plain(new THREE.PlaneGeometry(2, 1, 1, 60), new THREE.ShaderMaterial({ ...ADDED, side: THREE.DoubleSide, uniforms: { ...all, ...own, ends: to }, vertexShader: `uniform vec3 eye; uniform float ends; varying vec2 q; varying float y_; void main() { float t = .5 - position.y; y_ = mix(${from.toFixed(3)}, ends, t); vec4 w = modelMatrix * vec4(0., y_, 0., 1.); vec3 way = normalize(mat3(modelMatrix) * vec3(0., 1., 0.)), side = normalize(cross(way, eye - w.xyz)); q = vec2(position.x, t); w.xyz += side * position.x * mix(${wide.toFixed(3)}, ${end.toFixed(3)}, t) * 4. * length(modelMatrix[0].xyz); gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `varying vec2 q; varying float y_; uniform float seconds, ringing, much; ${NOISE} void main() { float d = abs(q.x) * 4., n = cloudy(vec3(q.x * 3., y_ * 2.5 + seconds * 5., seconds), 3); float heart = smoothstep(.5, .08, d) * smoothstep(1., .988, q.y), haze = exp(-d * 1.05) * (.5 + .5 * n) * smoothstep(4., 1.8, d) * smoothstep(.98, .74, q.y); gl_FragColor = vec4((vec3(.78, .94, 1.) * heart * 1.15 + vec3(.05, .38, 1.) * haze * 1.7) * ringing * much, 0.); }` }));

// `reach`: how far it is from its fore end to the ground, in its own lengths. `set` takes `open` (0 shut, 1 open), `rings` (how strongly the beam burns) `charge` (how bright the core is) and `gather` (how strongly it draws light in), and `ends` (where its beam ends, for one that is steered).
// (`metres`: for somebody who flies up to it, how long one of its lengths really is. Its hull has decks and lit windows then.)
export const LONG = HULL_LONG;
export const createSatellite = ({ reach = 13, metres = 0 } = {}) => {
  const { all, own } = bases(metres), shadow = shadowed(all, { size: metres ? 2048 : 1024 }), parts = [], gathers = { value: 0 }, ends = { value: 2.85 - reach }, core = { charge: { value: 0 }, core: { value: V(0, 0, 0) }, scale: { value: 1 } };
  const HEATED = "{ vec3 to_ = (target - p) / unit; float far_ = length(to_); own += c * vec3(1., .43, .14) * heat * max(0., dot(f, to_ / far_) + .15) * 3.2 / (.4 + far_ * far_); }", LIT = "vec3 way_ = (core - p) / scale; float off_ = length(way_); c *= mix(.4, 1., smoothstep(.2, .85, off_)); own += (c + .02) * vec3(.12, .5, 1.) * charge * max(0., dot(f, way_ / off_) * .85 + .15) * 1.7 / (.06 + off_ * off_);", KNOWS = "uniform float charge, scale, heat, unit; uniform vec3 core, target;";
  const metal = armour(all, { shadow, pale: metres ? 1 : 1.5, more: `c *= mix(1., .34, smoothstep(1.72, 2.12, o.x)); ${LIT} ${HEATED}`, head: KNOWS, uniforms: { ...own, ...core } });
  // Its hull: the stern stands still, the two halves of the bow slide apart.
  const { at, along, up, opens, engines } = BODIES.sunderer, shapes = hullShapes(metres > 0), X = V(...along), Y = V(...up), lies = new THREE.Matrix4().makeBasis(X, Y, X.clone().cross(Y)).setPosition(...at), moving = [];
  const laid = (shape) => { const one = plain(shape, metal); one.matrixAutoUpdate = false; one.matrix.copy(lies); return one; }; parts.push(laid(shapes.hull));
  for (const [name, { about, slides, turns }] of Object.entries(opens)) { const g = new THREE.Group(), one = laid(shapes[name]); one.matrix.premultiply(new THREE.Matrix4().makeTranslation(...about.map((v) => -v))); g.add(one); moving.push((much) => { g.position.set(...about.map((v, n) => v + slides[n] * much)); g.rotation.set(...turns.map((v) => v * much)); }); parts.push(g); }
  parts.push(lights(all, engines.map(([x, y, z, size]) => ({ at: [x, y, z], size, tint: [0.02, 0.09, 0.2] }))));
  // The machine between its two halves that holds the beam. (Shut, it is inside them.)
  const cage = plain(cageShape(metres > 0), metal); parts.push(cage);
  // The core: a ball of blue fire, and the light it gives.
  const ball = plain(new THREE.SphereGeometry(0.15, 48, 32), new THREE.ShaderMaterial({ transparent: true, uniforms: { ...all, ...core }, vertexShader: "varying vec3 o, n, p; void main() { o = position * 7.; n = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }", fragmentShader: `varying vec3 o, n, p; uniform vec3 eye; uniform float charge, seconds, much; ${NOISE} ${SEEN} void main() { vec3 drift = vec3(cloudy(o * 1.1 + seconds * .22, 3), cloudy(o.yzx * 1.1 - seconds * .19, 3), cloudy(o.zxy * 1.1 + 7., 3)) - .5; float churn = cloudy(o * 1.9 + drift * 5. - vec3(0., seconds * .35, 0.), 5), fleck = cloudy(o * 4.4 + drift * 7. + seconds * .2, 4), v = max(0., dot(normalize(n), normalize(eye - p)));
    float heat_ = v * v * .62 + (churn - .5) * 2.3 + .12; vec3 c = mix(vec3(.006, .07, .36), vec3(.05, .36, 1.05), smoothstep(-.1, .38, heat_)); c = mix(c, vec3(.3, .95, 1.6), smoothstep(.34, .72, heat_)); c = mix(c, vec3(1.7, 2.3, 2.6), smoothstep(.74, 1.15, heat_)); c *= 1. - .72 * smoothstep(.56, .7, fleck) * (1. - .6 * v * v); c += vec3(.05, .4, 1.) * pow(1. - v, 4.) * .9;
    gl_FragColor = vec4(seenAs(c * (.02 + .95 * charge)), much); }` })); ball.position.y = CORE; parts.push(ball);
  const charged = { ...all, much: core.charge }; parts.push(lights(charged, [{ at: [0, CORE, 0], size: 1.25, tint: LIGHT }], { heart: 900, wide: 0.5 }), beam(all, own, CORE - 0.1, ends, 0.055, 0.13), lights({ ...all, much: own.ringing }, [{ at: [0, BOW, 0], size: 1.1, tint: LIGHT }], { heart: 300, wide: 0.6 }), ...createGather(all, own, { gathers, core: CORE, bow: BOW, ends }));
  const work = ended(all, own, parts, undefined, shadow), { set } = work, spot = V(0, 0, 0), turn = new THREE.Quaternion();
  work.set = ({ open = 0, charge = 0, gather = 0, ends: at_ = null, ...more }) => {
    if (at_ !== null) ends.value = at_;
    for (const one of moving) one(open); cage.visible = open > 0.02;
    if (more.facing) turn.copy(more.facing); core.charge.value = charge; gathers.value = gather; core.scale.value = more.size ?? 1; core.core.value.copy(spot.set(0, CORE, 0).applyQuaternion(turn).multiplyScalar(more.size ?? 1)).add(V(more.x || 0, more.y || 0, more.z || 0)); set(more);
  };
  return work;
};
