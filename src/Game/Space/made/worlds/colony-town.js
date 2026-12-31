/*! Open Historia — made worlds: the land round the small colony of the walking trial © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Only for the trial (scripts/space-age/made-worlds/colony/trial/): the game doesn't load it.
import { EARTHEN } from "../street/earthen.js";
import colony from "./colony-street.js";

const way = 14, high = 9;

export default {
  ...colony, name: "First Light", street: "space-age/made/street/colony-town/", mirrors: false, kinds: `#define ENDS vec4(0.,-20.,195.,158.)\n${EARTHEN}`, fades: 9, base: -9.25,
  sky: { ...colony.sky, light: { ...colony.sky.light, from: [high, way] }, suns: colony.sky.suns.map((sun, n) => (n ? sun : { ...sun, from: [high, way] })) },
  finds: [{ ...colony.finds[0], at: [0, -130], flat: 260 }],
};
