/*! Open Historia — limits that can be taken out © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Three limits on ordinary play that no record shows the owner asking for, and a box on the rules page that he asked to have taken out. They are kept
// together here so that they can be seen, and taken out in one go. Nothing else in the game is limited from this file.
//
// TO TAKE THEM OUT: delete this file and addedLimits.test.js, and in addedLimitsInUse.js put
//   const added = {};
// in place of the line that imports this file. The game works the same with them and without them, but for the four things below.
//
// Not here, and not touched by taking this file out: the checks that keep anybody under 18, family, real people and force out of
// romance and sex (sceneGate.js, ages.js, household.js, bedroom.js and what uses them).
import { ageOn, atLeast } from "./ages.js";
import { adultByRecords } from "./household.js";
import { sceneGate } from "./sceneGate.js";

const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
const rowsOf = (value) => (Array.isArray(value) ? value : []);

// 1. A drink, a smoke or a drug is shared only with somebody whose age is written down, and only once his own birth date is.
//    (Without it: with anybody on his cards but those known to be under 18. mayOffer.js)
export const mayShareWith = (world, name, date) => sceneGate(world, [name], { date, ageOnly: true }).ok;

// 2. An agent or a commander for his secret orders is somebody whose age is known to be 18 or over.
//    (Without it: anybody loyal enough, whatever their card says of their age. pathOrders.js)
export const mayBeAgent = (person, date) => atLeast(person, date) >= 18;

// 3. A colony, a fleet or a region is run by nobody whose records say, or leave open in a child of his, that they are under 18, and nobody
//    such goes with him into space.
//    (Without it: anybody living whom he knows. space/age/people.js)
export const mayRunInSpace = (world, person, date) => {
  const child = rowsOf(world?.household?.children).find((one) => one?.name && fold(one.name) === fold(person.name)), age = ageOn(child?.born || person.born, date);
  if (age !== null && age < 18) return false;
  return child ? age !== null : adultByRecords(world?.household, person.name);
};

// 4. The "Always on" box at the top of Fate scenes, on a scenario's Rules & AI page: its four lines and the words under them. It only shows
//    them, and does nothing else.
//    (Without it: no box. DesignerRulesAIWorkspace.jsx)
export const ALWAYS_ON_BOX = Object.freeze({
  rules: Object.freeze(["Adults only", "No family", "No real people", "A no is kept to"]),
  note: "The game checks some of this itself. Ages and family: from your records, before a scene starts. Real people: from its own list of 67 politicians, in Lust, the web and the pictures of a scene. The rest is up to the AI. In the scene maker, those politicians, the real leaders of other countries and your family can be in any ordinary scene, dressed, on their feet or sitting.",
});
