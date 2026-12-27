/*! Open Historia — which districts are under glass, and which are dug © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// (Apart from buildings.js, which brings three.js with it: the flat drawing has no use for that.)
// Under glass while there is no air to breathe.
export const DOMED = Object.freeze(["homes", "farm", "park"]);
// Those whose plot is open in the middle: the land under it has to make way.
export const DUG = Object.freeze(["mine", "water"]);
