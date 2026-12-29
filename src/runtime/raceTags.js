/*! Open Historia — which race somebody is, on everybody's name © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "we should prob create tags for each race" (HazePURPLEx, 2026-12-29). The one list of races: Human, the great powers (space/age/others.js POWERS), the
// young peoples (space/age/peoples.js) and those he has made himself (ownRaces.js). A new people there is a new race here, with nothing to do.
// What somebody is stands in one place, the "Species" on their card (circle.js), which the AI is told as it always was. The tag only reads it: it is apart from
// Adult, Child and Ageless (marks.js), and no check asks for it. Pure.
import { sameRace } from "./ownRaces.js";
import { POWERS } from "./space/age/others.js";
import { peoples, youngId } from "./space/age/peoples.js";

const YOUNG_COLOUR = "#8fa36a", PLAIN = "#8a8f96";
export const HUMAN = Object.freeze({ id: "human", name: "Human", colour: PLAIN });
// ("The green Liss" is a people, "Green Liss" one of them.)
const one = (name) => { const bare = String(name).replace(/^The\s+/, ""); return bare.charAt(0).toUpperCase() + bare.slice(1); };
export const greatRaces = () => Object.entries(POWERS).map(([id, { name, colour }]) => ({ id, name: one(name), colour }));
export const youngRaces = () => peoples().map((each) => ({ id: youngId(each), name: each.name, colour: YOUNG_COLOUR }));
/** Every race there is, `own` being his (ownRaces.js ownRacesIn). */
export const allRaces = (own = []) => [HUMAN, ...greatRaces(), ...youngRaces(), ...own];
/** The race of a card: one of the list, { name, colour } for any other word that is written there, or null for somebody not human of whom nothing says what they are. */
export const raceOf = (card, own = []) => {
  const species = String(card?.species || "").replace(/\s+/g, " ").trim(); if (!species) return card?.human === false ? null : HUMAN;
  return allRaces(own).find(({ name }) => sameRace(name, species) || sameRace(`The ${name}`, species)) || { id: "", name: species, colour: PLAIN };
};
/** The same list for the Editor, which sorts its faces by it and nothing else: { id, name }. A face that fits none of them is "other". */
export const racesForMaker = () => [...allRaces(), { id: "other", name: "Other" }].map(({ id, name }) => ({ id, name }));
