/*! Open Historia — what the exotic worlds give him © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each of the eight kinds (exotic.js) does one thing for whoever has people there, on top of what any world of its kind does. Every number is on the scenario's
// Rules & AI page (runtime/rules/numbers.js SPACE_EXOTIC); a deleted one is that nothing of it happens. Nothing of it is kept, and nothing is told to the AI. Pure.
import { coined } from "../coins.js";
import { ruleHolds, ruleNumber } from "../../rules/numbers.js";
import { exoticKey, EXOTICS } from "./exotic.js";
import { ageOf } from "./record.js";
import { coloniesOf } from "./standing.js";
import { starOf, starWorld } from "./stars.js";
import { leftWith } from "./theirs.js";

const kinds = new Map(), MOST = 5000;
/** Which of EXOTICS a place is, or "". */
export const exoticAt = (place) => { let kind = kinds.get(place); if (kind === undefined) { const world = starWorld(place); if (kinds.size >= MOST) kinds.clear(); kinds.set(place, kind = world ? exoticKey(world) : ""); } return kind; };
const has = (world, id) => (ruleHolds(world, id) ? ruleNumber(world, id) : 0), times = (world, id) => Math.max(1, has(world, id)), part = (world, id) => Math.min(1, has(world, id) / 100);

// --- What the ground of one gives --------------------------------------------------------------------------------------------------------------------------
/** How many times as much of a line (lines.js) is made there. */
export const makesMore = (world, place, line) => { const kind = exoticAt(place); return kind === "eye" && line === "people" ? times(world, "x-eye-food") : kind === "broken" && line === "building" ? times(world, "x-broken-metal") : 1; };
/** How many times as many people want to move there. */
export const drawsMore = (world, place) => (exoticAt(place) === "eye" ? 1 + has(world, "x-eye-come") / 100 : 1);
/** What part of the price building there costs. */
export const buildsFor = (world, place) => (exoticAt(place) === "broken" ? 1 - part(world, "x-broken-build") : 1);
/** Pounds a month a Mine there brings in diamonds. */
export const diamondsOf = (world, place) => (exoticAt(place) === "diamond" ? has(world, "x-diamond-each") * 1e6 : 0);
/** Loads of living seeds a month. */
export const seedsAt = (world, place) => (exoticAt(place) === "living" ? has(world, "x-living-seeds") : 0);
/** How many times as fast ships are built there, 0 where there are no docks but those he builds. */
export const docksAt = (world, place) => (exoticAt(place) === "vast" ? has(world, "x-vast-ships") : 0);

// --- What one gives all round its star ----------------------------------------------------------------------------------------------------------------------
// (Asked for every colony of every month: so which stars have one of his people's is kept while neither his colonies, nor who has left him, nor the day is another.)
let last = { colonies: null, factions: null, date: "", stars: new Map() };
const starsWith = (world, date) => {
  const { colonies, factions } = ageOf(world); if (last.colonies === colonies && last.factions === factions && last.date === date) return last.stars;
  const stars = new Map(); for (const { id, place } of coloniesOf(world, date)) { const kind = exoticAt(place); if ((kind === "aurora" || kind === "tail") && !leftWith(world, id)) { const star = starOf(place); stars.set(star, `${stars.get(star) || ""}${kind} `); } }
  last = { colonies, factions, date, stars }; return stars;
};
const near = (world, place, kind, date) => Boolean(place) && (starsWith(world, date).get(starOf(place)) || "").includes(kind);
/** What part of the power a place is short of an aurora world of his round the same star gives it. */
export const auroraFor = (world, place, date) => (near(world, place, "aurora", date) ? part(world, "x-aurora-power") : 0);
/** What part of its fuel a fleet that calls at any of these places gets for nothing from a boiling giant of his. */
export const fillsUp = (world, places, date) => (places.some((place) => near(world, place, "tail", date)) ? part(world, "x-tail-fuel") : 0);
/** Which stars have one of either, in a word: for sums that are kept (kept.js). */
export const exoticSaid = (world, date) => { const stars = starsWith(world, date); return stars.size ? JSON.stringify([...stars]) : ""; };

// --- In words, for its card ------------------------------------------------------------------------------------------------------------------------------------
const number = (n) => n.toLocaleString("en-GB"), millionsSaid = coined((n) => `${number(Math.round(n * 100) / 100)} million`);
const SAYS = Object.freeze({
  eye: [["x-eye-food", (n) => `Food grows there all year: farms make ${n} times as much.`], ["x-eye-come", (n) => `${n}% more people want to move there.`]],
  diamond: [["x-diamond-each", (n) => `Every Mine there also digs diamonds, worth ${millionsSaid(n)} a month on Earth.`]],
  living: [["x-living-seeds", (n) => `Once people of yours live there it gives living seeds, on the 1st of each month: ${n}.`]],
  broken: [["x-broken-metal", (n) => `Metal lies open there: mines dig ${n} times as much.`], ["x-broken-build", (n) => `Building there costs ${n}% less.`]],
  aurora: [["x-aurora-power", (n) => `Once people of yours live there it gives everything round its star ${n}% of the power it is short of.`]],
  twins: [["", () => "Two worlds for one journey: you can settle both."]],
  second: [["", () => "Two worlds for one journey: you can settle both."]],
  tail: [["x-tail-fuel", (n) => `Once people of yours live there, fleets that call at its star get ${n}% of their fuel for nothing.`]],
  vast: [["x-vast-ships", (n) => `It has docks in its rings, so no Shipyard is needed. Ships are built there ${n} times as fast.`]],
});
/** { name, says: [what it gives him] } of an exotic world, or null. */
export const exoticCard = (world, place) => {
  const kind = exoticAt(place); if (!kind) return null;
  return { name: (EXOTICS[kind] || EXOTICS.twins).name, says: SAYS[kind].flatMap(([id, say]) => (id && !(has(world, id) > 0) ? [] : [say(id ? number(ruleNumber(world, id)) : "")])) };
};
