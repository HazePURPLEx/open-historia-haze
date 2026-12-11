/*! Open Historia — a person's own money as what pays his projects: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/personFunds.test.js

import test from "node:test";
import assert from "node:assert/strict";

import { PERSON_PROJECT_BUDGET_SHARE, fortuneStatKey, isPersonOwner, personFundsOf, personMonthlyProjectBudget, personProjectSpending } from "./personFunds.js";
import { monthlyProjectBudget, ownerMeans, sheetOf } from "./projectEngine.js";
import { chargeProjectSpending } from "./character.js";

const world = ({ fortune = 2_000_000, kind = "person", fortuneStat } = {}) => ({
  groups: { "Alex Carter": { name: "Alex Carter", description: "A young heir.", kind } },
  ...(fortuneStat === undefined ? {} : { character: { settings: { fortuneStat } } }),
  countryStats: {
    "Alex Carter": { stability: 60, customStats: { fortune, cash: 5000 } },
    France: { stability: 70, economy: { gdp: 2.9e12 } },
  },
});

test("the person the player plays is a person owner; a group, a country and nobody are not", () => {
  assert.equal(isPersonOwner(world(), "Alex Carter"), true);
  assert.equal(isPersonOwner(world(), "alex carter"), true);
  assert.equal(isPersonOwner(world({ kind: "group" }), "Alex Carter"), false);
  assert.equal(isPersonOwner(world(), "France"), false);
  assert.equal(isPersonOwner(world(), ""), false);
});

test("a person's funds are his Fortune stat, as the character sheet's settings name it", () => {
  assert.equal(fortuneStatKey({}), "fortune");
  assert.equal(personFundsOf(world(), "Alex Carter"), 2_000_000);
  assert.equal(personFundsOf(world({ fortuneStat: "cash" }), "Alex Carter"), 5000);
  // No such stat, no funds: the country rules stand.
  assert.equal(personFundsOf(world({ fortuneStat: "gold" }), "Alex Carter"), undefined);
  assert.equal(personFundsOf(world({ fortuneStat: "" }), "Alex Carter"), undefined);
  assert.equal(personFundsOf(world(), "France"), undefined);
});

test("a person's project budget is a share of his Fortune; none when he has nothing left", () => {
  assert.equal(personMonthlyProjectBudget(2_000_000), 2_000_000 * PERSON_PROJECT_BUDGET_SHARE);
  assert.equal(personMonthlyProjectBudget(0), null);
  assert.equal(personMonthlyProjectBudget(-50), null);
  assert.equal(personMonthlyProjectBudget(NaN), null);
});

test("the project engine reads a person's sheet with his funds and budgets from them, and a country's from its GDP", () => {
  const w = world();
  const sheet = sheetOf(w, "Alex Carter");
  assert.equal(sheet.personalFunds, 2_000_000);
  assert.equal(monthlyProjectBudget(sheet), 200_000);
  // Nothing is written to the world.
  assert.equal(Object.hasOwn(w.countryStats["Alex Carter"], "personalFunds"), false);
  // A country is as it was.
  const france = sheetOf(w, "France");
  assert.equal(france, w.countryStats.France);
  assert.ok(monthlyProjectBudget(france) > 0);
  // Broke: no budget, as a country with no assessed economy.
  assert.equal(monthlyProjectBudget(sheetOf(world({ fortune: 0 }), "Alex Carter")), null);
  assert.equal(ownerMeans(w, "Alex Carter", []).budget, 200_000);
});

test("what his projects were paid over a period is what each spent after less what it had spent before", () => {
  const before = [
    { id: "club", ownerCode: "Alex Carter", spent: 1000 },
    { id: "lab", ownerCode: "", spent: 500 },
    { id: "army", ownerCode: "France", spent: 9e9 },
  ];
  const after = [
    { id: "club", ownerCode: "Alex Carter", spent: 4000.5 },
    { id: "lab", ownerCode: "", spent: 700 },
    { id: "new", ownerCode: "alex carter", spent: 250 },
    { id: "army", ownerCode: "France", spent: 9.5e9 },
  ];
  // club 3000.5, lab (his, the host's) 200, new 250; France's is not his.
  assert.equal(personProjectSpending(before, after, "Alex Carter", "Alex Carter"), 3450.5);
  // With another host, the ownerless lab is not his.
  assert.equal(personProjectSpending(before, after, "Alex Carter", "France"), 3250.5);
  assert.equal(personProjectSpending(after, before, "Alex Carter", "Alex Carter"), 0);
  assert.equal(personProjectSpending(null, null, "Alex Carter"), 0);
});

test("what his projects were paid comes out of his Fortune, with a ledger line", () => {
  const w = world();
  const { world: next, fortune } = chargeProjectSpending(w, "Alex Carter", 3450.5, "2016-02-01");
  assert.equal(fortune, 2_000_000 - 3450.5);
  assert.equal(next.countryStats["Alex Carter"].customStats.fortune, 2_000_000 - 3450.5);
  assert.deepEqual(next.character.ledger.at(-1), { date: "2016-02-01", text: "Paid to his projects", amount: -3450.5 });
  // Nothing paid, or no Fortune stat: the world as it was.
  assert.equal(chargeProjectSpending(w, "Alex Carter", 0, "2016-02-01").world, w);
  const noStat = world({ fortuneStat: "gold" });
  assert.equal(chargeProjectSpending(noStat, "Alex Carter", 100, "2016-02-01").world, noStat);
});

test("a person whose polity has no stat sheet still budgets his projects from his own record", async () => {
  const { sheetOf, monthlyProjectBudget } = await import("./projectEngine.js");
  const w = {
    groups: { "Alex Carter": { name: "Alex Carter", kind: "person" } },
    countryStats: {},
    person: { stats: [{ key: "fortune", label: "Fortune", kind: "currency" }], values: { fortune: 50_000 } },
  };
  assert.equal(monthlyProjectBudget(sheetOf(w, "Alex Carter")), 5_000);
  assert.equal(sheetOf(w, "Nobody"), null);
});
