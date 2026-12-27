/*! Open Historia — what is over the countries on each day of a skip © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A skip's days (countryDays.js) are gone through with the world as its start or its end has it, and his fleets come and go within it. So what he has up
// there is worked out for those days here, once, from how it stood when the skip began: a fleet counts in a war from the day it is over it, and a year in
// one skip is the same as in 365. Pure.
import { touchesEarth } from "./aloft.js";
import { settleAge } from "./settle.js";

// (date) → his space on that day; or null where nothing of his up there does anything on Earth, and nothing is to be put in.
export const skiesOf = (world, from, to) => {
  if (!touchesEarth(world)) return null;
  const days = [[from, world.hisSpace]];
  settleAge(world, String(world.person?.name || ""), from, to, (day, next) => days.push([day, next.hisSpace]));
  return (date) => (days.findLast(([day]) => day <= date) || days[0])[1];
};
