// His companies in other countries (ventureAbroad.js). Run with: node --test src/runtime/ventureAbroad.test.js
import assert from "node:assert/strict";
import test from "node:test";
import { settleBusiness } from "./businessDays.js";
import { feelingOf, sumsOf } from "./countrySums.js";
import { runDays } from "./countryDays.js";
import { gripOf } from "./grip.js";
import { hisPlaces } from "./regions/his/hisPlaces.js";
import { describeRecordChanges } from "./recordChanges.js";
import { whereSaid } from "./regions/whereSaid.js";
import { branchesOf, canOpenIn, countriesFor, openCostOf, staffAbroad, tradeOf, whereItIs, withOpenIn, withoutOpenIn } from "./ventureAbroad.js";
import { advisorVenturesBlock, applyVentureOps, normalizeVentures, readVentureLines, skipVenturesBlock, skipVenturesReminder } from "./ventures.js";

const UK = "United Kingdom", ME = "Zed Smith", FROM = "2016-03-01", TO = "2016-04-01";
const cafe = (more = {}) => ({ id: "coffee", name: "Zed's Coffee", kind: "cafe", stage: "growing", audience: 3000, quality: 80, sites: 6, staff: 36, orders: 1.5, price: 6, unitCost: 2, started: "2015-01-01", ...more });
const world = (ventures, { fortune = 5e6, home = UK, ...more } = {}) => ({
  person: { name: ME, home, stats: [{ key: "fortune", label: "Fortune", kind: "money" }], values: { fortune } }, character: { identities: [], businesses: [] }, ventures: normalizeVentures({ ventures }),
  politicalActors: { schemaVersion: 1, byPolity: Object.fromEntries([UK, "Germany"].map((country) => [country, { government: { approval: 50, stability: 70, headOfGovernment: "Somebody" }, parties: [] }])) }, ...more,
});
const count = (w, from = FROM, to = TO, more = {}) => settleBusiness(w, ME, { from, to, ...more });
const named = (w, name) => normalizeVentures(w.ventures).ventures.find((one) => one.name === name);

test("where he says: a country by any of its names, a town, or both", () => {
  assert.deepEqual(["Germany", "the USA", "Munich", "Munich, Germany", "Paris"].map(whereSaid), [{ country: "Germany", place: "" }, { country: "United States", place: "" }, { country: "Germany", place: "Bavaria" }, { country: "Germany", place: "Bavaria" }, { country: "France", place: "Paris Region" }]);
  assert.equal(whereSaid("the moon"), null);
});

test("his Advisor's line opens it at the next count, with a manager of its own, and it is paid for", () => {
  const before = world([cafe()]), ops = readVentureLines("[VENTURE] update | name: Zed's Coffee | open in: Munich, Germany");
  const filed = applyVentureOps(before.ventures, ops, { date: FROM });
  assert.deepEqual(named({ ventures: filed.ventures }, "Zed's Coffee").openIn, ["Munich, Germany"]);
  assert.match(filed.notes.join(), /to open in Munich, Germany at the next count/);
  const { world: after, notes, paid } = count({ ...before, ventures: filed.ventures }), there = named(after, "Zed's Coffee Germany");
  assert.deepEqual([there.country, there.place, there.branchOf, there.auto, there.kind, there.sites, there.staff, there.price], ["Germany", "Bavaria", "coffee", true, "cafe", 1, 6, 6]);
  assert.equal(there.market, tradeOf("cafe", "Germany"));
  assert.ok(notes.includes("Zed's Coffee: opened in Germany, with a manager of its own"));
  assert.ok(paid.includes("Zed's Coffee Germany: -60000"));
  assert.equal(named(after, "Zed's Coffee").openIn, undefined);
  // It trades like any other from there.
  const later = named(count(after, TO, "2016-09-01").world, "Zed's Coffee Germany");
  assert.ok(later.audience > there.audience && later.last.revenue > 0, `${there.audience} to ${later.audience}`);
});

test("one begun with nothing but \"launch: now\" is open, and what he asked is told in the list of changes", () => {
  const begun = applyVentureOps(normalizeVentures({ ventures: [] }), readVentureLines("[VENTURE] add | name: Zed's Coffee | kind: café | launch: now"), { date: FROM }).ventures;
  assert.equal(begun.ventures[0].stage, "launched");
  assert.equal(applyVentureOps(normalizeVentures({ ventures: [] }), readVentureLines("[VENTURE] add | name: Zed's Coffee | kind: café"), { date: FROM }).ventures.ventures[0].stage, "idea");
  assert.deepEqual(describeRecordChanges({ ventures: begun }, { ventures: withOpenIn(begun, begun.ventures[0].id, "Germany") }).notes, ["Zed's Coffee: opens in Germany"]);
});

test("one he can't pay for waits, and opens when he can; one asked for twice opens once", () => {
  const asked = (fortune) => { const w = world([cafe({ audience: 60, sites: 1, staff: 6 })], { fortune }); return { ...w, ventures: withOpenIn(withOpenIn(w.ventures, "coffee", "France"), "coffee", "france") }; };
  const poor = count(asked(3000), FROM, "2016-03-20");
  assert.equal(named(poor.world, "Zed's Coffee France"), undefined);
  assert.equal(named(poor.world, "Zed's Coffee").openIn.length, 2);
  assert.match(poor.notes.join(), /France is waiting for the money to open/);
  const early = world([cafe({ stage: "building", audience: 0 })]);
  assert.deepEqual(named(count({ ...early, ventures: withOpenIn(early.ventures, "coffee", "Spain") }).world, "Zed's Coffee").openIn, ["Spain"], "one that isn't out yet goes once it is");
  const rich = count(asked(5e6));
  assert.equal(branchesOf(rich.world.ventures, named(rich.world, "Zed's Coffee")).length, 1);
  assert.equal(named(rich.world, "Zed's Coffee").openIn, undefined);
});

test("the same however the time is cut, and the story is told what will be", () => {
  const w = world([cafe()]), start = { ...w, ventures: withOpenIn(w.ventures, "coffee", "Germany") };
  const whole = count(start, FROM, "2016-06-01").world, two = count(count(start, FROM, "2016-04-14").world, "2016-04-14", "2016-06-01").world;
  const plain = (one) => { const { history: _history, last: _last, earned: _earned, ...rest } = one; return rest; };
  assert.deepEqual(plain(named(whole, "Zed's Coffee Germany")), plain(named(two, "Zed's Coffee Germany")));
  const told = skipVenturesReminder(start.ventures, { days: 31, to: TO, after: count(start).world.ventures });
  assert.match(told, /- OPENS in this period: Zed's Coffee Germany, in Germany, on 2016-0\d-\d\d\./);
});

test("each country has only so many customers, by its people and what they earn", () => {
  assert.ok(tradeOf("cafe", "Germany") > tradeOf("cafe", UK) && tradeOf("cafe", "Luxembourg") < 50000);
  assert.ok(tradeOf("cafe", "Nigeria") < tradeOf("cafe", "Germany"), "more people, and less to spend");
  const w = world([cafe({ audience: 900000, sites: 1200, staff: 7200 }), cafe({ id: "fr", name: "Zed's Coffee France", country: "France", place: "Paris Region", branchOf: "coffee", audience: 9000, sites: 12 }), cafe({ id: "de", name: "Zed's Coffee Germany", country: "Germany", place: "Berlin", branchOf: "coffee", audience: 60, sites: 1 })]);
  assert.deepEqual(whereItIs(w.ventures, named(w, "Zed's Coffee"), UK).map(({ word, country }) => `${word} in ${country}`), ["a giant in United Kingdom", "known in France", "new in Germany"]);
  assert.equal(canOpenIn(w.ventures, named(w, "Zed's Coffee"), "France", UK), false);
  assert.equal(canOpenIn(w.ventures, named(w, "Zed's Coffee"), UK, UK), false);
  assert.equal(canOpenIn(w.ventures, named(w, "Zed's Coffee France"), "Spain", UK), false, "it is the one at home that goes abroad");
  assert.equal(countriesFor(w.ventures, named(w, "Zed's Coffee"), UK)[0], "China");
  assert.equal(openCostOf(cafe({ kind: "app" })), 0);
  assert.equal(withoutOpenIn(withOpenIn(w.ventures, "coffee", "Spain"), "coffee", "Spain").ventures[0].openIn, undefined);
});

test("the people who work for him there are that country's: its jobs, his standing, and a light on its map", () => {
  const there = cafe({ id: "de", name: "Zed's Coffee Germany", country: "Germany", place: "Bavaria", branchOf: "coffee", staff: 40000, sites: 900, audience: 500000 }), w = world([cafe(), there], { fortune: 5e9 });
  assert.deepEqual(staffAbroad(w.ventures, UK), { Germany: 40000 });
  const done = count(w), days = runDays(done.world, { from: FROM, to: TO, given: { staff: done.staffDays } }).world;
  assert.ok(sumsOf(days, "Germany").yours.jobs > 3, "Germany is followed from the day it notices");
  assert.ok((sumsOf(days, UK)?.yours.jobs || 0) < 1, "and none of them is Britain's");
  assert.ok(feelingOf(runDays(days, { from: TO, to: "2017-04-01", given: { staff: done.staffDays } }).world, "Germany").support > 50, "and in a year Germany is the better for it");
  assert.ok(gripOf(w, "Germany", {}).rows.find((row) => row.key === "business").got > 0);
  assert.equal(gripOf(world([cafe()]), "Germany", {}).rows.find((row) => row.key === "business").got, 0);
  assert.deepEqual(hisPlaces(w).by.get("Germany|Bavaria"), [{ kind: "business", name: "Zed's Coffee Germany", say: "40,000 work here", open: "business", count: 1 }]);
});

test("the AI is told of them in a few words on the company's own line, not a dozen facts for each", () => {
  const many = ["Germany", "France", "Spain", "Italy", "Poland"].map((country) => cafe({ id: country, name: `Zed's Coffee ${country}`, country, branchOf: "coffee", auto: true }));
  const alone = normalizeVentures({ ventures: [cafe()] }), all = normalizeVentures({ ventures: [cafe(), ...many] });
  const said = advisorVenturesBlock(all, { player: ME });
  assert.match(said, /ABROAD, each run by a manager there: Germany \(Zed's Coffee Germany\): 3,000 regulars, 6 locations, 36 staff, about [\d,]+ a month; France/);
  assert.equal(said.split("\n").filter((line) => line.startsWith("- Zed's Coffee")).length, 1);
  assert.ok(said.length - advisorVenturesBlock(alone, { player: ME }).length < 700, "about 120 characters each");
  assert.equal(skipVenturesBlock(all, { player: ME, days: 30 }).split("\n").filter((line) => line.startsWith("- Zed's Coffee")).length, 1);
  assert.match(skipVenturesReminder(all, { days: 30, to: TO }), /- Abroad: Zed's Coffee Germany, 3,000 regulars/);
});

test("a company with no country is where he lives, as before", () => {
  const w = world([cafe()]);
  assert.equal(named(w, "Zed's Coffee").country, undefined);
  assert.deepEqual(count(w).staffDays.at(-1), { date: count(w).staffDays.at(-1).date, staff: named(count(w).world, "Zed's Coffee").staff });
  const begun = applyVentureOps(normalizeVentures({ ventures: [] }), readVentureLines("[VENTURE] add | name: Chez Zed | kind: café | country: France | stage: launched"), { date: FROM });
  assert.deepEqual([begun.ventures.ventures[0].country, begun.ventures.ventures[0].branchOf], ["France", ""]);
});
