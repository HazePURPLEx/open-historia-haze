/*! Open Historia — which cities of the real Earth have streets to walk in © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The map knows every town there is. Only those named here are built, from their middle outwards; everywhere else the land is open. A city is added by its middle and by how far its streets go.
import { MANY } from "./pieces.js";

/** `{ name, lng, lat, km }` each; `km`: how far from its middle a city is there. None yet: London is being made on `worlds/london`. */
export const CITIES = Object.freeze([]);
const AROUND = 40075, RAD = Math.PI / 180, spots = CITIES.map(({ lng, lat, km }) => ({ a: (lng / 360 + 0.5) * MANY, b: (0.5 - Math.atanh(Math.sin(lat * RAD)) / (2 * Math.PI)) * MANY, most: (km * MANY) / (AROUND * Math.cos(lat * RAD)) }));
/** Whether the piece of the map at column `i`, row `j` (pieces.js) is one of a city that is there. */
export const hasStreets = (i, j) => { const at = ((i % MANY) + MANY) % MANY; return spots.some(({ a, b, most }) => Math.hypot(at + 0.5 - a, j + 0.5 - b) <= most); };
