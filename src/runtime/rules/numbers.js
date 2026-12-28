/*! Open Historia — the numbers the game keeps to, his to change © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The rules that aren't told to the AI but worked out by the code: how many, how often, how long. They stand on the Rules & AI page beside the others
// (GameUI/BuiltInRules.jsx), and what a scenario makes of one is kept with them (world.builtInRules, builtIn.js), as a number. Deleted, there is no such
// limit. Left alone, each is what it always was. Pure.
import { changesOf } from "./builtIn.js";

export const NUMBERS = Object.freeze([
  { id: "n-asks", usual: 2, text: "At most {n} things a month wait for your answer: requests, offers, crises. The rest is told as news." },
  { id: "n-steps", usual: 3, text: "About {n} people in your life move a step towards what they want in a month." },
  { id: "n-left", usual: 35, text: "A bar on your You screen that nothing has built for {n} days loses a point a week, never under where it began." },
  { id: "n-say", usual: 60, none: 0, text: "A leader does what you ask once your say in their country is {n} of 100, or when they owe you one." },
  { id: "n-cash", usual: 1, only: true, text: "The black market takes cash only." },
  { id: "n-projects", usual: 4, text: "A time skip opens at most {n} new projects for the other countries." },
  { id: "n-projects-each", usual: 3, text: "Each of the other countries has at most {n} projects open at once." },
  { id: "n-sunderer", usual: 1, only: true, text: "The Sunderer, the ship that destroys planets, can be built." },
  { id: "n-sunderer-price", usual: 1, none: 0, text: "The price of the Sunderer, in years of what space brings you: {n}." },
  { id: "n-sunderer-build", usual: 4, none: 0, text: "The Sunderer takes {n} years to build." },
  { id: "n-sunderer-aim", usual: 6, none: 0, text: "The Sunderer destroys a planet {n} months after you aim it, once everybody has got out." },
  { id: "n-sunderer-fuel", usual: 1, none: 0, text: "Destroying a planet with the Sunderer costs as much fuel as space brings you in {n} months." },
  { id: "n-sunderer-regions", usual: 7, none: 0, text: "You need {n} regions of the galaxy to build the Sunderer." },
  { id: "n-sunderer-mood", usual: 25, none: 0, text: "For each planet the Sunderer destroys, people in space who want something of their own like you {n} points less, out of 100." },
  { id: "n-moon", usual: 1, only: true, text: "The Errant Moon, the moon you fly, can be built." },
  { id: "n-moon-price", usual: 2, none: 0, text: "The price of the Errant Moon, in years of what space brings you: {n}." },
  { id: "n-moon-build", usual: 6, none: 0, text: "The Errant Moon takes {n} years to build." },
  { id: "n-moon-room", usual: 1, text: "The Errant Moon has room for this many billion people: {n}." },
  { id: "n-moon-regions", usual: 10, none: 0, text: "You need {n} regions of the galaxy to build the Errant Moon." },
  { id: "n-moon-war", usual: 500, none: 0, text: "In a war on the Earth, the Errant Moon counts as {n} Cruisers while it is at the Sun." },
  { id: "n-bodies", usual: 2, text: "A time skip founds at most {n} new government bodies by itself." },
]);
const MOST = 1000, by = new Map(NUMBERS.map((one) => [one.id, one]));
export const usualOf = (id) => by.get(id).usual;
// What it is in this scenario: his number, no limit where he deleted it, and the usual one where he said nothing.
export const ruleNumber = (world, id) => {
  const { usual, none = MOST } = by.get(id), said = world?.builtInRules ? changesOf(world)[id] : undefined;
  if (said === undefined) return usual;
  const number = Math.floor(Number(said)); return !said.trim() ? none : Number.isFinite(number) && number >= 0 ? Math.min(MOST, number) : usual;
};
export const ruleHolds = (world, id) => !(world?.builtInRules && changesOf(world)[id]?.trim() === "");
