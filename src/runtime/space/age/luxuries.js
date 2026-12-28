/*! Open Historia — what each world of his makes that no other does © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A world of his with enough people on it makes one fine thing of its own. His great cities want those of all his other worlds, and the more they have the more
// people move there (economy.js asksFor). It goes by who lives where, and nothing is kept. Every number is on the Rules & AI page (runtime/rules/numbers.js
// SPACE_GOODS). Nothing is told to the AI. Pure.
import { ruleNumber } from "../../rules/numbers.js";
import { placeAt } from "../places.js";
import { ageOf } from "./record.js";
import { coloniesOf } from "./standing.js";
import { leftWith } from "./theirs.js";

const OURS = Object.freeze({ moon: "Moon glass", mars: "Mars wine", venus: "Venus cloud honey", mercury: "Mercury gold thread", ceres: "Ceres salt", jupiter: "Jupiter amber", saturn: "Saturn ring pearls", uranus: "Uranus blue diamonds", neptune: "Neptune ice brandy", pluto: "Pluto frost silk" });
const KIND = Object.freeze({ green: "honey", sea: "pearls", rock: "crystal", lava: "fire opals", ice: "ice wine", giant: "storm silk" });
/** What a world's own is called, or "" where nobody can live. */
export const luxuryOf = (place) => { const one = placeAt(place); return OURS[place] || (one && KIND[one.kind] ? `${one.name} ${KIND[one.kind]}` : ""); };
const kept = new WeakMap();
/** The worlds that make theirs on a day: [{ place, name }]. */
export const luxuriesOn = (world, date) => {
  const { colonies, factions } = ageOf(world), least = ruleNumber(world, "g-lux-from"), had = kept.get(colonies); if (had?.date === date && had.factions === factions && had.least === least) return had.all;
  const people = new Map(); for (const one of coloniesOf(world, date)) if (!leftWith(world, one.id) && luxuryOf(one.place)) people.set(one.place, (people.get(one.place) || 0) + one.people);
  const all = [...people].filter(([, many]) => many >= least).map(([place]) => ({ place, name: luxuryOf(place) })); kept.set(colonies, { date, factions, least, all }); return all;
};
/** Those a colony has of other worlds: none where it is too small to ask for them, or rules itself. */
export const luxuriesFor = (world, colony, date) => (colony.people >= ruleNumber(world, "g-lux-city") && !leftWith(world, colony.id) ? luxuriesOn(world, date).filter(({ place }) => place !== colony.place) : []);
/** How many times as many people move there for it. */
export const luxuryPull = (world, colony, date) => 1 + (luxuriesFor(world, colony, date).length * ruleNumber(world, "g-lux-more")) / 100;
