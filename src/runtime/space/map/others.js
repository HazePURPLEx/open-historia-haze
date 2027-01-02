/*! Open Historia — who else is where in space, for the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Whoever has a base or a colony on a world beside the player, and the fleets of those who have a book of their own (owners/books.js), as the map draws them. Nobody here is ever the player, and
// nothing of a star that is dark to him (sight.js) is in it. In a game with nobody else in space there is nothing. Nothing is told to the AI. Pure.
import { starAt, warshipsIn } from "../age/battles.js";
import { fleetAt, fleetsOf } from "../age/fleets.js";
import { POWERS } from "../age/others.js";
import { partyOf } from "../age/parties.js";
import { othersOn } from "../age/settled.js";
import { coloniesOf } from "../age/standing.js";
import { starOf } from "../age/stars.js";
import { comingTo } from "../owners/coming.js";
import { sightOf } from "./sight.js";

const booksOf = (world) => Object.entries(world?.spaceOwners || {}).filter(([party]) => party !== "you");
const lit = (world, place, date) => sightOf(world, starOf(place) || "sun", date) !== "dark";
/** Everybody else with something on a world on a day, each once: [{ party, name }], `name` as the record has it. (`party` is "" for somebody of the story's without a book.) */
export const othersAt = (world, place, date) => { const had = new Map(); for (const { owner, party = "", faint } of lit(world, place, date) ? othersOn(world, place, date) : []) if (owner && !faint && !had.has(owner)) had.set(owner, { party, name: owner }); return [...had.values()]; };
/** The same of a whole star: whoever has a colony round it, by their books. */
export const othersRound = (world, star, date) => (sightOf(world, star, date) === "dark" ? [] : booksOf(world).filter(([, { space }]) => coloniesOf({ hisSpace: space }, date).some(({ place }) => (starOf(place) || "sun") === star)).map(([party, { name }]) => ({ party, name })));
/** The stars that somebody else with a book lives at, and he knows of. */
export const starsOfOthers = (world, date) => [...new Set(booksOf(world).flatMap(([, { space }]) => coloniesOf({ hisSpace: space }, date).map(({ place }) => starOf(place) || "sun")))].filter((star) => sightOf(world, star, date) !== "dark");
// (Those of a fleet at the Sun that come for something of his are drawn on their way to him, and not a second time where they came from.)
const butThose = (ships) => { const war = warshipsIn(ships); return Object.fromEntries(Object.entries(ships).filter(([kind]) => !war[kind])); };
/** Their fleets: [{ id, party, owner, name, ships, from, to, left, due, engine, flying }], those at a place with `from` alone, and first whoever comes for something of his (`comes`, owners/coming.js). */
export const fleetsOfOthers = (world, date) => { const coming = comingTo(world, date); return [...coming, ...booksOf(world).flatMap(([party, { name: owner, space }]) => {
  const book = { hisSpace: space }; return fleetsOf(book).flatMap((each) => { const now = fleetAt(book, each.id, date), flying = now.state === "flying", one = !flying && starAt(now.from) === "sun" && coming.some((row) => row.party === party) ? { ...each, ships: butThose(each.ships) } : each; if (!Object.keys(one.ships).length) return []; return lit(world, now.from, date) || (flying && lit(world, now.to, date)) ? [{ id: one.id, party, owner, name: one.name, ships: one.ships, from: now.from, ...(flying ? { to: now.to, left: one.leg?.left || "", due: now.due, engine: one.leg?.engine || "" } : {}), flying }] : []; });
})]; };
/** The colour of one of them: a country's as it has it on the Earth's own map (`colourOf`), a great people's as its war fleets have it, anybody else's their own. */
export const colourOfOther = (world, { party, name }, colourOf) => (party.startsWith("other:") && (POWERS[party.slice(6)]?.light || partyOf(world, party)?.colour)) || colourOf(name);
