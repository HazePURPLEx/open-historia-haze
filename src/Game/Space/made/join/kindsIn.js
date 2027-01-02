/*! Open Historia — made worlds in the game: the kinds of empty worlds that are in it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// By the names of made/kinds/index.js. A world of one of these kinds is drawn from its description, wherever in the galaxy it is; a kind comes in here once it has been looked at in the game itself, from space and on
// the ground (scripts/space-age/made-worlds/agree.mjs). A world that is somebody's home is never one of them, met or not: it gets a city and a land of its own. Pure.
import { homeWorlds } from "../../../../runtime/space/age/homes.js";
import { starOf } from "../../../../runtime/space/age/stars.js";
import { knownOf } from "../ofPlace.js";

export const KINDS_IN = new Set([
  "red desert", "cratered plains", "salt flats", "black basalt", "copper hills", "layered canyons", "yellow sands", "iron plains", "half dark, half bright", "grey-blue slate",
  "rivers of fire", "a black crust", "sulphur", "half melted", "snowball", "blue glaciers", "cracked shell", "frozen plains", "dirty ice",
  "deep blue", "turquoise", "green water", "dark water", "mild", "red soil", "dry plains", "dark shores",
  "amber moon", "scorched moon", "struck moon", "furrowed moon", "dyed moon",
]);
/** The worlds of our own Sun, by the names of their places; the Moon is in which.js. */
export const SUNS_IN = new Set(["mercury", "venus", "mars", "ceres", "jupiter", "saturn", "uranus", "neptune", "pluto"]);
let homes = null; const known = new Map();
/** Whether a place is drawn from the description of its kind. */
export const kindIn = (place) => { if (SUNS_IN.has(place)) return true; if (!starOf(place) || !place.startsWith("p:")) return false; if (!known.has(place)) known.set(place, !(homes ||= new Set(homeWorlds())).has(place) && KINDS_IN.has(knownOf(place).kind)); return known.get(place); };
