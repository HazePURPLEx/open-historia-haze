/*! Open Historia — what the space age earns and costs © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every sum of money of it, the parts' own rows put together (parts.js), and what they come to on a day. A day's money is counted in whole
// pence and thousandths of one, all whole numbers, so that it is the same to the penny however the days are cut: what is left under a penny is
// kept on the record (`pence`) for the day after. Pure.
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
