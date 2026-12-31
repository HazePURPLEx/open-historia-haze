/*! Open Historia — made worlds: a picture of the edge of a human colony, where the spot for the next building is chosen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Only for pictures (scripts/space-age/made-worlds/colony/edge.py): the game doesn't load it.
import colony from "./colony-street.js";

const way = 20, high = 8;

export default {
  ...colony, name: "The edge of a colony of ours", street: "space-age/made/street/colony-edge/", base: -8.98,
  sky: { ...colony.sky, light: { ...colony.sky.light, from: [high, way] }, suns: colony.sky.suns.map((sun, n) => (n ? sun : { ...sun, from: [high, way] })) },
};
