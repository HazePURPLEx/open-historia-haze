/*! Open Historia — the Listening Dark, as it would look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A shallow dish of black plates, open towards z, in a frame of ribs (darkBody.js), with the ear it gathers for on three legs before it. What it hears runs in over its plates, ring by ring, and up to the ear.
import * as THREE from "three";
import { ADDED, hull, lights, many, NOISE, plain } from "../../works/real/kit.js";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { darkShape, deep, HIGH } from "./darkBody.js";
import { armour } from "../../made/ships/armour.js";
import { shadowed } from "../../made/ships/ownShade.js";
import { bases, ended } from "./plates.js";

const ROWS = 17;
export const createDark = ({ metres = 0 } = {}) => {
  const { all, own } = bases(metres), shadow = shadowed(all, { size: metres ? 2048 : 1024 }), { decks: _, ...plate_ } = all, dice = sameDice(71), charge = { value: 1 }, leaves = [], step = 1 / (ROWS + 0.5);
  // (A ring of light every few seconds from the rim to the middle, that breaks up over the plates.)
  const HEARD = `float heard(float r, float seed) { float t = fract(seconds * .05 + r * .5), u = fract(seconds * .05 + .5 + r * .5); return (exp(-pow((t - .5) * 22., 2.)) + .6 * exp(-pow((u - .5) * 34., 2.))) * (.4 + .9 * seed) * smoothstep(1.02, .85, r); }`;
  const black = hull(plate_, { paint: [0.05, 0.056, 0.068], rough: 0.3, metal: 0.55, plates: 44, seams: 0.7, both: true, grow: "0.", uniforms: { charge }, more: "{ float r_ = length(o.xy), seed_ = dice(floor(vec3(o.xy * 17., 3.))); c *= .7 + .6 * seed_; own += vec3(.07, .3, .75) * charge * (heard(r_, seed_) * .8 + .05 * exp(-r_ * r_ * 9.)); }" }); black.fragmentShader = black.fragmentShader.replace("void main() {", `uniform float charge; ${HEARD} void main() {`);
  // Six-sided plates, each square to the ear.
  for (let q = -ROWS; q <= ROWS; q += 1) for (let r = -ROWS; r <= ROWS; r += 1) { if (Math.abs(q + r) > ROWS) continue; const x = step * q * 0.985, y = step * 1.137 * (r + q / 2), d = Math.hypot(x, y); if (d > 0.975 || d < 0.04) continue; leaves.push({ at: [x, y, deep(d)], way: [-0.52 * x + (dice() - 0.5) * 0.012, -0.52 * y + (dice() - 0.5) * 0.012, 1], spin: Math.PI / 6, size: [step * 0.635, 0.008, step * 0.635] }); }
  // What it has gathered, on its way up to the ear: thin and hardly to be seen, a cone of threads.
  const cone = new THREE.CylinderGeometry(0.03, 0.62, HIGH - 0.02, 64, 24, true); cone.rotateX(Math.PI / 2); cone.translate(0, 0, (HIGH - 0.1) / 2 - 0.02);
  const threads = plain(cone, new THREE.ShaderMaterial({ ...ADDED, side: THREE.DoubleSide, uniforms: { ...all, charge }, vertexShader: "varying vec3 o; varying vec2 q; void main() { o = position; q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: `precision highp float; varying vec3 o; varying vec2 q; uniform float much, seconds, charge; ${NOISE} void main() { float a = q.x * 6.2832, n = cloudy(vec3(cos(a) * 9., sin(a) * 9., q.y * 1.4 - seconds * .5), 4), t = fract(q.y * 1.5 - seconds * .16), beat = exp(-pow((t - .5) * 7., 2.)); gl_FragColor = vec4(vec3(.1, .42, 1.) * smoothstep(.54, .8, n) * (.12 + .9 * beat) * smoothstep(0., .3, q.y) * (.25 + q.y) * charge * much, 0.); }` }));
  const metal = armour(all, { shadow, pale: metres ? 1.15 : 1.7, head: "uniform float charge;", uniforms: { charge }, more: `{ vec3 in_ = vec3(0., 0., ${(HIGH - 0.12).toFixed(2)}) - o; float far_ = dot(in_, in_); own += (c + .01) * vec3(.15, .5, 1.2) * charge * max(0., dot(m, normalize(in_))) * .05 / (.012 + far_) * (.8 + .2 * sin(seconds)); }` }), shine = { ...all, much: { get value() { return all.much.value * charge.value; } } };
  const work = ended(all, own, [plain(darkShape(metres > 0), metal), many(new THREE.CylinderGeometry(1, 1, 1, 6), black, leaves), threads, lights(shine, [{ at: [0, 0, HIGH - 0.12], size: 0.34, tint: [0.12, 0.42, 0.95] }], { heart: 60, wide: 0.6 })], undefined, shadow), { set } = work;
  work.set = ({ charge: how = 1, ...more }) => { charge.value = (more.built ?? 1) < 1 ? 0 : how; set(more); }; return work;
};
