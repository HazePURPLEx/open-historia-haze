/*! Open Historia — a project whose owner's economy isn't known: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It stood at 0% for good, for want of funds nobody had worked out (from the original, 2026-11-26). Run: node --test src/runtime/projectsUnassessedEconomy.test.js
import assert from "node:assert/strict";
import { test } from "node:test";
import { ownerMeans, tickProjects } from "./projectEngine.js";

const project = (more = {}) => ({ id: "p", name: "Works", ownerCode: "Nemo", kind: "project", status: "active", startedAt: "2026-01-01", plan: { durationDays: 100, monthlyCost: 1000000 }, ...more });
const run = (world, one = project()) => tickProjects({ projects: [one], world, fromDate: "2026-01-01", toDate: "2026-02-20", host: "Nemo" }).projects[0];

test("it goes on at its planned pace, and nothing is booked against an economy nobody knows", () => {
  for (const world of [{ countryStats: { Nemo: { stability: 50 } } }, { countryStats: {} }]) {
    const done = run(world);
    assert.equal(done.status, "active");
    assert.equal(done.spent || 0, 0);
    assert.equal(done.paidShare, 1);
    assert.equal(ownerMeans(world, "Nemo", [project()], "Nemo").covered, 1);
  }
  assert.equal(run({ countryStats: {} }, project({ status: "stalled", stallReason: "funds" })).status, "active");
});

test("an owner whose economy is known pays as before", () => {
  assert.ok(run({ countryStats: { Nemo: { economy: { gdp: 5e12 } } } }).spent > 0);
});
