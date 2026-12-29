import assert from "node:assert/strict";
import test from "node:test";
import { undoRecordChange, withRecordChange } from "../recordChanges.js";
import { normalizeWorldState } from "../gameState.js";
import { addGameDays } from "../gameDates.js";
import { withSatellites, withSite, settleSpace, sitesFor } from "./program.js";
import { money } from "./age/priced.js";
import { spaceLine } from "./age/spaceLine.js";
import { readIn } from "./readIn.js";
import { dayOf, fortuneOf, isCountrys, monthOf } from "./purse.js";

const LAND = "Ghana", FROM = "2016-01-01";
const country = (more = {}) => normalizeWorldState({ countryStats: { [LAND]: { economy: { gdp: 56e9, budgetBalance: -7, publicDebt: 57 } } }, ...more });

test("a country pays from what its Projects leave over of a month's money", () => {
  const world = country(), month = monthOf(world, LAND);
  assert.ok(isCountrys(world, LAND) && month > 50e6 && month < 80e6, String(month));
  assert.equal(fortuneOf(world, LAND), month, "the first month's is there on the first day");
  assert.equal(monthOf(normalizeWorldState({}), LAND), null); assert.equal(fortuneOf(normalizeWorldState({}), LAND), null, "an economy nobody knows is asked for nothing");
  assert.equal(fortuneOf(country({ projectFundingMode: "nonmonetary" }), LAND), null);
});
test("what it doesn't spend is kept, the same however the days are cut, and what it buys comes off it", () => {
  const world = country(), whole = settleSpace(world, LAND, FROM, "2016-07-01").world; let cut = world;
  for (const [from, to] of [[FROM, "2016-01-02"], ["2016-01-02", "2016-03-15"], ["2016-03-15", "2016-07-01"]]) cut = settleSpace(cut, LAND, from, to).world;
  assert.equal(fortuneOf(whole, LAND), fortuneOf(cut, LAND)); assert.equal(Math.round(fortuneOf(whole, LAND) * 100), Math.round(monthOf(world, LAND) * 100) + dayOf(world, LAND) * 182);
  const when = { date: FROM, round: 1 }, site = sitesFor(world, LAND, LAND)[0], ready = withSite(world, LAND, site, when).world;
  const up = withSatellites(ready, LAND, { many: 1 }, when); assert.equal(up.problem, undefined);
  const spent = fortuneOf(ready, LAND) - fortuneOf(up.world, LAND); assert.ok(spent > 0);
  const later = settleSpace(up.world, LAND, FROM, "2016-07-01").world, steps = ["2016-02-09", "2016-05-30", "2016-07-01"].reduce(([now, from], to) => [settleSpace(now, LAND, from, to).world, to], [up.world, FROM])[0];
  assert.equal(fortuneOf(later, LAND), fortuneOf(steps, LAND)); assert.ok(fortuneOf(later, LAND) > fortuneOf(up.world, LAND));
  const kept = withRecordChange(ready, up.world, { source: "You (Space)", date: FROM, round: 1, player: LAND }), back = undoRecordChange(kept, kept.recordChanges[0].id).world;
  assert.equal(fortuneOf(back, LAND), fortuneOf(ready, LAND));
});
test("too dear is refused, with what it has", () => {
  const poor = normalizeWorldState({ countryStats: { [LAND]: { economy: { gdp: 2e8 } } } }), when = { date: addGameDays(FROM, 1), round: 1 };
  const no = withSite(poor, LAND, sitesFor(poor, LAND, "").find((one) => one.price), when);
  assert.match(no.problem || withSatellites(no.world, LAND, { many: 1 }, when).problem || "", /That costs/);
});
test("its prices are said in the money its economy is shown in, one person's as their Fortune is", () => {
  const world = country(); readIn(world, { country: LAND, economicDisplayCurrency: "EUR" }); assert.equal(money(0.87e9), "€1bn");
  readIn(world, { country: LAND }); assert.match(money(1e6), /^\$1\.3m$/);
  const person = (more) => ({ person: { name: "Alex", home: LAND, stats: [{ key: "fortune", label: "Fortune", kind: "currency", ...more }], values: { fortune: 5 } } });
  readIn(person({ prefix: "", suffix: " crowns" }), { country: "Alex" }); assert.equal(money(2e6), "2m crowns");
  readIn(person({ prefix: "£" }), { country: "Alex", economicDisplayCurrency: "EUR" }); assert.equal(money(2e6), "£2m");
});
test("the AI isn't told what a country has in space", () => {
  const world = country(), when = { date: FROM, round: 1 }, up = withSatellites(world, LAND, { many: 1 }, when).world;
  assert.equal(spaceLine(up, LAND, { date: FROM, to: "2016-03-01" }), "");
});
test("the country that is played asks nothing of itself, and joins no group of others", () => {
  const found = ["Rocketry", "Life Support", "Living off the Land"].map((name) => ({ name, on: FROM }));
  const asked = (player) => {
    const world = normalizeWorldState({ countryStats: { [player]: { economy: { gdp: 2e12 } } } }), up = { ...world, hisSpace: { on: FROM, craft: [], bases: [{ id: "base-1", name: "Halley", place: "moon", since: FROM, people: 6 }], jobs: {}, age: { on: FROM, tree: {} } } };
    let now = { ...up, hisSpace: { ...up.hisSpace, age: { ...up.hisSpace.age, tree: { ...up.hisSpace.age?.tree, found } } } }; const all = new Set(), groups = new Set();
    for (let day = FROM; day < "2046-01-01";) { const to = addGameDays(day, 100); now = settleSpace(now, player, day, to).world; day = to; for (const one of now.hisSpace.age.countries?.asks || []) all.add(one.country); for (const one of now.hisSpace.age.factions || []) if (one.kind === "countries") one.of.forEach((name) => groups.add(name)); }
    return { all, groups };
  };
  const india = asked("India"), other = asked("Chile"), usa = asked("United States");
  assert.ok(other.all.has("India"), [...other.all].join()); assert.ok(india.all.size > 5 && !india.all.has("India"));
  assert.ok(other.groups.has("United States"), [...other.groups].join()); assert.ok(!usa.groups.has("United States"));
});
