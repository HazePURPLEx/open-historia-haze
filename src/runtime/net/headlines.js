/*! Open Historia — the headlines he writes for a side of a vote © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The news of a country he controls (news.js), pointed at a side of a vote there: `at` has "<the vote>: <the side>". The side gains a little every day
// till the vote, so one long skip and many short ones come to the same, and what it gained stays when he stops. Pure.
import { compareGameDates } from "../gameDates.js";
import { withThe } from "../hisOffice.js";
import { votesToCome, withHeadlines } from "../votes.js";
import { clean, fold } from "./kept.js";
import { MONTH, NEWS } from "./numbers.js";
import { running } from "./running.js";

export const forSide = (vote, side) => clean(`${vote.name}: ${side.name}`);
// The vote and the side a row's headlines are pointed at, while there is such a vote still to come: { vote, side } or null.
export const sideFor = (world, row, { date, beats = [] }) => {
  for (const vote of row.at.length ? votesToCome(world, row.country, { date, beats }) : []) { const side = vote.sides.find((one) => fold(forSide(vote, one)) === fold(row.at[0])); if (side) return { vote, side }; }
  return null;
};
// A step of a skip's days (countryDays.js), before the votes are counted: the first day belongs to the skip that ended on it.
export const headlinesDay = (state, { date, from, beats }) => {
  if (!state.world?.net || compareGameDates(date, from) <= 0) return state;
  const world = running(state.world).filter((row) => row.system === "news" && row.use === "control").reduce((next, row) => {
    const found = sideFor(next, row, { date, beats });
    return found ? withHeadlines(next, { id: found.vote.id, side: found.side.name, points: NEWS.vote / MONTH, what: `The headlines in ${withThe(row.country)}` }, { date, beats }) : next;
  }, state.world);
  return world === state.world ? state : { ...state, world };
};
