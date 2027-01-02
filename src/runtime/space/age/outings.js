/*! Open Historia — what he has found on an empty planet on foot © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On a planet with something to find (WHERE) it lies near the place where his ship first stood on open ground, and stays there. What he does there is played out on the ground itself (Game/Space/made/finds/); this
// keeps what is left of it once he goes.
//
//   age.outings   { "<planet>": { lng, lat, turn, found: [what he has picked up or looked at], open: the hall stands, home: the clock is aboard } }
//
// The clock is a relic like any other (relics.js) from the day it is aboard: he can sell it or put it on show. Every number is on the Rules & AI page (runtime/rules/numbers.js SPACE_FINDS). Nothing is told to the AI
// but what it is told of every relic. Pure.
import { ruleHolds, ruleNumber } from "../../rules/numbers.js";
import { ageOf, withAgeOn } from "./record.js";

/** The planets that have something to find so far, each with what is played there. */
export const WHERE = Object.freeze({ "p:trappist-1:1": "desert" });
const THINGS = ["recorder", "star", "bones", "clock"], six = (v) => Math.round(v * 1e6) / 1e6, fits = (at) => [at?.lng, at?.lat, at?.turn].every(Number.isFinite);
/** What he has done there: { lng, lat, turn, found, open, home }, or null where he has never landed. */
export const outingOn = (world, place) => { const had = ageOf(world).outings[place]; return fits(had) ? { ...had, found: (Array.isArray(had.found) ? had.found : []).filter((one) => THINGS.includes(one)), open: Boolean(had.open), home: Boolean(had.home) } : null; };
/** It is so there now. `its`: as outingOn gives it. */
export const withOuting = (world, place, its, when) => {
  if (!WHERE[place] || !fits(its)) return world; const was = outingOn(world, place), home = Boolean(its.home);
  const row = { lng: six(its.lng), lat: six(its.lat), turn: Math.round(its.turn) || 0, found: THINGS.filter((one) => its.found.includes(one)), ...(its.open ? { open: true } : {}), ...(home ? { home: true } : {}) };
  return withAgeOn(world, when.date, (age) => ({ outings: { ...age.outings, [place]: row }, ...(home && !was?.home ? { relics: { ...age.relics, [`${place}#clock`]: { on: when.date, is: "clock" } } } : {}) }));
};
/** The numbers of a storm as they are in this scenario: Game/Space/made/finds/outing.js USUAL. (A number taken out: no storm comes, or his suit holds for ever.) */
export const stormRules = (world) => {
  const n = (id) => ruleNumber(world, id), calm = n("f-storm-calm"), blows = n("f-storm-blows"), comes = Math.max(1, n("f-storm-seen")), lasts = n("f-suit-lasts");
  return { storm: { first: calm + 15, calm, again: Number.isFinite(calm) ? Math.min(25, calm) : calm, comes, sets: Math.min(5, comes), blows, fades: 9 }, suit: { lasts: lasts > 0 ? lasts : 0, mends: Math.max(0.1, n("f-suit-mends")) }, push: ruleHolds(world, "f-storm-push"), blind: ruleHolds(world, "f-storm-blind"), sleeps: ruleHolds(world, "f-pillars") };
};
