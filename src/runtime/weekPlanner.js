/*! Open Historia — what the Week Planner offers © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Week Planner ("Do the week planner", HazePURPLEx, 2026-12-13; its plans are the Schedule's, runtime/schedule.js)
// offers what his own life holds, read from his records by their fields, never guessed from words: his studies and
// jobs, his routines, the people in his life and the women in his household, his powers and his businesses; then the
// everyday things anyone does. Pure, and runs in bare node.
import { normalizeCharacter } from "./character.js";
import { isStranger, normalizeCircle } from "./circle.js";
import { normalizeHousehold } from "./household.js";
import { ageSaid } from "./sceneGate.js";
import { PLAN_WITH, normalizeSchedule } from "./schedule.js";
import { ventureSuggestions } from "./ventures.js";

const list = (value) => (Array.isArray(value) ? value : []);
const named = (value) => String(value ?? "").trim();

// The everyday things, for any life.
export const EVERYDAY_PLANS = Object.freeze([
  { what: "Night out", kind: "social" },
  { what: "Gym session", kind: "training" },
  { what: "Study on my own", kind: "study" },
  { what: "Explore the city", kind: "other" },
  { what: "Rest day", kind: "rest" },
]);

// [{ group, plans: [{ what, kind, where, with }] }], the empty groups left out.
// The stages a date fits.
const DATED = new Set(["talking", "dating", "girlfriend", "wife"]);
export const planSuggestions = (world, { date = "" } = {}) => {
  const character = normalizeCharacter(world?.character);
  const circle = normalizeCircle(world?.circle);
  const household = normalizeHousehold(world?.household);
  const schedule = normalizeSchedule(world?.schedule);
  // (A business that is a venture of his too is offered once, among the ventures.)
  const ventures = ventureSuggestions(world?.ventures), offered = new Set(ventures.map((what) => what.toLowerCase()));
  const groups = [
    ["Studies and work", [
      ...list(character.studies).filter((study) => !["finished", "dropped out"].includes(study.status)).flatMap((study) => [
        { what: `Lectures and classes at ${study.name}`, kind: "study", where: study.name },
        { what: `Study ${study.subject || "for my course"}`, kind: "study", where: study.name },
      ]),
      ...list(character.jobs).filter((job) => !["left", "fired"].includes(job.status)).map((job) => ({ what: `Shift at ${job.name}${job.role ? ` (${job.role})` : ""}`, kind: "work", where: job.name })),
      ...list(character.businesses).filter((business) => !["closed", "sold"].includes(business.status)).map((business) => ({ what: `Work on ${business.name}`, kind: "project" })).filter(({ what }) => !offered.has(what.toLowerCase())),
    ]],
    // His ventures (runtime/ventures.js): a plan named for one is work on it, and its audience grows by it.
    ["Ventures", ventures.map((what) => ({ what, kind: "project" }))],
    ["Routines", schedule.entries.filter((entry) => entry.active && entry.kind === "routine").map((entry) => ({ what: entry.what, kind: "training", where: entry.where, with: entry.with }))],
    ["People", circle.people.filter((person) => person.status !== "dead" && person.status !== "missing" && person.status !== "captured" && person.group !== "secret" && !isStranger(person))
      .map((person) => ({ what: PLAN_WITH.see(person.name), kind: "social", with: person.name }))],
    // Whoever his cards say he is talking to, dating or with; of the household's, those the cards say nothing else of
    // (an ex or a friend is no date: runtime/circle.js STAGES).
    ["Dates", [...circle.people.filter((person) => DATED.has(person.stage) && person.status !== "dead"), ...[...household.girlfriends, ...household.brides, ...household.lovers, ...household.contacts]
      .filter((woman) => { const card = circle.people.find((person) => named(person.name).toLowerCase() === named(woman.name).toLowerCase()); return !card?.stage || (["met", "known"].includes(card.stage) && household.lovers.some((lover) => lover.name === woman.name)); })].map((woman) => named(woman.name)).filter(Boolean)
      .filter((name, at, all) => all.findIndex((other) => other.toLowerCase() === name.toLowerCase()) === at)
      // (Never one his records say is under 18: sceneGate.js.)
      .filter((name) => ageSaid(world, name, { date }) !== "under")
      .map((name) => ({ what: PLAN_WITH.date(name), kind: "date", with: name }))],
    // (Not those only for a scene: "Train The Grip" read as work in his workshop.)
    ["Powers", list(character.powers).filter((power) => !power.scene).map((power) => named(power.name)).filter(Boolean).map((name) => ({ what: `Train ${name}`, kind: "training" }))],
    // (Somebody he hasn't met isn't offered as one he knows, and can still be planned for: BUGS.md B-549.)
    ["Haven't met", circle.people.filter((person) => isStranger(person) && person.status !== "dead" && person.status !== "missing" && person.status !== "captured").map((person) => ({ what: PLAN_WITH.meet(person.name), kind: "social", with: person.name }))],
    ["Everyday", EVERYDAY_PLANS.map((plan) => ({ ...plan }))],
  ];
  return groups.map(([group, plans]) => ({ group, plans: plans.map((plan) => ({ where: "", with: "", ...plan })) })).filter((entry) => entry.plans.length);
};
