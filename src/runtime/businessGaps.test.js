// The business system's gaps (review, 2026-12-16; "Right fix 1 2 3", HazePURPLEx): a broke business's bills are owed
// and hurt it; every kind has a ceiling; customers leave.
import test from "node:test";
import assert from "node:assert/strict";
import { withVentureArrears } from "./businessPeriod.js";
import { readFileSync } from "node:fs";
import { churnOf, growthOf, reachOf, settleVentures, UNPAID_QUALITY } from "./ventures.js";

const app = (extra = {}) => ({ name: "Z-Bills", kind: "app", stage: "big", audience: 4000, quality: 100, momentum: "steady", subscription: 10, paying: 100, ...extra });

test("customers leave: the kind's churn, halved at top quality, more with the price and while falling", () => {
  assert.equal(churnOf(app()), 0.025);
  assert.equal(Math.round(churnOf(app({ quality: 0 })) * 1000) / 1000, 0.075);
  assert.equal(churnOf(app({ subscription: 40 })), 0.05);
  assert.equal(churnOf(app({ subscription: 1000 })), 0.05, "never more than twice for its price");
  assert.equal(Math.round(churnOf(app({ momentum: "falling" })) * 10000) / 10000, 0.0375);
  assert.equal(churnOf({ kind: "book", quality: 50 }), 0, "a book's readers bought it once");
  assert.ok(growthOf(app({ quality: 20, momentum: "falling", audience: 4000 }), 30).monthly < growthOf(app({ quality: 20, momentum: "falling", audience: 4000 }), 30).monthly + 4000 * churnOf(app({ quality: 20, momentum: "falling" })));
});

test("every kind has a ceiling where none is set, and growth slows towards it", () => {
  assert.equal(reachOf(app()), 30000000);
  assert.equal(reachOf(app({ market: 5000 })), 5000);
  assert.equal(reachOf({ kind: "other" }), 0, "none for one the game cannot size");
  const near = settleVentures({ ventures: [app({ audience: 29999000, staff: 6000 })] }, "2016-03-01", "2016-03-31").ventures.ventures[0];
  assert.ok(near.audience <= 30000000);
});

test("bills left unpaid are owed: charged first next time, half the staff walk, quality and momentum fall", () => {
  const settled = settleVentures({ ventures: [app({ owed: 500, staff: 4, momentum: "rising", quality: 90, costs: 300 })] }, "2016-03-01", "2016-03-08");
  const after = settled.ventures.ventures[0];
  assert.equal(after.staff, 2);
  assert.equal(after.quality, 90 - UNPAID_QUALITY);
  assert.equal(after.momentum, "falling");
  assert.ok(!("owed" in after), "charged again now; owed again only if still unpaid");
  assert.ok(settled.costs[0].amount >= 500);
  assert.ok(settled.notes.some((note) => /500.* of its bills unpaid, 2 of its staff walked out/.test(note)));
  // The skip keeps what is still unpaid on it, and the record's settings with it.
  const days = readFileSync(new URL("./businessDays.js", import.meta.url), "utf8");
  assert.match(days, /withVentureArrears\(next\.ventures, entry, short\)/);
  const record = { ...settled.ventures, settings: { manager: "Alex" } };
  const unpaid = withVentureArrears(record, settled.costs[0], 40);
  assert.equal(unpaid.ventures[0].owed, 40);
  assert.equal(unpaid.ventures[0].last.short, 40);
  assert.deepEqual(unpaid.settings, record.settings);
});

test("what it owes from before is charged again, and isn't told as a loss of these days as well", () => {
  const settled = settleVentures({ ventures: [app({ owed: 5000, staff: 0, audience: 0, quality: 90, costs: 300 })] }, "2016-03-01", "2016-03-08"), after = settled.ventures.ventures[0];
  assert.ok(settled.costs[0].amount > 5000);
  assert.ok(after.earned < 0 && after.earned > -300, String(after.earned));
  assert.equal(after.history.at(-1).earned, after.earned);
});
