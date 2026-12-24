/*! Open Historia © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A venture an AI of his runs counts the AI as its staff in every sum (ventures.js withAiStaff): B-3 and B-5, 2026-12-21.
import test from "node:test";
import assert from "node:assert/strict";
import { aiRoutines } from "./ais.js";
import { capacityOf, expectedMonthly, monthlyIncome, normalizeVentures, reachOf, settleVentures, skipVenturesBlock, staffNeeded, withAiStaff } from "./ventures.js";

const FROM = "2016-02-01";
const TO = "2016-03-02";
const his = (tier, venture = "Kit") => ({ ais: [{ id: "ai-1", name: "Core", tier, count: 1, job: { kind: "venture", venture } }] });
const run = (venture, { ai = "", ...options } = {}) => settleVentures({ settings: { manager: "JAX" }, ventures: [{ id: "k", name: "Kit", stage: "growing", audience: 500, quality: 80, momentum: "steady", crowd: true, ...venture }] }, FROM, TO,
  { routines: ai ? aiRoutines(his(ai), ["Kit"]) : [], ...options });
const one = (...args) => run(...args).ventures.ventures[0];

test("a business that sells orders serves them all when an AI runs it, and pays no wages", () => {
  const shop = { kind: "business", orders: 2, price: 50, staff: 10, wage: 20000 };
  const staffed = one(shop);
  const core = one(shop, { ai: "core" });
  assert.equal(staffed.last.lost, 0);
  assert.deepEqual([core.staff, core.last.lost, core.last.wages], [0, 0, 0]);
  assert.ok(core.last.orders >= staffed.last.orders, `${core.last.orders} against ${staffed.last.orders}`);
  // The next one too, with its staff long gone.
  const next = settleVentures({ ventures: [core] }, TO, "2016-04-01", { routines: aiRoutines(his("core"), ["Kit"]) }).ventures.ventures[0];
  assert.equal(next.last.lost, 0);
  // Its worth is worked out from the same sums, with no routines to go by.
  assert.ok(monthlyIncome(core) >= monthlyIncome(staffed));
});

test("an app an AI runs grows by its work, never held back for want of the staff it let go", () => {
  const app = { kind: "app", audience: 50000, quality: 90, staff: 10, wage: 36500, subscription: 5, paying: 100 };
  const staffed = one(app).audience - 50000;
  // (A Minor by itself has nobody above it, so it is idle.)
  for (const tier of ["advanced", "core"]) assert.ok(one(app, { ai: tier }).audience - 50000 > staffed, tier);
  assert.equal(staffNeeded(one(app, { ai: "core" })), 0);
});

test("what the panel and the story are told agrees with the skip, from the moment the AI has the job", () => {
  const [saved] = normalizeVentures({ ventures: [{ name: "Kit", kind: "app", stage: "growing", audience: 50000, quality: 90, staff: 0, subscription: 5, paying: 100 }] }).ventures;
  const routines = aiRoutines(his("core"), ["Kit"]);
  assert.ok(!saved.aiRun);
  assert.ok(expectedMonthly(saved, { routines }) > expectedMonthly(saved) * 3);
  assert.doesNotMatch(skipVenturesBlock({ ventures: [saved] }, { routines, days: 7 }), /short-staffed/);
  assert.match(skipVenturesBlock({ ventures: [saved] }, { days: 7 }), /short-staffed/);
});

test("a client firm keeps its clients when an AI takes over from its people", () => {
  const firm = { kind: "consultancy", audience: 60, staff: 14, wage: 40000 };
  const core = one(firm, { ai: "core" });
  assert.equal(core.staff, 0);
  assert.ok(core.audience >= 60, String(core.audience));
  assert.ok(reachOf(core) > 60);
});

test("a limit he set still holds, a place still needs its people, and taking the AI away ends it", () => {
  const shop = { kind: "business", orders: 2, price: 50, staff: 10, wage: 20000 };
  assert.equal(capacityOf(one({ ...shop, capacity: 300 }, { ai: "core" })), 300);
  assert.equal(capacityOf(one({ ...shop, capacity: 300, auto: true }, { ai: "core" })), 300, "with JAX managing too");
  const cafe = one({ kind: "cafe", sites: 1, staff: 6, audience: 300 }, { ai: "core" });
  assert.ok(!cafe.aiRun && cafe.staff === 6 && staffNeeded(cafe) > 0);
  const core = one(shop, { ai: "core" });
  assert.equal(core.aiRun, true);
  assert.deepEqual(normalizeVentures(JSON.parse(JSON.stringify({ ventures: [core] }))).ventures[0].aiRun, true);
  assert.ok(!withAiStaff(core, []).aiRun);
  assert.equal(withAiStaff(core), core, "no routines given: as kept");
  assert.ok(!settleVentures({ ventures: [core] }, TO, "2016-04-01", {}).ventures.ventures[0].aiRun);
});
