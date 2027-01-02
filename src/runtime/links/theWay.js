/*! Open Historia — from a find back to the world that needs it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A world's card names what people need before they can live there, and leads to it on the tree. On the card of that find this says which world he came from, and what is still in the way there.
// The sums are program.js's own; nothing is decided here.
import { needsFor, siteOf, waysTo } from "../space/program.js";
import { PLACES } from "../space/places.js";

const LIVING = { people: true, stay: true };
// { place, name, needs, site, leaves, now }, or null where he comes from no such world or `find` is nothing it asks for. `needs`: what has still to be found, in order; `site`: a launch site is missing;
// `leaves`: the next day a ship with people can go, once neither is.
export const wayBack = (world, find, place, date) => {
  if (!PLACES[place] || place === "orbit" || !needsFor({}, place, LIVING).includes(find)) return null;
  const needs = needsFor(world, place, LIVING), site = !siteOf(world), go = needs.length || site ? null : waysTo(world, place, date, { people: true })[0];
  return { place, name: PLACES[place].name, needs, site, leaves: go?.leaves || "", now: Boolean(go?.now) };
};
