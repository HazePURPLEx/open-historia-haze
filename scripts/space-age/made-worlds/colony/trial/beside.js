/*! Open Historia — the trial of a colony one walks in: what stands beside what, by how close it is © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. tryBuild.mjs puts this in the place of the game's plots.js for this one page: so all of the game's own sums run as they are, and only "beside" is asked otherwise.
import { gap } from "../plan/boxes.js";
import { NEAR } from "../plan/spots.js";

export * from "../../../../../src/runtime/space/age/plots.js";
/** Where each number stands: { x, z, turn, wide, long }. */
export const STANDS = new Map();
export const besidePlot = (at) => { const own = STANDS.get(at); return own ? [...STANDS].filter(([other, box]) => other !== at && gap(own, box) <= NEAR).map(([other]) => other) : []; };
