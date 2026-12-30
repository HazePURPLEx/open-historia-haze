/*! Open Historia — the Hurn come: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays } from "../../gameDates.js";
import { settleSpace } from "../program.js";
import { withRule } from "../../rules/builtIn.js";
import { sheetOf } from "./galaxyAdvisor.js";
import { homeOf } from "./homes.js";
import { hasMet, otherBy } from "./others.js";
import { ageOf } from "./record.js";
import { spaceLine } from "./spaceLine.js";
import { starOf } from "./stars.js";

const DAY = "2060-01-01", HIM = "Zed Smith", STAR = starOf(homeOf("hurn"));
const world = (age, rules = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 1e12 } }, character: { settings: { fortuneStat: "fortune" } }, science: { discoveries: [] },
  hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases: [], age: { credits: 1e12 / 1000, on: DAY, colonies: [], tree: { found: [] }, ...age } }, ...rules,
});
const run = (from, days, step = days) => { let next = from, at = DAY; for (let done = 0; done < days; done += step) { const to = addGameDays(at, Math.min(step, days - done)); next = JSON.parse(JSON.stringify(settleSpace(next, HIM, at, to).world)); at = to; } return next; };
const REGION = { regions: { 5: { begun: "2055-06-10", at: 0, by: "ark" } } }, metOn = (now) => otherBy(now, "hurn")?.met || "";

test("a warship of the Hurn comes so many years after his first region, once, and never without one", () => {
  const now = run(world(REGION), 400); assert.equal(metOn(now), "2060-06-01"); assert.equal(ageOf(now).told.filter(({ what, id }) => what === "visit" && id === "hurn").length, 1);
  assert.equal(metOn(run(world({}), 400)), ""); assert.equal(hasMet(run(world(REGION), 100), "hurn"), false);
});

test("a ship of his at their star meets them there", () => {
  const now = run(world({ stars: { [STAR]: { seen: DAY } } }), 60); assert.equal(metOn(now), "2060-01-02"); assert.match(ageOf(now).told.find(({ id }) => id === "hurn").says, /warships were round you/);
});

test("the numbers are his: another one counts, and one deleted takes it out", () => {
  const his = (id, text, age) => run(world(age, { builtInRules: withRule({}, id, text) }), 400);
  assert.equal(metOn(his("o-hurn-comes", "5.5", REGION)), "2060-12-01"); assert.equal(metOn(his("o-hurn-comes", "", REGION)), ""); assert.equal(metOn(his("o-hurn-home", "", { stars: { [STAR]: { seen: DAY } } })), "");
});

test("a year in one skip and in 365 is the same, and the AI is told nothing", () => {
  const now = run(world(REGION), 365); assert.deepEqual(run(world(REGION), 365, 1).hisSpace, now.hisSpace); const date = ageOf(now).on;
  for (const said of [spaceLine(now, HIM, { from: DAY, date }), JSON.stringify(sheetOf(now, HIM, date))]) assert.doesNotMatch(said, /Hurn|warship came in|under one throne/i);
});

test("the others come one after another; who has no world can't be met at one, and what is overdue comes one a day", () => {
  const met = (now, id) => otherBy(now, id)?.met || "", ids = ["kessari", "velune", "green", "hurn", "ennu", "violet", "naiun", "ordin", "orrukai", "thrum"];
  const now = run(world({ regions: { 5: { begun: "2059-06-10", at: 0, by: "ark" } } }), 365 * 12, 365); assert.deepEqual(ids.map((id) => met(now, id)), [2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((years) => `${2059 + years}-06-01`));
  const late = run(world({ regions: { 5: { begun: "2040-06-10", at: 0, by: "ark" } } }), 30); assert.equal(new Set(ids.map((id) => met(late, id))).size, 10);
  assert.equal(met(late, "ouranth"), ""); assert.equal(met(run(world({ stars: { [starOf(homeOf("ouranth"))]: { seen: DAY } } }), 60), "ouranth"), "2060-01-02"); assert.equal(homeOf("ennu"), ""); assert.equal(homeOf("orrukai"), ""); assert.equal(homeOf("violet"), ""); assert.equal(met(run(world({ stars: { [starOf(homeOf("kessari"))]: { seen: DAY } } }), 60), "kessari"), "2060-01-02");
});
