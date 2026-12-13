import { test } from "node:test";
import assert from "node:assert/strict";
import { advanceStats, normalizeStatsEngine, readCauseLines, skipCausesBlock, warCauses, withCauses, withoutEngineFields } from "./statsEngine.js";

const sheet = () => ({ stability: 60, economy: { gdp: 1e12, gdpGrowth: 2, inflation: 2, unemployment: 5, publicDebt: 60, budgetBalance: -2 }, indices: { internalSecurity: 70, internationalReputation: 60, economicIndependence: 60 } });

test("causes are read from a skip's lines, ended early, and drop when their time is up", () => {
  const { add, end } = readCauseLines(["cause | sanctions | on: Russia | severity: 3 | why: the invasion", "cause | end | riots | on: France", "cause | weather | on: Spain | severity: 2", "something else"], { date: "2026-01-01" });
  assert.deepEqual(add.map((c) => [c.kind, c.on, c.severity, c.until]), [["sanctions", "Russia", 3, "2028-01-01"]]);
  assert.deepEqual(end, [{ kind: "riots", on: "France" }]);
  let engine = withCauses({}, { add: [...add, ...readCauseLines(["cause | riots | on: France | severity: 2"], { date: "2026-01-01" }).add] });
  assert.equal(engine.causes.length, 2);
  engine = withCauses(engine, { end, date: "2026-02-01" });
  assert.deepEqual(engine.causes.map((c) => c.kind), ["sanctions"]);
  assert.equal(withCauses(engine, { date: "2028-02-01" }).causes.length, 0);
});

test("a war on a country: growth set lower, inflation and debt up, stability down, each with its reason", () => {
  const { countryStats, engine } = advanceStats({ Ukraine: sheet() }, {}, { days: 365, causes: warCauses([{ id: "w", sideA: ["Russia"], sideB: ["Ukraine"], status: "active" }]) });
  const u = countryStats.Ukraine;
  assert.equal(u.economy.gdpGrowth, 0.2);
  assert.equal(u.economy.inflation, 2 + 2.4);
  assert.equal(u.economy.publicDebt, 66);
  assert.equal(u.economy.budgetBalance, -5);
  assert.equal(u.stability, Math.round(60 - 4.5));
  assert.equal(u.indices.internalSecurity, 67);
  const stability = engine.last.Ukraine.find((row) => row.stat === "stability");
  assert.match(stability.reasons[0], /-4\.5 war \(at war\)/);
  assert.deepEqual(engine.baseline.Ukraine, { growth: 2, inflation: 2, unemployment: 5, budget: -2, setGrowth: 0.2, setBudget: -5 });
});

test("with nothing pressing, the numbers go back toward normal; growth returns to its baseline", () => {
  const shaken = { ...sheet(), stability: 30, economy: { ...sheet().economy, gdpGrowth: -3, inflation: 12 } };
  const engine = normalizeStatsEngine({ baseline: { Land: { growth: 2, inflation: 2, unemployment: 5, budget: -2 } } });
  const { countryStats } = advanceStats({ Land: shaken }, engine, { days: 365, causes: [] });
  assert.equal(countryStats.Land.economy.gdpGrowth, 2);
  assert.equal(countryStats.Land.stability, Math.round(30 + 30 * 0.15));
  assert.equal(countryStats.Land.economy.inflation, 12 - 10 * 0.3);
});

test("the same causes over the same days always give the same numbers", () => {
  const causes = [{ kind: "riots", on: "France", severity: 3, from: "", until: "", why: "" }];
  const one = advanceStats({ France: sheet() }, {}, { days: 30, causes });
  const two = advanceStats({ France: sheet() }, {}, { days: 30, causes });
  assert.deepEqual(one, two);
  assert.equal(one.countryStats.France.stability, Math.round(60 - 12 * 3 * (30 / 365)));
});

test("the AI's writes to the engine's fields are taken out; the rest stays", () => {
  assert.deepEqual(withoutEngineFields({ leader: "X", stability: 10, indices: { sovereignty: 5 }, economy: { gdpGrowth: -9, currency: "EUR" }, customStats: { fortune: 5 } }), { leader: "X", economy: { currency: "EUR" }, customStats: { fortune: 5 } });
  assert.deepEqual(withoutEngineFields({ economy: { inflation: 9 } }), {});
});

test("the AI is told the game moves the numbers, the cause lines, and what presses now", () => {
  const block = skipCausesBlock({ causes: [{ kind: "sanctions", on: "Russia", severity: 3, until: "2027-01-01" }] });
  assert.match(block, /Never write those numbers in polityChanges/);
  assert.match(block, /cause \| <war, sanctions/);
  assert.match(block, /sanctions on Russia \(severity 3, until 2027-01-01\)/);
});

test("a rate changed by hand since the engine set it becomes the country's new normal", () => {
  const first = advanceStats({ Land: sheet() }, {}, { days: 30, causes: [] });
  assert.equal(first.countryStats.Land.economy.gdpGrowth, 2);
  // The Game Master sets growth to 5: the engine keeps it, and drifts back to it, not to the old 2.
  const edited = { Land: { ...first.countryStats.Land, economy: { ...first.countryStats.Land.economy, gdpGrowth: 5 } } };
  const second = advanceStats(edited, first.engine, { days: 30, causes: [] });
  assert.equal(second.countryStats.Land.economy.gdpGrowth, 5);
  assert.equal(second.engine.baseline.Land.growth, 5);
});

test("a cause a skip tells of counts from the start of the period it happened in", () => {
  const { add } = readCauseLines(["cause | riots | on: France | severity: 2"], { date: "2026-04-01", from: "2026-01-01" });
  assert.equal(add[0].from, "2026-01-01");
  const moved = advanceStats({ France: sheet() }, {}, { days: 90, causes: add, date: "2026-04-01" });
  assert.ok(moved.countryStats.France.stability < 60, "it was felt in the very skip that told of it");
});
