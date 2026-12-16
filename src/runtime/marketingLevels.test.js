// "Can we change the marketing to be a drop down and each one increases how much you can grow?" (HazePURPLEx,
// 2026-12-16): five levels, each growing it faster for more of its takings; heavy and national lift the cap.
import test from "node:test";
import assert from "node:assert/strict";
import { businessTrade, churnOf, reachOf, growthOf, MARKETING_LEVELS, marketingLevelOf, marketingOf, marketingWeekly, normalizeVentures, readVentureLines, applyVentureOps, settleVentures } from "./ventures.js";

const zbills = (extra = {}) => ({ kind: "app", stage: "big", audience: 24000, quality: 100, momentum: "rising", market: 0, subscription: 10, paying: 100, staff: 4, ...extra });

test("levels by their exact key or name; a spend from before levels is standard, at that spend", () => {
  assert.equal(marketingLevelOf("National campaign"), "national");
  assert.equal(marketingLevelOf("heavy"), "heavy");
  assert.equal(marketingLevelOf("off"), "none");
  assert.equal(marketingLevelOf("a big push"), "");
  assert.equal(marketingOf({ promoSpend: 70 }), "standard");
  assert.equal(marketingWeekly({ promoSpend: 70 }, 700), 70);
  assert.equal(marketingOf({ promo: "launch offer" }), "none", "an offer's name alone is no free marketing");
  assert.equal(marketingWeekly({ marketing: "light" }, 0), 100, "never less than its least a week");
  assert.equal(marketingWeekly({ marketing: "heavy" }, 60000), 12000);
});

test("each level grows it faster, and heavy and national let a business at the cap grow past it", () => {
  const month = (marketing) => Math.round(growthOf(zbills({ marketing }), 30, { work: 2 }).monthly);
  const [none, light, standard, heavy, national] = ["none", "light", "standard", "heavy", "national"].map(month);
  assert.ok(none < light && light < standard && standard < heavy && heavy < national, JSON.stringify([none, light, standard, heavy, national]));
  // Standard as marketing always was: 24,000 x 25% and its kind's 200 by everything else, slowing to its reach; less
  // those who leave (churnOf).
  const room = 1 - 24000 / reachOf(zbills());
  const left = 24000 * churnOf(zbills());
  assert.equal(standard, Math.round((6000 + 200 * 2 * 1.5 * 2 * 2) * room - left));
  assert.equal(heavy, Math.round((24000 * MARKETING_LEVELS.heavy.cap + 200 * 2 * 1.5 * 2.5 * 2) * room - left));
  assert.equal(national, Math.round((24000 * MARKETING_LEVELS.national.cap + 200 * 2 * 1.5 * 3 * 2) * room - left));
});

test("it costs its share of the takings a week, and the Advisor sets it by a line", () => {
  const z = normalizeVentures({ ventures: [{ name: "Z-Bills", ...zbills({ marketing: "heavy" }) }] }).ventures[0];
  const week = businessTrade(z, 7);
  assert.equal(week.promo, Math.round(week.revenue * 0.2 * 100) / 100);
  const filed = applyVentureOps({ ventures: [{ name: "Z-Bills", ...zbills() }] }, readVentureLines("[VENTURE] update | name: Z-Bills | marketing: national campaign"), { date: "2016-03-01" });
  assert.equal(filed.ventures.ventures[0].marketing, "national");
});

test("JAX picks the level a tenth of the takings pays for, never over his choice", () => {
  const run = (extra) => settleVentures({ settings: { manager: "JAX" }, ventures: [{ name: "Z-Bills", auto: true, started: "2016-01-01", ...zbills(extra) }] }, "2016-03-01", "2016-03-08").ventures.ventures[0];
  const auto = run({});
  assert.equal(auto.autoMarketing, "standard");
  assert.equal(marketingOf(auto), "standard");
  const chosen = run({ marketing: "national" });
  assert.equal(marketingOf(chosen), "national");
  const tiny = run({ audience: 10, subscription: 1 });
  assert.equal(tiny.autoMarketing, "none", "nothing spent on one taking too little");
});

test("a line's marketing as a number is still a spend a week, as before levels", () => {
  const filed = applyVentureOps({ ventures: [{ name: "Cafe", kind: "business", stage: "launched", audience: 100 }] }, readVentureLines("[VENTURE] update | name: Cafe | marketing: 250"), { date: "2016-03-01" });
  assert.equal(filed.ventures.ventures[0].promoSpend, 250);
  assert.equal(marketingOf(filed.ventures.ventures[0]), "standard");
});
