/*! Open Historia — made worlds: a picture of a human colony's main street on a red desert © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Only for pictures (scripts/space-age/made-worlds/colony/): the game doesn't load it. The land is made like that of the red desert TRAPPIST-1 b, with other hills (`seed`), and levelled where the colony stands; the street's own file is worked out by colony/bake.py and isn't in the repository.
import { madeOf } from "../ofPlace.js";

const land = madeOf("p:trappist-1:1", "red desert"), way = 12, high = 9;

export default {
  ...land, name: "A colony of ours", street: "space-age/made/street/colony/", seed: 60, base: -9.25, weather: null,
  sky: { ...land.sky, film: { bright: 0.95 }, light: { ...land.sky.light, from: [high, way] }, suns: land.sky.suns.map((sun, n) => (n ? sun : { ...sun, from: [high, way] })) },
  finds: [{ shape: "crag0", at: [0, -130], turn: 0, size: 0.1, tall: 1, sink: 1, flat: 230 }], grows: [],
};
