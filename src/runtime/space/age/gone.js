/*! Open Historia — the worlds and stars that are no more what they were © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `age.gone`: { <place>: the day it was destroyed }; `age.were`: { <place>: its bars that day }, for those he had begun to make green: it is seen to go as it was. What is left of one is a field of stones on the road it went, for good: ships go there and Freighters bring metal from
// it, and nobody can live there. How one goes is weapons.js's. Read off the record alone, so that any part may ask. Pure.
//
//   age.craters   { <place>: { <land>: the day a Long Stone struck it } }        age.holes   { <star>: the day a Black Seed made it a black hole }
import { ageOf } from "./record.js";

export const goneOn = (world, place) => ageOf(world).gone[place] || "";
export const isGone = (world, place, date = "") => { const on = ageOf(world).gone[place]; return Boolean(on) && (!date || on <= date); };
export const goneWorlds = (world) => Object.keys(ageOf(world).gone);
export const cratersOn = (world, place) => ageOf(world).craters[place] || {};
export const isHole = (world, star) => Boolean(ageOf(world).holes[star]);
