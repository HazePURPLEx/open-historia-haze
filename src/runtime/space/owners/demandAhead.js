/*! Open Historia — the first demand somebody in space will make in the days of a skip © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What stops a skip is worked out before it begins, from the records as they are (votes.js dayThatStops). A demand that is made in the middle of it isn't in them yet, so a long one went past the day it was made and
// the day they came. So the days of space are gone through once beforehand, and nothing of that is kept: the skip that then ends on that day comes to the same by itself (months.js draws by the day). Under the one
// rule "n-due" (dueStops.js). Nothing is told to the AI. Pure.
import { isGameDate } from "../../gameDates.js";
import { ruleHolds } from "../../rules/numbers.js";
import { normalizeSpace } from "../atWork.js";
import { spaceDays } from "../program.js";
import { rivalsWaiting } from "./waits.js";

const DUE = "n-due", demandsOn = (world) => rivalsWaiting(world).filter(({ stops }) => stops);
// (Whoever has nothing up there and owes nothing is asked for nothing.)
const hasAny = (world) => { const { bases } = normalizeSpace(world.hisSpace); return bases.some(({ closed }) => !closed) || Boolean(world.hisSpace?.age?.colonies?.length) || Boolean(world.spaceShared?.loans?.length); };
/** A generator, for besideThePage: { date, name } of the first demand made after `from` and up to `to`, or null. */
export const demandAhead = function* (world, player, { from = "", to = "" } = {}) {
  if (!(world?.spaceShared?.rivals || world?.spaceRivals) || !isGameDate(from) || !isGameDate(to) || !(from < to) || !ruleHolds(world, DUE) || !hasAny(world)) return null;
  const had = new Set(demandsOn(world).map(({ id }) => id)); let found = null;
  yield* spaceDays(world, player, from, to, { until: (day, now) => { if (!found) { const one = demandsOn(now).find(({ id }) => !had.has(id)); if (one) found = { date: day, name: one.says }; } return Boolean(found); } });
  return found;
};
