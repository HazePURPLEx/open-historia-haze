/*! Open Historia — what stands about in the harbour of a station © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same things for whoever walks in it (hall.js) and whoever flies up to it (look.js): so there is no other harbour inside than the one he saw. In metres, as hall.js has them: along x from its mouth (-) to the lift (+), across z, the deck at 0.
import { Mesh, ShaderMaterial } from "three";
import { heap, partsOf } from "../parts/parts.js";

// Out of the shared parts (parts/parts.js): [what, how far along, which side, how high, how it is turned, how large]. Nothing where whoever works beside a ship stands, nor where he steps down.
const STANDS = [
  ["tank", -14.6, 1], ["tank", -11.8, 1], ["barrels", -8.7, 1], ["crate", 4.6, 1], ["crate", 5.7, 1, 0, 0.12], ["crate", 5.1, 1, 0.71, -0.3], ["crate-large", 8, 1], ["crates", 7.8, 1, 1.31, 0.25], ["crate-large", 10.7, 1, 0, 0.05], ["crates", 13, 1, 0, -0.2], ["crate-rounds", 14.8, 1], ["lamp-tall", 17, 1],
  ["generator", -14.4, -1], ["cells", -11.3, -1], ["cells", -8.3, -1], ["crate-rounds", 4.8, -1], ["lockers", 7.6, -1, 0, 0, 1.2], ["lockers", 11.5, -1, 0, 0, 1.2], ["engine", 15, -1, 0, 0.2], ["arm", 17.7, -1],
  ["crate-large", -18, 1], ["crates", -18, 1, 1.31, 0.4], ["generator", -20.8, 1], ["tank", 20.4, 1], ["tank", 23.2, 1], ["radar", -18, -1], ["barrels", -21.2, -1], ["crate-large", 21, -1], ["crate", 23, -1, 0, 0.2],
];
const POWERS = 7.6;
/** The station's power plant (parts/power.js) stands in the corner by the lift, with its fire towards the ship; nothing else stands there. */
export const POWER = Object.freeze({ at: ({ long, wide }) => [long / 2 - 3.7, 0, wide - 3.8], turn: -Math.PI * 0.75 });
/** Rows for parts.js `heap`. */
export const standsOf = ({ long, wide }, crates) => STANDS.filter(([, x, s]) => x > 6 - long / 2 && x < long / 2 - (s > 0 ? POWERS : 2.5)).map(([name, x, s, y = 0, turn = 0, scale = 1]) => { const part = crates.get(name); return { part, at: [x, y * scale, s * (wide - 0.8 - (Math.max(1.4, part.size[2]) * scale) / 2)], turn: (s > 0 ? Math.PI : 0) + turn, scale }; });

// From outside there are no lamps but the harbour's own, which fly/ships.js has as a light that is simply there: so it is here.
const lit = (map, much = 1) => new ShaderMaterial({ uniforms: { map: { value: map }, much: { value: much } }, vertexShader: "varying vec2 at; varying vec3 n; void main() { at = uv; n = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "uniform sampler2D map; uniform float much; varying vec2 at; varying vec3 n; void main() { vec3 c = pow(texture2D(map, at).rgb, vec3(.68)) * vec3(1., .94, .84) * (.75 + .3 * normalize(n).y) * much; gl_FragColor = vec4(1. - exp(-c * 1.6), 1.); }" });
/** All of it as one sees it flying up, lying as look.js has a harbour (its mouth at -z, `deep` long): a promise of [Mesh, ...]. Empty their shapes and stuffs, not the pictures. */
export const standsSeen = async ({ long, wide }) => {
  const [crates, power] = await Promise.all([partsOf("crates"), partsOf("power")]), at = POWER.at({ long, wide }), pictureOf = (set) => { const stuff = set.stuff(), { map } = stuff; stuff.dispose(); return map; }, plant = (name) => heap([{ part: power.get(name), at, turn: POWER.turn }]);
  return [[heap(standsOf({ long, wide }, crates)), lit(pictureOf(crates), 1.7)], [plant("power-core"), lit(pictureOf(power), 1.7)], [plant("power-fire"), lit(pictureOf(power), 3.2)]].map(([shape, stuff]) => { shape.rotateY(-Math.PI / 2); return new Mesh(shape, stuff); });
};
