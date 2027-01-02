/*! Open Historia — a trip and the money it brought © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// His Bank has one line for all that his ships found in a skip ("What your ships found"). Which of them brought what is read here from their own days, so the line, and all that reads it, stays as it is.
// Changes no sum and tells the AI nothing.
import { findWorth, happened, SHIPS_FOUND } from "../space/program.js";

const near = (a, b) => Math.abs(a - b) < 1;
const tripOf = (row) => ({ id: row.id, name: row.name, place: row.place, pounds: findWorth(row) });
const paidBy = (world, date) => happened(world, "", date).filter((row) => findWorth(row) > 0);

// For each such line of `ledger` (oldest first, as it is kept), the trips it is made of: a Map of line -> [{ id, name, place, pounds }], the newest first. A line whose sum his ships' days don't
// come to, one from before a base was given up say, has none.
export const tripsBehind = (world, ledger) => {
  const lines = (ledger || []).filter((line) => line.text === SHIPS_FOUND && line.amount > 0), behind = new Map(); if (!lines.length) return behind;
  const rows = paidBy(world, lines.at(-1).date);
  lines.forEach((line, n) => {
    const after = n ? lines[n - 1].date : "", own = []; let sum = 0;
    for (let at = rows.length - 1; at >= 0 && !near(sum, line.amount); at -= 1) { const row = rows[at]; if (row.date > line.date) continue; if (row.date <= after) break; own.push(row); sum += findWorth(row); }
    if (own.length && near(sum, line.amount)) behind.set(line, own.map(tripOf));
  });
  return behind;
};
// What one ship has brought him by a day, in pounds.
export const broughtBy = (world, id, date) => paidBy(world, date).filter((row) => row.id === id).reduce((sum, row) => sum + findWorth(row), 0);
