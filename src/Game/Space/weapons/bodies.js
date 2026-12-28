/*! Open Historia — which body each superweapon wears © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Where a weapon's body lies in the weapon's own lengths (look/satellite.js and so on: what its size of one is), which way it points, what of it opens and where it burns. The Sunderer's is built in look/dreadnought.js.
// How long a weapon really is stands in runtime/space/shipSizes.js, as for every ship. Pure.
// `at`: where its middle is. `along`, `up`: which way its x and its y go there (its bow is at -x). `opens`: its parts that move as it fires: about which place each turns, how far it slides, and how far it turns, wide
// open. `core`: where its fire is, and the beam comes from. `engines`: where they burn, and how large. `room`: what a ship can't fly through: [from, to, half as wide at the middle, at the ends].
export const BODIES = Object.freeze({
  sunderer: { at: [0, 4.025, 0.24], along: [0, 0.9957, -0.0925], up: [0, 0.0925, 0.9957], core: [0, 4.05, 0],
    opens: { left: { about: [0, 4.13, 0], slides: [-0.27, 0, 0], turns: [0, 0, -0.07] }, right: { about: [0, 4.13, 0], slides: [0.27, 0, 0], turns: [0, 0, 0.07] } },
    engines: [[-0.235, 6.08, 0.06, 0.42], [0.235, 6.08, 0.06, 0.42], [-0.67, 6.08, 0.1, 0.36], [0.67, 6.08, 0.1, 0.36]], room: [[0, 1.9, 0], [0, 6.2, 0], 0.55, 0.05] },
});
