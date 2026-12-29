/*! Open Historia — the worlds and stars that are no more what they were © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `age.gone`: { <place>: the day it was destroyed }; `age.were`: { <place>: its bars that day }, for those he had begun to make green: it is seen to go as it was. What is left of one is a field of stones on the road it went, for good: ships go there and Freighters bring metal from
// it, and nobody can live there. How one goes is weapons.js's. Read off the record alone, so that any part may ask. Pure.
//
//   age.craters   { <place>: { <land>: the day a Long Stone struck it } }        age.holes   { <star>: the day a Black Seed made it a black hole }
//   age.swept     { <place>: { <land>: the day the Scythe emptied it, all: the day the Knell or the Grasp emptied the whole of its ground } }
//   age.eaten     { <place or field>: the day }   whose moons the Maw ate or the Grasp took; of a field (fields.js), and of one that a world left, that it is no more
import { ageOf } from "./record.js";

export const goneOn = (world, place) => ageOf(world).gone[place] || "";
export const isGone = (world, place, date = "") => { const on = ageOf(world).gone[place]; return Boolean(on) && (!date || on <= date); };
export const goneWorlds = (world) => Object.keys(ageOf(world).gone);
export const cratersOn = (world, place) => ageOf(world).craters[place] || {};
/** The last day a region of a world was emptied by a weapon of his, or "": what stood there before is no more. */
export const emptiedOn = (world, place, land) => { const swept = ageOf(world).swept[place] || {}; return [cratersOn(world, place)[land], swept[land], swept.all].filter(Boolean).sort().at(-1) || ""; };
/** Whether all of the ground of a world was emptied; and whether nobody of others lives there any more, for that or because it is gone. */
export const isFlat = (world, place, date = "") => { const on = ageOf(world).swept[place]?.all; return Boolean(on) && (!date || on <= date); };
export const isBare = (world, place, date = "") => isGone(world, place, date) || isFlat(world, place, date);
// (The asteroids he goes to and the belt between Mars and Jupiter are the same stones.)
const BELT = "f:sun:1", eatenKey = (place) => (place === "ceres" ? BELT : place);
export const isEaten = (world, place, date = "") => { const on = ageOf(world).eaten[eatenKey(place)]; return Boolean(on) && (!date || on <= date); };
export const withEaten = (age, place, day) => ({ eaten: { ...age.eaten, [eatenKey(place)]: day } });
/** The fields that destroyed worlds left, but for those that were eaten. */
export const fieldsLeft = (world) => goneWorlds(world).filter((place) => !isEaten(world, place));
export const isHole = (world, star) => Boolean(ageOf(world).holes[star]);
