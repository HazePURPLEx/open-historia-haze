// "what is the point of having staff?" (HazePURPLEx, 2026-12-16): a business that does not sell order by order needs
// staff as it grows; short of them it grows slower and its quality slips; JAX hires to the need.
import test from "node:test";
import assert from "node:assert/strict";
import { churnOf, companyBoost, growthOf, settleVentures, staffCover, staffNeeded, STAFF_SHORT_GROWTH, workOn } from "./ventures.js";

const app = (extra = {}) => ({ name: "Z-Bills", kind: "app", stage: "big", audience: 27000, quality: 90, momentum: "steady", market: 0, subscription: 10, paying: 100, ...extra });

test("one staff for each of its kind's share of its audience; a COO stretches it; none for orders or under the first", () => {
  assert.equal(staffNeeded(app()), 5);
  assert.equal(staffNeeded(app({ audience: 4999 })), 0);
  assert.equal(staffNeeded(app(), companyBoost([{ name: "Cy", role: "COO", salary: 1, rating: 3 }])), 4);
  assert.equal(staffNeeded({ kind: "business", stage: "launched", audience: 9000, orders: 1 }), 0, "a café's staff are its orders'");
  assert.equal(staffNeeded(app({ stage: "building" })), 0);
  assert.equal(staffCover(app({ staff: 3 })), 0.6);
  assert.equal(staffCover(app({ staff: 9 })), 1);
});

test("short-staffed it grows at the share it has, never below a fifth; staff past the need are work", () => {
  // What it finds (its growth with those who leave added back) falls with its staff; those who leave do not.
  const left = 27000 * churnOf(app());
  const found = (staff) => growthOf(app({ staff }), 30).monthly + left;
  assert.equal(Math.round(found(3)), Math.round(found(5) * 0.6));
  assert.equal(Math.round(found(null)), Math.round(found(5) * STAFF_SHORT_GROWTH));
  assert.equal(workOn(app({ staff: 5 }), 7), 0);
  assert.equal(workOn(app({ staff: 7 }), 7), 2);
});

test("a skip short of staff wears its quality; JAX hires to the need and pays them", () => {
  const short = settleVentures({ ventures: [app({ staff: null, quality: 90 })] }, "2016-03-01", "2016-03-31").ventures.ventures[0];
  assert.equal(short.quality, 87, "three points a month with nobody");
  const halfway = settleVentures({ ventures: [app({ staff: 0, quality: 90, wear: 0.5 })] }, "2016-03-01", "2016-03-11").ventures.ventures[0];
  assert.equal(halfway.quality, 89);
  const run = settleVentures({ settings: { manager: "JAX" }, ventures: [app({ auto: true, started: "2016-01-01", subscription: 10, paying: 100 })] }, "2016-03-01", "2016-03-08");
  const jax = run.ventures.ventures[0];
  assert.ok(jax.staff >= 5, `hired ${jax.staff}`);
  assert.ok(jax.last.wages > 0);
  assert.ok(run.notes.some((note) => /JAX: .*hired \d/.test(note)));
  // With no money to pay them, he hires none.
  const broke = settleVentures({ settings: { manager: "JAX" }, ventures: [app({ auto: true, started: "2016-01-01", rate: 0, subscription: 0, paying: 0 })] }, "2016-03-01", "2016-03-08", { funds: () => 0 }).ventures.ventures[0];
  assert.equal(Number(broke.staff) || 0, 0);
});
