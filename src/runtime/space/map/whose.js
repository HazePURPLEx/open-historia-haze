/*! Open Historia — whose something in space is, asked in one place © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every screen asks here whose a star, a region, a land or a fleet is, and never the record itself. The player, the great peoples, and in a game with others
// in it the nations and companies with a book of their own (owners/books.js).
//
//   null, where it is nobody's or is not known to him, or { party, name, kind, yours }
//     party   parties.js: "you", "other:liss", "country:China", "other:<id>" of a company (its row in age.others has the kind "firm"), "faction:<id>"       kind   "you" | "people" | "country" | "company" | "faction"
//     name    what the map writes: of a people he hasn't met, "Somebody you haven't met"
//
// Nothing is told to the AI. Pure.
import { partyRef, YOU } from "../age/parties.js";
import { ageOf } from "../age/record.js";
import { holderOf } from "../age/settled.js";
import { coloniesOf } from "../age/standing.js";
import { COUNTRY_FACTS } from "../../regions/countryFacts.js";
import { regionOfStar, starOf } from "../age/stars.js";
import { leftWith } from "../age/theirs.js";
import { factionName } from "../age/factions.js";
import { heldBy } from "../age/theirSpace.js";
import { sightOf, sightOfRegion } from "./sight.js";

const HIS = Object.freeze({ party: YOU, name: "You", kind: "you", yours: true }), UNMET = "Somebody you haven't met";
const booksOf = (world) => Object.entries(world?.spaceOwners || {}), said = ([party, { name, kind }]) => ({ party, name, kind: kind === "firm" ? "company" : "country", yours: false }), bookNamed = (world, name) => { const one = booksOf(world).find(([, book]) => book.name === name); return one ? said(one) : null; };
const people = (held) => (held ? { party: partyRef("other", held.id), name: held.name || UNMET, kind: "people", yours: false } : null);
// (Those of his who rule themselves now are nobody's but their own.)
const gone = (world, key) => { const one = leftWith(world, key); return one && { party: partyRef("faction", one.id), name: factionName(world, one), kind: "faction", yours: false }; };
export const whoseRegion = (world, n, date = "") => {
  if (sightOfRegion(world, n, date) === "dark") return null;
  const begun = ageOf(world).regions[n]?.begun; return begun && (!date || begun <= date) ? gone(world, `r${n}`) || HIS : people(heldBy(world, Number(n), date));
};
export const whoseStar = (world, star, date = "") => {
  if (sightOf(world, star, date) === "dark") return null;
  const here = coloniesOf(world, date).filter(({ place }) => (starOf(place) || "sun") === (star || "sun")); if (here.length) return here.some(({ id }) => !leftWith(world, id)) ? HIS : gone(world, here[0].id);
  // (Whoever holds a region holds its stars. The Sun's own region is nobody's: there each star is its own.)
  return !star || star === "sun" || regionOfStar(star) === regionOfStar("sun") ? null : whoseRegion(world, regionOfStar(star), date);
};
// (A base of the story's can be a company's. It has no name of its own among the parties until it has a book, so there is its name and no party.)
export const whoseLand = (world, place, land, date = "") => {
  const { kind, name } = holderOf(world, place, land, date); if (kind === "his") return HIS;
  if (kind === "left") { const one = ageOf(world).factions.find(({ id }) => id === name); return one ? { party: partyRef("faction", one.id), name: factionName(world, one), kind: "faction", yours: false } : { party: "", name, kind: "faction", yours: false }; }
  return !kind ? null : bookNamed(world, name) || (COUNTRY_FACTS[name] ? { party: partyRef("country", name), name, kind: "country", yours: false } : { party: "", name, kind: "company", yours: false });
};
/** A fleet of the book that is open is his. Those of the others come from their books: their ids have the owner's tag at the end, so that one id is one fleet. */
export const whoseFleet = (world, id) => { if (ageOf(world).fleets.some((one) => one.id === id)) return HIS; const has = booksOf(world).find(([, { space }]) => ageOf({ hisSpace: space }).fleets.some((one) => one.id === id)); return has ? said(has) : null; };
