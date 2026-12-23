/*! Open Historia — what he has behind him when he demands a country © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Take it: you make a demand, with something behind it. It needs no powers. It needs a reason for them to be afraid: people, guns,
// money, need, or whatever your scenario gives you. The country gives in, stalls or fights, by how steady it is and how much you've
// brought." (docs/integration/politics-rework/plan.md, "Four ways to the top"; docs/integration/the-map/README.md, step 10.)
//
// The demand is a race like any other of his (races.js, kind "rule"): two sides, him and the government, what he does before the day moves
// it, and time stops when the day comes. This is where each side starts, read afresh from his records each time, so that what he brings in
// the meantime counts too. EVERY SIZE HERE IS A FIRST GUESS. Pure.
import { normalizeCharacter } from "./character.js";
import { normalizeCircle, worksForHim } from "./circle.js";
import { feelingOf } from "./countrySums.js";
import { gripOf } from "./grip.js";
import { forcesOf } from "./hisPart.js";
import { castOf } from "./inPower/index.js";
import { samePerson } from "./leadersChanged.js";
import { behindIt, movementsOf } from "./movements.js";
import { contractsOf, neededFor } from "./stateContracts.js";
import { armyOf } from "./warForces.js";
import { wantOf } from "./wants.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const bounded = (value, most) => Math.max(0, Math.min(most, value));
const count = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)} million` : Math.round(n).toLocaleString("en-GB"));
export const BEHIND_MOST = Object.freeze({ people: 40, guns: 40, inside: 25, need: 25, money: 20, fear: 20 });
const STREETS = 0.15;     // of a country's people behind him, how many are all of it
const STEADY = 60;        // for a country with no number of its own

// Everybody who counts there, as he stands with them. (Not peopleInPower: that one asks how they lean on the votes, of which this is one.)
const crowdOf = (world, country, date) => {
  const cards = normalizeCircle(world?.circle).people;
  return castOf(country, date).flatMap((one) => { const card = cards.find((each) => samePerson(each.name, one.name)); return card ? [{ ...one, his: worksForHim(card), owes: wantOf(card).owes || "" }] : []; });
};
// What stands behind a demand of his, and how steady the country is: { rows: [{ key, name, got, most, why }], sum, steady, share }, `share` where
// he would start, of 100. `as`: the identity he makes it as, whose name they are afraid of.
export const behindHim = (world, country, { date = "", player = "", as = "" } = {}) => {
  const character = normalizeCharacter(world?.character), grip = gripOf(world, country, { date, player, people: crowdOf(world, country, date) }), row = (key) => grip.rows.find((one) => one.key === key) || { got: 0, why: [] };
  const crowds = movementsOf(world).map((one) => ({ name: one.name, ...behindIt(world, one, country, date) })).filter((one) => one.n > 0), share = crowds.reduce((sum, one) => sum + one.share, 0);
  const forces = forcesOf(world, { date }).filter((one) => one.free > 0), soldiers = forces.reduce((sum, one) => sum + (one.free * one.each * one.condition) / 100000, 0), army = armyOf(world, country);
  const needs = neededFor(world?.deals, country, date), loans = needs.filter((one, at) => contractsOf(world?.deals, date, country)[at]?.state.does === "loan"), others = needs.filter((one) => !loans.includes(one)), worth = (rows) => rows.reduce((sum, one) => sum + one.worth, 0);
  const identity = character.identities.find((one) => clean(as) && clean(one.name).toLowerCase() === clean(as).toLowerCase());
  const rows = [
    { key: "people", name: "People in the streets", got: BEHIND_MOST.people * Math.sqrt(Math.min(1, share / STREETS)), why: crowds.map((one) => `${one.name}, ${count(one.n)}`) },
    { key: "guns", name: "Your robots and guards", got: BEHIND_MOST.guns * Math.sqrt(Math.min(1, soldiers / Math.max(0.1, army.size))), why: forces.map((one) => `${one.name}${one.free > 1 ? ` ×${count(one.free)}` : ""}`) },
    { key: "inside", name: "Your people inside", got: (row("people").got + row("hold").got) / 2, why: [...row("people").why, ...row("hold").why] },
    { key: "need", name: "What they need from you", got: row("business").got + worth(others) * 1.5, why: [...others.map((one) => one.what), ...row("business").why] },
    { key: "money", name: "What they owe you", got: worth(loans) * 1.5, why: loans.map((one) => one.what) },
    { key: "fear", name: identity ? "The name they fear" : "Who you are", got: identity ? (Number(identity.fame) || 0) * 0.2 : row("known").got / 2, why: identity ? [identity.name] : [] },
  ].map((one) => ({ ...one, got: Math.round(bounded(one.got, BEHIND_MOST[one.key])), most: BEHIND_MOST[one.key] }));
  const sum = rows.reduce((all, one) => all + one.got, 0), steady = Math.max(10, Math.round(feelingOf(world, country)?.stability ?? STEADY));
  return { rows, sum, steady, share: Math.round((1000 * sum) / Math.max(1, sum + steady)) / 10 };
};
// How they answer today: { days, says }.
export const GIVES_IN = 3, STALLS = 30;
export const answerOf = ({ sum, steady }) => (sum >= steady ? { days: GIVES_IN, says: "They'd give in within three days." }
  : sum >= steady / 2 ? { days: STALLS, says: "They'd play for time. You'd have thirty days to bring more." }
    : { days: STALLS, says: "They'd laugh at it. You'd have thirty days to change that." });
// Told to the AI beside where it stands: what is behind it, the most first. i18n-ignore.
export const behindText = ({ rows }) => list(rows).filter((one) => one.got > 0).sort((a, b) => b.got - a.got).slice(0, 4).map((one) => `${one.name.toLowerCase()} ${one.got}${one.why.length ? ` (${one.why.slice(0, 2).join(", ")})` : ""}`).join("; ");
