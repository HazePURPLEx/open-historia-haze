/*! Open Historia — what the space age earns and costs © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every sum of money of it, the parts' own rows put together (parts.js), and what they come to on a day. A day's money is counted in whole
// pence and thousandths of one, all whole numbers, so that it is the same to the penny however the days are cut: what is left under a penny is
// kept on the record (`pence`) for the day after.
// What he holds is gone through by the day as well (walletOf, payDay): what the day brings comes first, then what is up there takes what it needs, down to
// nothing and never further, and then a row that `waits` (research) is paid in whole days, or not at all that day. Pure.
import { fortuneOf, withFortune } from "../purse.js";
import { partsOf } from "./parts.js";

const MONTH = 365 / 12;
// Pounds a month on a day: [{ key, name, amount }].
export const monthOfAge = (world, date) => (world?.hisSpace?.age ? partsOf().flatMap((part) => part.month?.(world, date) || []).filter((row) => row && Number.isFinite(row.amount) && row.amount !== 0) : []);

// A purse the days are put in: { in, out } in whole pence, and the thousandths over.
export const purse = (pence) => ({ in: 0, out: 0, over: { in: pence.in, out: pence.out } });
export const intoPurse = (all, rows) => {
  for (const { amount } of rows) {
    const side = amount > 0 ? "in" : "out", pence = (Math.abs(amount) / MONTH) * 100, whole = Math.floor(pence), over = all.over[side] + Math.round((pence - whole) * 1000);
    all[side] += whole + Math.floor(over / 1000); all.over[side] = over % 1000;
  }
  return all;
};

// --- What he holds, by the day ---------------------------------------------------------------------------------------------------------------
// { has, in, given, out, waited, short, spent }, all in pence: `given` what a country puts by for space that day (purse.js, `near.given`), what he holds (null where the game keeps no fortune of his: then all of it is paid), what came in and
// went out (`waited`: how much of that was for what waits, research), what he had nothing left to pay with, and what the parts paid for themselves on a day (a district begun).
export const holdingOf = (world, player) => { const has = fortuneOf(world, player); return Number.isFinite(has) && has !== null ? Math.max(0, Math.round(has * 100)) : null; };
export const walletOf = (world, player) => ({ has: holdingOf(world, player), in: 0, given: 0, out: 0, waited: 0, short: 0, spent: 0 });
// A month's rows as a day needs them: those paid as they come, and what a day of the ones that wait costs, in whole pence.
export const byTheDay = (rows) => ({ rows: rows.filter((row) => !row.waits), waits: rows.reduce((sum, row) => sum + (row.waits ? Math.round((Math.abs(row.amount) / MONTH) * 100) : 0), 0) });
// One day of it, `all` being the space age's own purse and `near` what the rest of his space brings and costs that day. Whether what waits was paid.
export const payDay = (wallet, all, { rows, waits }, near = null) => {
  const was = { in: all.in, out: all.out }; intoPurse(all, rows);
  const gained = all.in - was.in + (near?.in || 0), owed = all.out - was.out + (near?.out || 0);
  wallet.in += gained;
  if (wallet.has === null) { wallet.out += owed + waits; wallet.waited += waits; all.out += waits; return true; }
  const given = near?.given || 0; wallet.given += given;
  wallet.has += gained + given; const paid = Math.min(wallet.has, owed); wallet.has -= paid; wallet.out += paid; wallet.short += owed - paid;
  if (waits > wallet.has) return false;
  wallet.has -= waits; wallet.out += waits; wallet.waited += waits; all.out += waits; return true;
};
// The world with his fortune at so many pence, with no line for it in his ledger: that is written once, for the whole of the skip (program.js).
export const holdingNow = (world, player, pence) => { const now = holdingOf(world, player); return pence === null || now === null || now === pence ? world : withFortune(world, player, (pence - now) / 100, world.character?.settings?.fortuneStat || "fortune").world; };
// What the parts do on a day, done with what he holds that day; and what they paid for by themselves.
export const withWallet = (world, player, wallet, change) => {
  if (wallet.has === null) return change(world);
  const start = holdingNow(world, player, wallet.has), had = holdingOf(start, player), next = change(start), spent = had - holdingOf(next, player);
  wallet.has -= spent; wallet.spent += spent;
  return next;
};
