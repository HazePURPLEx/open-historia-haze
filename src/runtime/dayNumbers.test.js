/*! Open Historia — a day's number, by sums alone © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { formatGameDate, gameDateDayNumber, gameDateFromDayNumber } from "./gameDates.js";

// What Date says, which knows the same calendar (its year 0 is 1 BC).
const byDate = (day) => { const date = new Date(day * 86400000), year = date.getUTCFullYear(); return { year: year <= 0 ? year - 1 : year, month: date.getUTCMonth() + 1, day: date.getUTCDate() }; };

test("a day's number and its date are the same as Date's, before Christ and after, and lead back to each other", () => {
  const days = []; for (let day = -1_200_000; day < 1_200_000; day += 97) days.push(day); for (let day = -719_600; day < -718_700; day += 1) days.push(day); for (let day = 10_900; day < 11_100; day += 1) days.push(day);
  for (const day of days) { const date = gameDateFromDayNumber(day); assert.deepEqual(date, byDate(day), String(day)); assert.equal(gameDateDayNumber(formatGameDate(date)), day); }
});
