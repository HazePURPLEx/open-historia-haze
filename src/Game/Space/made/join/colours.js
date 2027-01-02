/*! Open Historia — made worlds in the game: how a description's colours lie on those of the real world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// How bright the picture from space is, against its map; and how much of a description's own colour comes through where the map says otherwise. For the ground under his feet and for the same ground seen from above.
import { rgb } from "../noise.js";

export const BRIGHT = [1.24, 1.27, 1.31], OWN = 0.25;
// (A planet whose land is all its description's has that one's colours as well, and only leans to those of its map; `near`: how bright it is close by.)
export const WHOLE = Object.freeze({ near: 0.95, own: 0.85 });
// (Half way between what the game's own water has in the shallows and what it has over the deep: open/scene.js.)
const WATER = [0.0265, 0.1875, 0.24];
/** The colour of a description's sea, as the game says it: how much of each colour of its own water is left. Null where it has none, or where it leaves that to the game. */
export const seaTintOf = (say) => (say?.whole && say.sea?.colour ? rgb(say.sea.colour).map((v, n) => Math.min(1.8, (0.8 * v) / WATER[n])) : null);
