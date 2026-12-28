/*! Open Historia — which body each superweapon wears © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The one place to give a superweapon another body: a model somebody found, made ready by scripts/space-age/weapon-bodies/body.py and lying in public/space-age/weapons as `<file>`.bin with its three
// pictures. One that isn't here is still made out of plates by its own file in look/. How long it really is stands in runtime/space/shipSizes.js, as for every ship. All lengths here are the weapon's own (look/satellite.js
// and so on: what its size of one is). Pure.
// `long`: how long the model is. `at`: where its middle is. `along`, `up`: which way its x and its y go there (its bow is at -x). `lift`: how much lighter than its pictures it is painted.
// `opens`: the parts of it that move as it fires, by their names in the model: about which place each turns, how far it slides, and how far it turns, wide open. `core`: where its fire is, and the beam comes from.
// `engines`: where they burn, and how large. `room`: what a ship can't fly through: [from, to, half as wide at the middle, at the ends].
export const BODIES = Object.freeze({
  // The Dreadnought Warship of the Void (Meshy community, CC0), with a bridge and a stern of our own.
  sunderer: { file: "sunderer", long: 4.35, at: [0, 4.025, 0.24], along: [0, 0.9957, -0.0925], up: [0, 0.0925, 0.9957], lift: 4.2, core: [0, 4.05, 0],
    opens: { left: { about: [0, 4.13, 0], slides: [-0.27, 0, 0], turns: [0, 0, -0.07] }, right: { about: [0, 4.13, 0], slides: [0.27, 0, 0], turns: [0, 0, 0.07] } },
    engines: [[-0.21, 6.21, 0.08, 0.3], [0.21, 6.21, 0.08, 0.3], [-0.62, 6.18, 0.04, 0.3], [0.62, 6.18, 0.04, 0.3]], room: [[0, 1.9, 0], [0, 6.2, 0], 0.55, 0.05] },
});
