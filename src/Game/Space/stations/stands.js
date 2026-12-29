/*! Open Historia — what stands about in the harbour of a station © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same things for whoever walks in it (hall.js) and whoever flies up to it (look.js): so there is no other harbour inside than the one he saw. In metres, as hall.js has them: along x from its mouth (-) to the lift (+), across z, the deck at 0.
import { Mesh, ShaderMaterial } from "three";
import { heap, partsOf } from "../parts/parts.js";
import { HUMAN } from "./tones.js";

// Out of the shared parts (parts/parts.js): [what, how far along, which side, how high, how it is turned, how large]. Nothing where whoever works beside a ship stands, nor where he steps down.
const STANDS = [
  ["tank", -14.6, 1], ["tank", -11.8, 1], ["barrels", -8.7, 1], ["crate", 4.6, 1], ["crate", 5.7, 1, 0, 0.12], ["crate", 5.1, 1, 0.71, -0.3], ["crate-large", 8, 1], ["crates", 7.8, 1, 1.31, 0.25], ["crate-large", 10.7, 1, 0, 0.05], ["crates", 13, 1, 0, -0.2], ["crate-rounds", 14.8, 1], ["lamp-tall", 17, 1],
  ["generator", -14.4, -1], ["cells", -11.3, -1], ["cells", -8.3, -1], ["crate-rounds", 4.8, -1], ["lockers", 7.6, -1, 0, 0, 1.2], ["lockers", 11.5, -1, 0, 0, 1.2], ["engine", 15, -1, 0, 0.2], ["arm", 17.7, -1],
  ["crate-large", -18, 1], ["crates", -18, 1, 1.31, 0.4], ["generator", -20.8, 1], ["tank", 20.4, 1], ["tank", 23.2, 1], ["radar", -18, -1], ["barrels", -21.2, -1], ["crate-large", 21, -1], ["crate", 23, -1, 0, 0.2],
];
/** Where the ribs of a harbour are, and the wall between them (`it`: hall.js hallOf's): `at(n)`: [z, y] of the wall, n from 0 (at the deck, on the +z side) over the top to 1; `out(n)`: the way to the middle from there. */
export const wallOf = ({ r, long, high }) => { const low = Math.asin(-high / r), angle = (n) => low + (Math.PI - 2 * low) * n, half = long / 2, many = Math.round(long / 6); return { at: (n, k = 1) => [Math.cos(angle(n)) * r * k, high + Math.sin(angle(n)) * r * k], out: (n) => [0, -Math.sin(angle(n)), -Math.cos(angle(n))], round: (Math.PI - 2 * low) * r, ribs: Array.from({ length: many + 1 }, (_, n) => -half + 0.5 + (n * (long - 1)) / many) }; };
const POWERS = 7.6;
/** The station's power plant (parts/power.js) stands in the corner by the lift, with its fire towards the ship; nothing else stands there. */
export const POWER = Object.freeze({ at: ({ long, wide }) => [long / 2 - 3.7, 0, wide - 3.8], turn: -Math.PI * 0.75 });
/** Rows for parts.js `heap`. */
export const standsOf = ({ long, wide }, crates) => STANDS.filter(([, x, s]) => x > 6 - long / 2 && x < long / 2 - (s > 0 ? POWERS : 2.5)).map(([name, x, s, y = 0, turn = 0, scale = 1]) => { const part = crates.get(name); return { part, at: [x, y * scale, s * (wide - 0.8 - (Math.max(1.4, part.size[2]) * scale) / 2)], turn: (s > 0 ? Math.PI : 0) + turn, scale }; });

// The light in there for whoever sees it from outside, as whoever walks in it has it (hall.js): pools under the lamps with darker floor between, and the fire of the power plant on what is near it. GLSL that gives `lit_`: `at`: where a point is, from the middle line at the mouth, along z to the lift; `out`: the way it faces.
const num = (v) => Number(v).toFixed(2);
export const lampsIn = ({ long, r }, at, out, { pool, fill, fire } = HUMAN) => {
  const hue = (v, by) => `vec3(${v.map((x, n) => (x * by[n]).toFixed(3)).join(",")})`, wide = r * 0.82, low = Math.sqrt(r * r - wide * wide), pools = Math.max(2, Math.min(3, Math.round(long / 16))), [along, , side] = POWER.at({ long, wide });
  return `vec3 q_ = ${at} + vec3(0., ${num(low)}, 0.), w_ = ${out}, lit_; { float sum_ = 0.; for (int k = 0; k < ${pools}; k++) for (int s = 0; s < 2; s++) { vec3 to = vec3((float(s) * 2. - 1.) * ${num(r * 0.42)}, ${num(low + r * 0.8)}, (float(k) + .5) * ${num(long / pools)}) - q_; float aside = length(to.xz) / max(to.y, .01); sum_ += step(.01, to.y) * smoothstep(.46, .06, aside) * (.25 + .75 * max(0., dot(w_, normalize(to)))); }
    vec3 to = vec3(${num(3 - side)}, 3.2, ${num(along - 6.2 + long / 2)}) - q_; float far = length(to), k = max(0., 1. - far / ${num(long * 0.6)}); lit_ = q_.z < -.02 ? vec3(.62, .6, .56) : ${hue(fill, [1.11, 1.09, 1.08])} * .34 + ${hue(pool, [0.435, 0.447, 0.464])} * 1.25 * sum_ + ${hue(fire || [1, 0.36, 0.07], [1, 1, 1])} * 2.3 * k * k / (1. + far * far * .02) * (.25 + .75 * max(0., dot(w_, to / far))); }`;
};
const lit = (map, much, it, tones) => new ShaderMaterial({ uniforms: { map: { value: map }, much: { value: much } }, vertexShader: "varying vec2 at; varying vec3 n, o; void main() { at = uv; o = position; n = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: `uniform sampler2D map; uniform float much; varying vec2 at; varying vec3 n, o; void main() { ${lampsIn(it, `o + vec3(0., ${num(-it.low)}, ${num(it.long / 2 - 2.8)})`, "normalize(n)", tones)} vec3 c = pow(texture2D(map, at).rgb, vec3(.68));${tones.fire ? ` c = mix(c, vec3(${tones.fire.map((v) => v.toFixed(3)).join(",")}) * max(c.r, c.g), smoothstep(.05, .25, c.r - c.b * 1.15));` : ""} c *= vec3(${tones.tint.map((v) => v.toFixed(3)).join(",")}) * (much > 2. ? vec3(1.) : lit_ * .8 + .12) * much; gl_FragColor = vec4(1. - exp(-c * 1.6), 1.); }` });
/** All of it as one sees it flying up, lying as look.js has a harbour (its mouth at -z, `deep` long): a promise of [Mesh, ...]. Empty their shapes and stuffs, not the pictures. */
export const standsSeen = async ({ long, wide }, tones = HUMAN) => {
  const [crates, power] = await Promise.all([partsOf("crates"), partsOf("power")]), at = POWER.at({ long, wide }), pictureOf = (set) => { const stuff = set.stuff(), { map } = stuff; stuff.dispose(); return map; }, plant = (name) => heap([{ part: power.get(name), at, turn: POWER.turn }]);
  const r = wide / 0.82, it = { long, r, low: Math.sqrt(r * r - wide * wide) };
  return [[heap(standsOf({ long, wide }, crates)), lit(pictureOf(crates), 1.9, it, tones)], [plant("power-core"), lit(pictureOf(power), 1.15, it, tones)], [plant("power-fire"), lit(pictureOf(power), 2.15, it, tones)]].map(([shape, stuff]) => { shape.rotateY(-Math.PI / 2); return new Mesh(shape, stuff); });
};
