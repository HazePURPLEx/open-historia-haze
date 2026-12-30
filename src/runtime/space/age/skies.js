/*! Open Historia — what is over the countries on each day of a skip © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A skip's days (countryDays.js) are gone through with the world as its start or its end has it, and his fleets come and go within it. So what he has up
// there is worked out for those days here, once, from how it stood when the skip began: a fleet counts in a war from the day it is over it, and a year in
// one skip is the same as in 365. Pure.
import { touchesEarth } from "./aloft.js";
import { ageDays } from "./settle.js";

// (One skip goes through the same days of the same world three times: for its story, its wars and its books. They are worked out for the first, and kept
// for as long as the world is that one, with every part of it as it was. The last ones alone.)
let worked = new WeakMap();
const isSame = (was, world) => { const names = Object.keys(world); return names.length === Object.keys(was).length && names.every((name) => was[name] === world[name]); };

// (date) → his space on that day; or null where nothing of his up there does anything on Earth, and nothing is to be put in.
export const skiesOf = (...of) => { const steps = skiesSteps(...of); let at = steps.next(); while (!at.done) at = steps.next(); return at.value; };
// The same, a stretch of days at a time (countryDays.js).
export const skiesSteps = function* (world, from, to) {
  if (!touchesEarth(world)) return null;
  const had = worked.get(world), days = had && had.from === from && had.to === to && isSame(had.was, world) ? had.days : [[from, world.hisSpace]];
  if (days !== had?.days) {
    yield* ageDays(world, String(world.person?.name || ""), from, to, (day, next) => days.push([day, next.hisSpace]));
    if (days.length > 1) worked = new WeakMap([[world, { from, to, was: { ...world }, days }]]);
  }
  return (date) => (days.findLast(([day]) => day <= date) || days[0])[1];
};
