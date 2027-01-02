/*! Open Historia — what the space age earns and costs © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every sum of money of it, the parts' own rows put together (parts.js), and what they come to on a day. A day's money is counted in whole
// pence and thousandths of one, all whole numbers, so that it is the same to the penny however the days are cut: what is left under a penny is
// kept on the record (`pence`) for the day after.
// There are two purses: his credits, for everything beyond the Earth, and the money of home, for what is paid on the Earth or by it (a row with `home`; satellites, rockets and
// bases of the first years). Neither ever pays for the other. Each is gone through by the day (walletOf, payDay): what the day brings comes first, then what is up there takes what
// it needs, down to nothing and never further, and then the rows that `waits` (research, in space and on the Earth) are paid in whole days, or not at all that day. Pure.
import { fortuneOf, isCountrys, withFortune } from "../purse.js";
import { spaceHolds, withSpaceHeld } from "./credits.js";
import { partsOf } from "./parts.js";

const MONTH = 365 / 12;
// So much a month on a day: [{ key, name, amount }], in thousandths of a credit, or with `home`, which is always something that comes in, in pounds.
export const monthOfAge = (world, date) => (world?.hisSpace?.age ? partsOf(world).flatMap((part) => part.month?.(world, date) || []).filter((row) => row && Number.isFinite(row.amount) && row.amount !== 0) : []);

// A purse the days are put in: { in, out, home, spent } in whole pence, `home` what came in at home and `spent` what research took there, and the thousandths over.
export const purse = (pence) => ({ in: 0, out: 0, home: 0, spent: 0, over: { in: pence.in, out: pence.out, home: pence.home || 0 } });
export const intoPurse = (all, rows) => {
  for (const { amount, home } of rows) {
    const side = home ? "home" : amount > 0 ? "in" : "out", pence = (Math.abs(amount) / MONTH) * 100, whole = Math.floor(pence), over = all.over[side] + Math.round((pence - whole) * 1000);
    all[side] += whole + Math.floor(over / 1000); all.over[side] = over % 1000;
  }
  return all;
};

// --- What he holds, by the day ---------------------------------------------------------------------------------------------------------------
// { home, space }, each { has, in, given, out, waited, short, spent }, all in pence: `has` what he holds (null where the game keeps no fortune of his: then all of it is paid), `given` what a country puts by for
// space that day (purse.js, `near.given`), what came in and went out (`waited`: how much of that was for what waits, research), what he had nothing left to pay with, and what the parts paid for themselves on a
// day (a district begun). A country has one purse for both: the same one stands under either name.
const penceOf = (has) => (Number.isFinite(has) && has !== null ? Math.max(0, Math.round(has * 100)) : null), pot = (has) => ({ has, in: 0, given: 0, out: 0, waited: 0, short: 0, spent: 0 });
export const holdingOf = (world, player) => penceOf(fortuneOf(world, player));
export const walletOf = (world, player) => { const home = pot(holdingOf(world, player)); return { home, space: home.has === null || isCountrys(world, player) ? home : pot(penceOf(spaceHolds(world, player))) }; };
// A month's rows as a day needs them: those paid as they come, and what a day of the ones that wait costs, in whole pence.
export const byTheDay = (rows) => ({ rows: rows.filter((row) => !row.waits), waits: Object.fromEntries([["space", false], ["home", true]].map(([key, home]) => [key, rows.reduce((sum, row) => sum + (row.waits && Boolean(row.home) === home ? Math.round((Math.abs(row.amount) / MONTH) * 100) : 0), 0)])) });
// One day of it, `all` being the space age's own purse and `near` what the rest of his space brings and costs that day, at home. Whether what waits was paid, of each purse: { space, home }.
export const payDay = ({ home, space }, all, { rows, waits }, near = null) => {
  const was = { in: all.in, out: all.out, home: all.home }; intoPurse(all, rows);
  const comes = (purse, sum, given = 0) => { purse.in += sum; if (purse.has !== null) { purse.given += given; purse.has += sum + given; } };
  const goes = (purse, sum) => { const paid = purse.has === null ? sum : Math.min(purse.has, sum); if (purse.has !== null) purse.has -= paid; purse.out += paid; purse.short += sum - paid; };
  comes(home, all.home - was.home + (near?.in || 0), near?.given || 0); comes(space, all.in - was.in);
  goes(home, near?.out || 0); goes(space, all.out - was.out);
  const paid = (purse, sum) => { if (purse.has !== null && sum > purse.has) return false; goes(purse, sum); purse.waited += sum; return true; };
  const done = { space: paid(space, waits.space), home: paid(home, waits.home) }; if (done.space) all.out += waits.space; if (done.home) all.spent += waits.home; return done;
};
// The world with his purses at so many pence, with no line for it in his ledger: that is written once, for the whole of the skip (program.js).
export const holdingNow = (world, player, pence) => { const now = holdingOf(world, player); return pence === null || now === null || now === pence ? world : withFortune(world, player, (pence - now) / 100, world.character?.settings?.fortuneStat || "fortune").world; };
export const spaceNow = (world, player, { home, space }) => { if (space === home || space.has === null) return world; const now = penceOf(spaceHolds(world, player)); return now === space.has ? world : withSpaceHeld(world, player, (space.has - now) / 100); };
// What the parts do on a day, done with what he holds that day; and what they paid for by themselves.
export const withWallet = (world, player, wallet, change) => {
  if (wallet.home.has === null) return change(world);
  const { home, space } = wallet, start = spaceNow(holdingNow(world, player, home.has), player, wallet), next = change(start);
  for (const [purse, holds] of [[home, holdingOf], ...(space === home ? [] : [[space, (now) => penceOf(spaceHolds(now, player))]])]) { const spent = holds(start, player) - holds(next, player); purse.has -= spent; purse.spent += spent; }
  return next;
};
