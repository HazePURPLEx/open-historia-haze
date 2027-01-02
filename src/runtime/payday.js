/*! Open Historia — the payday: what a month brings and costs him, and what he still owes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Everything of his with a fixed rate is paid once, on the 1st: wages, regular money, rent, bills (the owner's yes, 1 January 2027: "Yes to all 4"). Until
// then its days only add up, and what the 1st can't pay stays owed. Both are kept on his sheet (character.js):
//
//   month    [{ key, of, kind, rate, days, interest? }]    the days so far this month at each rate (`rate`: a year), a row for each rate there has been
//            [{ key, of, kind, sum, days, short? }]        or money that is his already and waits for the 1st (a salary one of his companies has paid out; `short`: not all of it)
//   debts    [{ id, of, to, sum, since }]                  what he couldn't pay: `of` the bill it came from, `to` whom or what it is owed to, oldest first
//   taxOwed  a sum                                         the income tax he couldn't pay
//
// The days are counted as they pass, at the rate of that day, so nothing has to be noted when a rate changes: what he left on the 17th has sixteen days
// standing here. A sum is rounded once, as it is paid, so that single days, weeks and months come to the same penny. character.js settleCharacterPeriod
// counts the days and pays; this file has the sums. Pure.
import { compareGameDates, diffGameDays, isGameDate } from "./gameDates.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value, most = 120) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const cents = (value) => (Math.abs(value) >= 9e13 ? Math.round(value) : Math.round(value * 100) / 100);
const total = (rows, of = (row) => row.sum) => cents(rows.reduce((sum, row) => sum + of(row), 0));

export const PAID_IN = Object.freeze(["firm", "salary", "gift", "wages", "income", "rent"]), PAID_OUT = Object.freeze(["cost", "units", "mortgage", "tenancy", "upkeep"]), IN_CASH = "cash";
// What of it is taxed: never a gift, an allowance or cash.
export const TAXED = Object.freeze(["firm", "salary", "wages", "rent"]);
const KINDS = new Set([...PAID_IN, ...PAID_OUT, IN_CASH]);

export const monthRows = (raw) => list(raw).flatMap((row) => {
  const key = clean(row?.key, 160), days = Math.trunc(Number(row?.days)), rate = Number(row?.rate), sum = Number(row?.sum), interest = Number(row?.interest);
  if (!key || !KINDS.has(row.kind) || !(days > 0)) return [];
  const start = { key, of: clean(row.of), kind: row.kind };
  return rate > 0 && Number.isFinite(rate) ? [{ ...start, rate, days, ...(interest > 0 ? { interest } : {}) }] : sum > 0 && Number.isFinite(sum) ? [{ ...start, sum: cents(sum), days, ...(row.short === true ? { short: true } : {}) }] : [];
});
export const debtRows = (raw) => list(raw).flatMap((row, at) => {
  const sum = cents(Number(row?.sum) || 0), of = clean(row?.of, 160), to = clean(row?.to);
  return sum > 0 && of ? [{ id: clean(row.id, 60) || `debt-${at + 1}`, of, to, sum, since: isGameDate(row.since) ? row.since : "" }] : [];
});

// --- The days ------------------------------------------------------------------------------------------------------------------------------------------
const firstAfter = (date) => { const [year, month] = [Number(date.slice(0, -6)), Number(date.slice(-5, -3))]; return `${String(month === 12 ? year + 1 : year).padStart(4, "0")}-${String((month % 12) + 1).padStart(2, "0")}-01`; };
/** The next payday after a day. */
export const nextPayday = (date) => (isGameDate(date) ? firstAfter(date) : "");
/** The days from one date to another, cut at each 1st: [{ from, to, closes }]. */
export const monthsOf = (from, to) => {
  const parts = [];
  if (!isGameDate(from) || !isGameDate(to)) return parts;
  for (let at = from; compareGameDates(at, to) < 0;) { const first = firstAfter(at), closes = compareGameDates(first, to) <= 0, end = closes ? first : to; parts.push({ from: at, to: end, closes }); at = end; }
  return parts;
};
/** Whether a payday falls after `from` and by `to`. */
export const paydayIn = (from, to) => isGameDate(from) && isGameDate(to) && compareGameDates(firstAfter(from), to) <= 0;
/** How many of the days from `from` to `to` something ran that began on `start` and is over on `until` (either may be unknown). */
export const daysRun = (from, to, start = "", until = "") => {
  const begun = isGameDate(start) && compareGameDates(start, from) > 0 ? start : from, end = isGameDate(until) && compareGameDates(until, to) < 0 ? until : to;
  return Math.max(0, diffGameDays(begun, end) || 0);
};
/** The month with more days counted in. */
export const withDays = (month, more) => {
  const rows = [...month];
  for (const row of monthRows(more)) {
    const at = rows.findIndex((one) => one.key === row.key && one.kind === row.kind && one.rate === row.rate && one.interest === row.interest);
    if (at < 0) rows.push(row);
    else rows[at] = { ...row, days: rows[at].days + row.days, ...(row.rate ? {} : { sum: cents(rows[at].sum + row.sum), ...(rows[at].short ? { short: true } : {}) }) };
  }
  return rows;
};
/** What the month comes to, a line for each thing: [{ key, of, kind, amount, days, interest }]. */
export const monthSums = (month) => {
  const by = new Map();
  for (const row of month) {
    const id = `${row.kind}|${row.key}`, had = by.get(id) || { key: row.key, kind: row.kind, exact: 0, days: 0, interest: 0 };
    by.set(id, { ...had, of: row.of, exact: had.exact + (row.rate ? (row.rate * row.days) / 365 : row.sum), days: had.days + row.days, short: had.short || row.short, interest: had.interest + ((row.interest || 0) * row.days) / 365 });
  }
  return [...by.values()].map(({ exact, interest, ...row }) => ({ ...row, amount: cents(exact), interest: cents(interest) })).filter((row) => row.amount);
};

// --- What is owed --------------------------------------------------------------------------------------------------------------------------------------
export const owedIn = (debts) => total(debts);
/** One bill's debt, added to what is owed for it already. */
export const withDebt = (debts, { of, to, sum }, date) => {
  if (!(sum > 0)) return debts;
  if (debts.some((one) => one.of === of)) return debts.map((one) => (one.of === of ? { ...one, to, sum: cents(one.sum + sum) } : one));
  const next = Math.max(0, ...debts.map((one) => Number(/^debt-(\d+)$/.exec(one.id)?.[1]) || 0)) + 1;
  return [...debts, { id: `debt-${next}`, of, to, sum: cents(sum), since: date }];
};
/** Debts paid out of `room`, the oldest first: { debts, paid: [{ to, amount }], left }. */
export const debtsPaid = (debts, room) => {
  let left = Math.max(0, room);
  const paid = [], rest = [];
  for (const one of debts) {
    const amount = cents(Math.min(one.sum, left));
    left = cents(left - amount);
    if (amount > 0) paid.push({ to: one.to, amount });
    if (one.sum > amount) rest.push({ ...one, sum: cents(one.sum - amount) });
  }
  return { debts: rest, paid, left };
};
/** What this month's bills and his debts come to beyond what he has earned towards them: what spending that goes on by itself leaves alone. */
export const heldForBills = (character) => {
  const sums = monthSums(monthRows(character?.month)), out = total(sums.filter((row) => PAID_OUT.includes(row.kind)), (row) => row.amount), earned = total(sums.filter((row) => !PAID_OUT.includes(row.kind)), (row) => row.amount);
  return Math.max(0, cents(out - earned + owedIn(debtRows(character?.debts)) + Math.max(0, Number(character?.taxOwed) || 0)));
};
/** All he owes that the game knows of: the bills, his tax and the months his own mortgages are behind (`his`: which of his things are his own). */
export const owesInAll = (character, his = (item) => !item.heldBy) => cents(owedIn(debtRows(character?.debts)) + Math.max(0, Number(character?.taxOwed) || 0) + list(character?.possessions).filter((item) => item?.arrears > 0 && his(item)).reduce((sum, item) => sum + item.arrears * (Number(item.payment) || 0), 0));
