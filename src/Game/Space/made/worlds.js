/*! Open Historia — made worlds: the descriptions © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One file in worlds/ is a whole world, and this is the list of those that are joined. What each word means and which shapes, plants and houses can be named is told in docs/integration/worlds/made-worlds.md.
import greymoon from "./worlds/greymoon.js";
import liss from "./worlds/liss.js";
import lissCity from "./worlds/liss-city.js";
import redland from "./worlds/redland.js";

export const WORLDS = Object.freeze({ liss, "liss-city": lissCity, redland, greymoon });
