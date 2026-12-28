/*! Open Historia — a report for each place, and a skip of space that ends before a colony runs short © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { diffGameDays } from "../../gameDates.js";
import { whatChangedOn, withSpaceChanged } from "../../whatChanged.js";
import { AWAY } from "./dials.js";
import { ageOf } from "./record.js";
import { reportSaid, reportsOf, voices } from "./reports.js";
import { runsShort, shortSaid } from "./runsShort.js";
import { settleSpaceOnly } from "./stopped.js";

const ME = "Zed Smith", DAY = "2060-01-01";
const colony = (id, name, place, people, plots = [], more = {}) => ({ id, name, place, since: "2050-01-01", people, run: "", own: true, got: 1, plots: plots.map((what, at) => ({ at, what, since: "2050-01-01", on: "2050-02-01" })), ...more });
const world = (colonies, more = {}) => ({
  person: { name: ME, home: "United Kingdom", stats: [], values: {} }, character: { builds: [], identities: [], businesses: [], movements: [], money: 1e15 }, ventures: { ventures: [] }, wars: [], circle: { people: [] },
  hisSpace: { on: DAY, craft: [], bases: [], age: { on: DAY, tree: { found: ["Domes", "Orbital Dock", "Antimatter Engine"].map((name) => ({ name, on: "2049-01-01" })) }, fleets: [], colonies, stopped: { since: DAY, round: 3 }, ...more } },
});
const FAR = "p:tau-ceti:3", TOWN = ["power", "power", "power", "mine", "mine", "water", "homes", "homes"];

test("a planet sends one report however many colonies are on it, and a star one for all its worlds", () => {
  const before = world([colony("a", "Ares", "mars", 900), colony("b", "Bree", "mars", 400), colony("c", "Cove", FAR, 300), colony("d", "Dell", "p:tau-ceti:1", 200)]);
  const after = world([colony("a", "Ares", "mars", 1400), colony("b", "Bree", "mars", 600), colony("c", "Cove", FAR, 350), colony("d", "Dell", "p:tau-ceti:1", 250)]), reports = reportsOf(before, after, { from: DAY, to: "2061-01-01" });
  assert.deepEqual(reports.map(({ key }) => key).sort(), ["mars", "tau-ceti"]);
  const mars = reports.find(({ key }) => key === "mars"); assert.equal(mars.says, "has a town now"); assert.match(mars.more, /^2,000 people, 700 more\./); assert.deepEqual(mars.go, { place: "mars" });
  assert.deepEqual(reports.find(({ key }) => key === "tau-ceti").go, { star: "tau-ceti" });
});
test("further out it is one for the whole region", () => {
  const key = "p:r240-4:1", before = world([]), after = world([colony("a", "Ares", key, 900), colony("b", "Bree", "p:r240-7:1", 300)], { regions: { 240: { begun: "2060-05-01", at: 0 } } }), reports = reportsOf(before, after, { from: DAY, to: "2061-01-01" });
  assert.equal(reports.length, 1); assert.equal(reports[0].key, "r240"); assert.deepEqual(reports[0].go, { region: 240 });
});
test("what is wrong comes first, and is what the place reports", () => {
  const before = world([colony("c", "Cove", FAR, 3000), colony("a", "Ares", "mars", 900)]), after = world([colony("c", "Cove", FAR, 3100, [], { hungry: 1 }), colony("a", "Ares", "mars", 40000)], { goods: { "tau-ceti": { short: { people: 60 } } } });
  const [first, second] = reportsOf(before, after, { from: DAY, to: "2061-01-01" });
  assert.deepEqual([first.name, first.says, first.bad], ["Tau Ceti", "reports a food shortage", true]); assert.equal(second.key, "mars");
  assert.match(reportSaid(first), /^Tau Ceti reports a food shortage\. 3,100 people, 100 more\.$/);
});
test("a skip of space ends when a colony has only some months left, and the next press goes on past it", () => {
  const at = world([colony("c", "Cove", FAR, 3000, TOWN)], { goods: { "tau-ceti": { people: 300, building: 900, ships: 900 } } }), done = settleSpaceOnly(at, ME, DAY, "2070-01-01");
  assert.ok(done.to < "2070-01-01" && done.to.endsWith("-01"), done.to);
  const [food] = runsShort(done.world, done.to); assert.equal(food.line, "people"); assert.ok(food.months > 0 && food.months <= AWAY.warns, String(food.months)); assert.equal(runsShort(at, DAY).length, 0);
  assert.match(shortSaid(food), /^Tau Ceti has food for (one month|\d months)$/);
  const [report] = reportsOf(at, done.world, { from: DAY, to: done.to }); assert.match(report.says, /^reports food for only /); assert.equal(report.bad, true);
  // He has seen it: the next one ends only when there is none left, and the one after that no more for the same thing.
  const next = settleSpaceOnly(done.world, ME, done.to, "2070-01-01"); assert.ok(next.to > done.to); assert.ok(runsShort(next.world, next.to).some(({ line, out }) => line === "people" && out));
  // Once more when people begin to die of it, and then never again for that.
  const third = settleSpaceOnly(next.world, ME, next.to, "2075-01-01"), [worst] = runsShort(third.world, third.to); assert.ok(third.to < "2075-01-01"); assert.equal(worst.dying, true); assert.match(shortSaid(worst), /people are dying$/);
});
test("round the Sun the Earth sends what is short, so nothing ends a skip there", () => {
  const at = world([colony("a", "Ares", "mars", 3000, TOWN)], { goods: { sun: { people: 100 } } }); assert.equal(settleSpaceOnly(at, ME, DAY, "2065-01-01").to, "2065-01-01");
});
test("a year in one press and in twelve ends on the same day with the same world", () => {
  const at = world([colony("c", "Cove", FAR, 3000, TOWN)], { goods: { "tau-ceti": { people: 5000, building: 900, ships: 900 } } }), once = settleSpaceOnly(at, ME, DAY, "2061-01-01"); let many = at, day = DAY;
  while (day < once.to) { const [year, month] = day.split("-").map(Number), to = month === 12 ? `${year + 1}-01-01` : `${year}-${String(month + 1).padStart(2, "0")}-01`, done = settleSpaceOnly(many, ME, day, to < once.to ? to : once.to); many = done.world; day = done.to; }
  assert.deepEqual(ageOf(many).colonies, ageOf(once.world).colonies); assert.deepEqual(ageOf(many).goods, ageOf(once.world).goods);
});
test("a report says who governs the place, where somebody does", () => {
  const before = world([colony("a", "Ares", "mars", 900)]), after = world([colony("a", "Ares", "mars", 1400)], { posts: { mars: { run: "local:1", since: DAY, who: { name: "Jane Vale", good: "people", keen: false, born: "2030-01-01" }, loyal: 60 } } });
  assert.match(reportsOf(before, after, { from: DAY, to: "2061-01-01" })[0].more, /^From Jane Vale\. 1,400 people/);
  const ai = world([colony("a", "Ares", FAR, 1400)], { posts: { "s:tau-ceti": { run: "robots", since: DAY } } }); assert.match(reportsOf(world([]), ai, { from: DAY, to: "2061-01-01" })[0].more, /^From the AI that governs it\./);
});
test("a colony that has left him says so once, and is nobody's to report on, or to stop for, after that", () => {
  const faction = (left) => ({ factions: [{ id: "f1", kind: "city", name: "Ares", since: "2055-01-01", of: ["a"], mood: 5, has: [], no: [], ...(left ? { left } : {}) }], goods: { "tau-ceti": { people: 1, short: { people: 90 } } } });
  const homes = [colony("a", "Ares", FAR, 5000), colony("b", "Bree", "mars", 400)], before = world(homes, faction("")), after = world(homes, faction("2060-06-01")), [first] = reportsOf(before, after, { from: DAY, to: "2061-01-01" });
  assert.equal(first.says, "reports that Ares has left you and rules itself now"); assert.equal(first.bad, true); assert.equal(runsShort(after, "2061-01-01").length, 0);
  assert.equal(reportsOf(after, after, { from: "2061-01-01", to: "2062-01-01" }).some(({ key }) => key === "tau-ceti"), false);
});
test("whoever runs a place may write its report, and the card shows them all, a line each", () => {
  const before = world([colony("a", "Ares", "mars", 900)]), after = world([colony("a", "Ares", "mars", 1400)]), voice = (_world, key) => (key === "mars" ? { says: "reports that you should see this", more: "Two new farms.", bad: false } : null);
  voices.push(voice);
  try { assert.equal(reportSaid(reportsOf(before, after, { from: DAY, to: "2061-01-01" })[0]), "Mars reports that you should see this. Two new farms."); } finally { voices.pop(); }
  const kept = withSpaceChanged(before, after, { from: DAY, to: "2061-01-01", round: 4, ofAge: [{ what: "found", id: "Warp One" }, { what: "country", id: "France" }, { what: "stage", id: "a" }] }), [page] = whatChangedOn(kept, "2061-01-01");
  assert.equal(page.title, "Reports from space"); assert.deepEqual(page.reports.map(({ name }) => name), ["Mars", "Your research", "The Earth's countries"]); assert.equal(page.lines[1], "Your research has found Warp One.");
});
test("ten years with many colonies take no time to speak of", () => {
  const many = Array.from({ length: 60 }, (_, n) => colony(`c${n}`, `C${n}`, ["mars", "moon", FAR, "p:sirius:2", "p:proxima-centauri:1"][n % 5], 4000 + n, [...TOWN, "farm", "farm", "farm", "farm"])), at = world(many), start = performance.now(), done = settleSpaceOnly(at, ME, DAY, "2070-01-01"), took = performance.now() - start;
  assert.ok(took < 6000, `${Math.round(took)} ms to ${done.to}, ${diffGameDays(DAY, done.to)} days`);
});
test("a star or a region has a town, and is none itself, with one home there as with many", () => {
  const far = "p:r240-4:1", one = (people) => world([colony("a", "Ares", "mars", people), colony("c", "Cove", FAR, people), colony("d", "Dell", far, people)], { goods: Object.fromEntries(["sun", "tau-ceti", "r240-4"].map((star) => [star, { people: 9000, building: 9000, ships: 9000 }])) }), said = (before, after) => Object.fromEntries(reportsOf(before, after, { from: DAY, to: "2061-01-01" }).map(({ key, says }) => [key, says]));
  assert.deepEqual(said(one(900), one(1400)), { mars: "is a town now", "tau-ceti": "has a town now", r240: "has a town now" });
  const hungry = (people) => { const { hisSpace } = one(people); hisSpace.age.goods = {}; return { ...one(people), hisSpace }; }; assert.equal(said(hungry(900), hungry(1400))["tau-ceti"], "reports food for less than a month");
});
