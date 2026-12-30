/*! Open Historia — the space age's days, worked out © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One call for a skip, from settleSpace (program.js). It goes from one day on which something happens to the next, and what is between them is
// money by the day: so ten years cost as little as what happened in them, and a year is the same in one skip and in 365. It knows nothing of what
// the parts do: parts.js says what each gives, and what each must mind. Pure.
import { addGameDays, diffGameDays, isGameDate } from "../../gameDates.js";
import { roomToAsk } from "../../waiting.js";
import { normalizeSpace } from "../atWork.js";
import { asKept } from "./kept.js";
import { byTheDay, monthOfAge, payDay, purse, walletOf, withWallet } from "./money.js";
import { partsOf } from "./parts.js";
import { ageOf, withAge } from "./record.js";

// (Made as it is asked for: the files of the parts ask for one another, and money.js may not have been read yet.)
const noRows = () => byTheDay([]);

// { world, money: { in, out }, happened }. Money to the penny, of both purses: it is for settleSpace to pay, by the wallet. What a part pays for itself on a
// day (a ship begun) it has paid already.
//   each(day, world)    told each day it stops at, for whoever needs it as it stood then (skies.js); it ends on that day where that gives "stop"
//   wallet, near        what he holds as the days go by (money.js), and near(world, day) → { in, out } in pence for what of his space is not the age's
// Research moves only for the days he has paid for (`paid`, parts.js): `unpaid` on the record is the day since when he couldn't.
export const settleAge = (...of) => { const days = ageDays(...of); let at = days.next(); while (!at.done) at = days.next(); return at.value; };
// The same, a stretch of days at a time, for whoever lets the page breathe between them (stopped.js).
export const ageDays = function* (world, player, from, to, each = null, wallet = walletOf(world, player), near = null) {
  const none = { world, money: { in: 0, out: 0 }, happened: [] };
  if (!isGameDate(from) || !isGameDate(to)) return none;
  // (A base of his alone is enough: what is told of it begins the record. And never the same day twice.)
  const { on, pence, unpaid } = ageOf(world), has = Boolean(world?.hisSpace?.age || normalizeSpace(world?.hisSpace).bases.length), start = !has || on > to ? to : on > from ? on : from, all = purse(pence);
  if (near) for (let day = addGameDays(from, 1); day <= start; day = addGameDays(day, 1)) payDay(wallet, purse(pence), noRows(), near(world, day));
  if (!has || !(to > start)) return none;
  const parts = partsOf(), kept = parts.map((part) => part.begin?.(world, player, start)), happened = [];
  let next = world, at = start, still = unpaid, brings = null;
  // (Money that came to him on the very day he had none pays for that day yet.)
  if (still === start && payDay(wallet, all, { rows: [], waits: byTheDay(monthOfAge(world, start)).waits })) still = "";
  const spend = (day, rows) => { const paid = payDay(wallet, all, rows, near?.(next, day)); still = paid ? "" : still || day; return paid ? 1 : 0; };
  while (at < to) {
    const age = ageOf(next), tomorrow = addGameDays(at, 1);
    // (What is overdue is done the day after, and never missed.)
    const day = parts.reduce((soonest, part, n) => { const due = part.nextDay?.(age, at, kept[n]) || ""; return isGameDate(due) && due < soonest ? (due > at ? due : tomorrow) : soonest; }, to);
    // (What a month brings changes only on a day something is due, parts.js: so the quiet days between go by what was read on the day before them.)
    const quiet = diffGameDays(at, day) - 1, read = () => byTheDay(monthOfAge(next, tomorrow)), rows = quiet <= 0 ? null : brings ? asKept("a day's money", brings, read) : read();
    let paid = still ? 0 : 1;
    for (let n = 1; n <= quiet; n += 1) paid += spend(addGameDays(at, n), rows);
    next = withWallet(next, player, wallet, (now) => parts.reduce((was, part, n) => { const done = part.onDay?.(was, day, { from: at, player, kept: kept[n], paid, room: (then) => roomToAsk(then, { date: day }) }); if (done?.happened?.length) happened.push(...done.happened); return done?.world || was; }, now));
    brings = byTheDay(monthOfAge(next, day)); spend(day, brings);
    at = day;
    parts.forEach((part, n) => part.after?.(next, day, kept[n]));
    // (Whoever is told may have it end there: the days until then are the same however far it was to go.)
    if (each?.(day, next) === "stop") to = day;
    yield day;
  }
  return { world: withAge(next, () => ({ on: to, pence: all.over, unpaid: still })), money: { in: (all.in + all.home) / 100, out: all.out / 100 }, happened };
};
