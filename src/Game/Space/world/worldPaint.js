/*! Open Historia — the colours of a made-up world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One set for its globe (zoom/madeMaps.js) and for the ground he stands on (ground/soils.js), so that the world he comes down on is the one he saw. Pure.
import { typeOf } from "./worldTypes.js";

// Low ground, middle, high, and what lies on it in patches.
export const paintOf = (world) => typeOf(world).paint;
