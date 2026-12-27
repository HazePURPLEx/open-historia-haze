/*! Open Historia — the space age's days, worked out © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One call for a skip, from settleSpace (program.js). It goes from one day on which something happens to the next, and what is between them is
// money by the day: so ten years cost as little as what happened in them, and a year is the same in one skip and in 365. It knows nothing of what
// the parts do: parts.js says what each gives, and what each must mind. Pure.
import { addGameDays, diffGameDays, isGameDate } from "../../gameDates.js";
import { roomToAsk } from "../../waiting.js";
import { normalizeSpace } from "../atWork.js";
import { intoPurse, monthOfAge, purse } from "./money.js";
import { partsOf } from "./parts.js";
import { ageOf, withAge } from "./record.js";

// { world, money: { in, out }, happened }. Money in pounds, to the penny: it is for settleSpace to pay. What a part pays for itself on a day (a
// ship begun) it has paid already.
// `each(day, world)`: told each day it stops at, for whoever needs it as it stood then (skies.js).
export const settleAge = (world, player, from, to, each = null) => {
  const none = { world, money: { in: 0, out: 0 }, happened: [] };
  // (A base of his alone is enough: what is told of it begins the record.)
  if (!(world?.hisSpace?.age || normalizeSpace(world?.hisSpace).bases.length) || !isGameDate(from) || !isGameDate(to)) return none;
  // (Never the same day twice.)
  const { on, pence } = ageOf(world), start = on && on > from ? on : from;
  if (!(to > start)) return none;
  const parts = partsOf(), kept = parts.map((part) => part.begin?.(world, player, start)), all = purse(pence), happened = [];
  let next = world, at = start;
  while (at < to) {
    const age = ageOf(next), tomorrow = addGameDays(at, 1);
    // (What is overdue is done the day after, and never missed.)
    const day = parts.reduce((soonest, part, n) => { const due = part.nextDay?.(age, at, kept[n]) || ""; return isGameDate(due) && due < soonest ? (due > at ? due : tomorrow) : soonest; }, to);
    // (What a month brings changes only on a day something is due, parts.js: so the quiet days between are read once.)
    const quiet = diffGameDays(at, day) - 1, rows = quiet > 0 ? monthOfAge(next, tomorrow) : [];
    for (let n = 0; n < quiet; n += 1) intoPurse(all, rows);
    parts.forEach((part, n) => { const done = part.onDay?.(next, day, { from: at, player, kept: kept[n], room: (now) => roomToAsk(now, { date: day }) }); if (done?.world) next = done.world; if (done?.happened?.length) happened.push(...done.happened); });
    intoPurse(all, monthOfAge(next, day));
    at = day;
    each?.(day, next);
  }
  return { world: withAge(next, () => ({ on: to, pence: all.over })), money: { in: all.in / 100, out: all.out / 100 }, happened };
};
