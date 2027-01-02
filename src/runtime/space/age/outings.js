/*! Open Historia — what he has found on an empty planet on foot © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On a planet with something to find (WHERE) it lies at one fixed place, there before anybody came and another one in each new game (placeOfFinds). What he does there is played out on the ground itself (Game/Space/made/finds/); this
// keeps what is left of it once he goes. The storms of a planet are its weather (weather.js) and aren't kept at all.
//
//   age.outings   { "<planet>": { lng, lat, turn, found: [what he has picked up or looked at], open: the hall stands, home: the clock is aboard } }
//
// The clock is a relic like any other (relics.js) from the day it is aboard: he can sell it or put it on show. Every number is on the Rules & AI page (runtime/rules/numbers.js SPACE_FINDS). Nothing is told to the AI
// but what it is told of every relic. Pure.
import { ruleHolds, ruleNumber } from "../../rules/numbers.js";
import { placeAt } from "../places.js";
import { diceOf, spotsOn } from "./fixedPlaces.js";
import { ageOf, withAgeOn } from "./record.js";
import { WEATHER, weatherOn } from "./weather.js";

/** The planets that have something to find so far, each with what is played there. */
export const WHERE = Object.freeze({ "p:trappist-1:1": "desert" });
const THINGS = ["recorder", "star", "bones", "clock"], six = (v) => Math.round(v * 1e6) / 1e6, fits = (at) => [at?.lng, at?.lat, at?.turn].every(Number.isFinite);
/** Where it lies: { lng, lat, turn } in degrees, in the middle of the belt where that planet's storms go by; or null. */
export const placeOfFinds = (world, place) => { if (!WHERE[place]) return null; const dice = diceOf(world), belt = weatherOf(world, place)?.belt, [one] = spotsOn({ dice, place, what: "finds", belt: belt ? [belt.lat - belt.half * 0.4, belt.lat + belt.half * 0.4] : [-60, 60] }); return { lng: one.lng, lat: one.lat, turn: one.turn }; };
/** What he has done there: { lng, lat, turn, found, open, home }, or null where he has done nothing yet. */
export const outingOn = (world, place) => { const had = ageOf(world).outings[place]; return fits(had) ? { ...had, found: (Array.isArray(had.found) ? had.found : []).filter((one) => THINGS.includes(one)), open: Boolean(had.open), home: Boolean(had.home) } : null; };
/** It is so there now. `its`: as outingOn gives it. */
export const withOuting = (world, place, its, when) => {
  if (!WHERE[place] || !fits(its)) return world; const was = outingOn(world, place), home = Boolean(its.home);
  const row = { lng: six(its.lng), lat: six(its.lat), turn: Math.round(its.turn) || 0, found: THINGS.filter((one) => its.found.includes(one)), ...(its.open ? { open: true } : {}), ...(home ? { home: true } : {}) };
  return withAgeOn(world, when.date, (age) => ({ outings: { ...age.outings, [place]: row }, ...(home && !was?.home ? { relics: { ...age.relics, [`${place}#clock`]: { on: when.date, is: "clock" } } } : {}) }));
};
/** The numbers of a storm as they are in this scenario: Game/Space/made/finds/outing.js USUAL, and for weather.js weatherOn { often, long }, in hours. (A number taken out: no storm comes, or his suit holds for ever.) */
export const stormRules = (world) => {
  const n = (id) => ruleNumber(world, id), often = n("f-storm-often"), long = n("f-storm-long"), lasts = n("f-suit-lasts");
  return { often: often > 0 && long > 0 ? often : Infinity, long: Math.max(0.1, long), suit: { lasts: lasts > 0 ? lasts : 0, mends: Math.max(0.1, n("f-suit-mends")) }, push: ruleHolds(world, "f-storm-push"), blind: ruleHolds(world, "f-storm-blind"), sleeps: ruleHolds(world, "f-pillars") };
};
/** The weather of a planet in this game, or null: the same one wherever it is asked for, so it is kept while that is so. */
let had = { key: "", is: null };
export const weatherOf = (world, place) => { if (!WEATHER[place]) return null; const { often, long } = stormRules(world), dice = diceOf(world), key = [place, dice, often, long].join("|"); if (had.key !== key) had = { key, is: weatherOn(place, { dice, radius: 6371e3 * Math.cbrt(placeAt(place)?.heavy || 0.3), often, long }) }; return had.is; };
