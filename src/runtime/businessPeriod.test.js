import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildRecap } from "./recap.js";

const venture = { id: "v1", name: "Wave", stage: "growing", kind: "app", audience: 100, earned: 900 };
const world = v => ({ ventures: { ventures: [v] } });
const before = world(venture);
const from = "2016-01-01", to = "2016-03-01";
const after = world({ ...venture, earned: 140, history: [
  { date: from, earned: 900 }, { date: "2016-02-01", earned: 70 }, { date: to, earned: 140 },
] });

test("the whole skip shows both monthly results and excludes the prior closing day", () => {
  const recap = buildRecap({ before, after, from, to });
  assert.equal(recap.business.ventures[0].earned, 210);
  assert.equal(buildRecap({ before, after: before, from, to }), null);
});

import { addWindowResults, withVentureArrears } from "./businessPeriod.js";

test("a long skip includes losses and months that have rolled out of history, without changing the product", () => {
  const ventureTotals = new Map();
  for (let i = 0; i < 36; i++) {
    addWindowResults(ventureTotals, { ventures: [{ ...venture, earned: i % 2 ? -1.01 : 2.02 }] });
  }
  const recap = buildRecap({ before, after, from, to: "2019-01-01", ventureTotals });
  assert.equal(recap.business.ventures[0].earned, 18.18);
  assert.equal(after.ventures.ventures[0].earned, 140);
  assert.equal(JSON.stringify(recap).includes("ventureTotals"), false);
});

test("debt follows the venture ID after renaming, with an unambiguous legacy fallback", () => {
  const record = { ventures: [{ id: "a", name: "Same" }, { id: "b", name: "Same", last: { spent: 50 } }] };
  const updated = withVentureArrears(record, { ventureId: "b", name: "Old" }, 40);
  assert.deepEqual(updated.ventures[1].last, { spent: 50, short: 40 });
  assert.equal(updated.ventures[1].owed, 40);
  assert.equal(updated.ventures[0], record.ventures[0]);
  assert.equal(withVentureArrears(record, { name: "Same" }, 40), record);
  assert.equal(withVentureArrears(before.ventures, { ventureId: "gone", name: "Wave" }, 40), before.ventures);
  assert.equal(withVentureArrears(before.ventures, { name: "Wave" }, 40).ventures[0].owed, 40);
});

test("the skip passes management controls to forecast and settlement and carries totals through to the recap", () => {
  // (The forecast its story is told by and the settlement are one run: businessDays.js.)
  const code = readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  const days = readFileSync(new URL("./businessDays.js", import.meta.url), "utf8");
  assert.match(days, /settleVentures\(next\.ventures[^;]+controls: plan\.controls/);
  assert.match(days, /addWindowResults\(totals, settled\.ventures\)/);
  assert.equal(code.split("settleBusiness(").length, 3, "the forecast and the settlement");
  assert.match(code, /buildRecap\(\{[^}]+ventureTotals/);
});
