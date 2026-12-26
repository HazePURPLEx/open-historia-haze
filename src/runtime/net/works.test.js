/*! Open Historia — what his systems do, day by day © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { fortuneOf } from "../character.js";
import { runDays } from "../countryDays.js";
import { headOf } from "../countryParts.js";
import { sumsOf, withSumsBegun } from "../countrySums.js";
import { countryChanged, countryView } from "../countryTold.js";
import { addGameDays, diffGameDays } from "../gameDates.js";
import { recordChangeFor, undoRecordChange, withRecordChange } from "../recordChanges.js";
import { siphonMonth } from "./banks.js";
import { normalizeNet } from "./kept.js";
import { MONTH, SYSTEMS } from "./numbers.js";
import { settleNet, withAnswer, withUse } from "./program.js";
import { netCountries, netParts, settleUses } from "./works.js";

const HIM = "Zed Smith", DAY = "2017-07-15", when = { date: DAY };
const ok = (done) => { assert.equal(done.problem, undefined, done.problem); return done.world; };
const held = (use = "") => Object.fromEntries(SYSTEMS.map((system) => [system, use]));
const government = { approval: 50, stability: 60 };
const start = (countries = [], more = {}) => ({
  person: { home: "United Kingdom", values: { fortune: 1000 }, stats: [{ key: "fortune", name: "Fortune" }] }, character: { settings: { fortuneStat: "fortune" }, ais: [{ id: "c", name: "Atlas", tier: "core", count: 1 }] },
  countryStats: { [HIM]: { customStats: { fortune: 1000 } } },
  politicalActors: { byPolity: Object.fromEntries(["United Kingdom", "Spain", "France", "Iceland"].map((name) => [name, { polityName: name, government }])) },
  net: { on: DAY, ais: ["c"], sites: [1, 2].map((n) => ({ id: `site-${n}`, town: "London", country: "United Kingdom", lng: 0, lat: 51.5, since: DAY })), countries: countries.map((one) => ({ held: held(), coming: [], notice: 0, caught: null, ...one })) }, ...more,
});
// A skip as the game has it: the Net, what it brought him, and the countries' own days.
const skip = (world, from, days) => {
  const to = addGameDays(from, days), settled = settleNet(world, HIM, from, to, { unseen: true }), used = settleUses(settled.world, HIM, from, to, { before: world, happened: settled.happened });
  return JSON.parse(JSON.stringify(runDays(used.world, { from, to, at: world, wars: false }).world));
};
const run = (world, cuts, from = DAY) => cuts.reduce(({ world: next, at }, days) => ({ world: skip(next, at, days), at: addGameDays(at, days) }), { world, at: from }).world;
const same = (long, short) => { assert.deepEqual(short.net, long.net); assert.deepEqual(short.countrySums, long.countrySums); assert.equal(fortuneOf(short, HIM), fortuneOf(long, HIM)); };
const use = (world, country, systems, to, more = {}) => ok(withUse(world, { country, systems, use: to, ...more }, when));

test("a siphoned bank pays by the size of the country, and by the day", () => {
  const month = (country) => siphonMonth(start(), country);
  assert.ok(Math.abs(month("Spain") - 4e6) < 1e4, String(month("Spain"))); assert.ok(month("United States") > 5.5e7 && month("United States") < 6.5e7); assert.ok(month("Iceland") > 5e4 && month("Iceland") < 8e4);
  const world = use(start([{ name: "Spain" }]), "Spain", ["banks"], "siphon"), day = skip(world, DAY, 1), brought = fortuneOf(day, HIM) - 1000;
  assert.ok(Math.abs(brought - month("Spain") / MONTH) <= 0.5, String(brought));
  assert.match(day.character.ledger.at(-1).text, /^Siphoned from the banks of Spain$/);
  assert.equal(fortuneOf(skip(start([{ name: "Spain" }]), DAY, 30), HIM), 1000, "held and not used, it brings nothing");
});

test("a country that goes by another name is as big as it was", () => {
  const renamed = start([], { polityOverrides: { Iberia: { name: "Iberia", status: "active", formerNames: ["Spain"], mapRefs: { gadm0: ["ESP"] } } } });
  assert.equal(siphonMonth(renamed, "Iberia"), siphonMonth(start(), "Spain"));
});

test("a run on the banks lowers Economy, Living and Stability by the day, and it ends the day he ends it", () => {
  const calm = skip(start([{ name: "Spain" }], { countrySums: [] }), DAY, 1); assert.equal(sumsOf(calm, "Spain"), null, "a country he only holds has no numbers begun");
  const world = use(start([{ name: "Spain" }]), "Spain", ["banks"], "chaos"), heads = (at) => ["economy", "living", "stability"].map((head) => headOf(sumsOf(at, "Spain").now, head)), month = skip(world, DAY, 30), began = ["economy", "living", "stability"].map((head) => headOf(sumsOf(month, "Spain").start, head));
  heads(month).forEach((now, at) => assert.ok(now < began[at] - 1, `${now} of ${began[at]}`));
  const to = addGameDays(DAY, 30), ended = ok(withUse(month, { country: "Spain", systems: ["banks"], use: "" }, { date: to }));
  assert.deepEqual([netCountries(month), netCountries(ended), netParts(ended, "Spain")], [["Spain"], [], {}]);
  const after = skip(ended, to, 1); assert.ok(heads(after)[2] > heads(month)[2], "Stability is better from the first day");
  assert.deepEqual(sumsOf(after, "Spain").yours, {}); heads(skip(ended, to, 60)).forEach((now, at) => assert.ok(now > heads(month)[at], "and the rest within two months"));
});

test("one long skip and many short ones come to the same: his money, the countries' numbers and the record", () => {
  let world = use(start([{ name: "Spain" }, { name: "France" }, { name: "Iceland" }]), "Spain", ["banks"], "siphon"); world = use(world, "Iceland", ["banks"], "siphon"); world = use(world, "France", ["banks"], "chaos");
  const long = run(world, [90]); assert.ok(fortuneOf(long, HIM) > 1e7);
  same(long, run(world, Array(90).fill(1))); same(long, run(world, [1, 30, 2, 50, 7]));
});

test("what a country takes back stops that day, however it is skipped", () => {
  const caught = { system: "banks", since: DAY, on: addGameDays(DAY, 14), how: "" }, world = start([{ name: "Spain", held: { banks: "siphon" }, notice: 100, caught }]);
  world.net.sites = [];
  const long = run(world, [60]); assert.deepEqual(normalizeNet(long.net).countries.map((one) => one.held), [{}]);
  assert.ok(Math.abs(fortuneOf(long, HIM) - 1000 - 14 * (siphonMonth(world, "Spain") / MONTH)) < 10); assert.deepEqual(sumsOf(long, "Spain").yours, {});
  for (const cuts of [Array(60).fill(1), [13, 1, 46], [14, 46], [20, 40]]) assert.equal(fortuneOf(run(world, cuts), HIM), fortuneOf(long, HIM), String(cuts));
  assert.deepEqual(run(world, Array(60).fill(1)).countrySums, long.countrySums);
});

test("what a use is pointed at is kept while it runs, moves no Notice, and goes with it", () => {
  const world = use(start([{ name: "Spain" }]), "Spain", ["banks"], "control", { at: ["Lola Marin", " lola marin ", "Banco Azul"] }), spain = (at) => normalizeNet(at.net).countries[0];
  assert.deepEqual(spain(world).at, { banks: ["Lola Marin", "Banco Azul"] }); assert.equal(spain(world).notice, 10);
  const other = use(world, "Spain", ["banks"], "control", { at: ["Banco Azul"] }); assert.deepEqual([spain(other).at.banks, spain(other).notice], [["Banco Azul"], 10]);
  assert.equal(withUse(other, { country: "Spain", systems: ["banks"], use: "control" }, when).world, other, "said again, nothing moves");
  const more = use(other, "Spain", ["power"], "chaos"); assert.deepEqual(spain(more).at, { banks: ["Banco Azul"] });
  assert.equal(spain(use(more, "Spain", ["banks"], "siphon")).at, undefined); assert.equal(spain(use(more, "Spain", ["banks"], "")).at, undefined);
  assert.deepEqual(spain(skip(more, DAY, 5)).at, { banks: ["Banco Azul"] });
  const chased = { ...more, net: { ...more.net, countries: more.net.countries.map((one) => ({ ...one, caught: { system: "power", since: DAY, on: addGameDays(DAY, 14), how: "" } })) } };
  assert.equal(spain(ok(withAnswer(chased, { country: "Spain", answer: "quiet" }, when))).at, undefined);
});

test("Undo takes a use back, and a save keeps it", () => {
  const world = start([{ name: "Spain" }]), put = use(world, "Spain", ["banks"], "control", { at: ["Banco Azul"] }), kept = withRecordChange(world, put, { id: "one", source: "You", date: DAY, player: HIM });
  assert.deepEqual(recordChangeFor(kept, { id: "one" }).notes, ["Spain: banks, under your control"]);
  const next = withRecordChange(kept, use(kept, "Spain", ["banks"], "control", { at: ["Lola Marin"] }), { id: "two", source: "You", date: DAY, player: HIM });
  assert.deepEqual(recordChangeFor(next, { id: "two" }).notes, ["Spain: banks, Lola Marin frozen"]);
  assert.deepEqual(undoRecordChange(next, "two").world.net, normalizeNet(kept.net)); assert.deepEqual(undoRecordChange(kept, "one").world.net, normalizeNet(world.net));
  assert.deepEqual(normalizeNet(JSON.parse(JSON.stringify(next)).net), normalizeNet(next.net)); assert.equal(diffGameDays(DAY, next.net.on), 0);
});

test("what the Net takes from his own country is told as that, and never as the people who work for him", () => {
  const world = withSumsBegun(start([{ name: "United Kingdom" }]), "United Kingdom", DAY), after = run(use(world, "United Kingdom", ["banks", "power"], "chaos"), [30]), lines = countryChanged(world, after, { from: DAY });
  assert.ok(lines.some((line) => /^Stability down \d+ to \d+: what you do on the Net$/.test(line)), lines.join("\n")); assert.ok(!lines.some((line) => /work for you/.test(line)), lines.join("\n"));
  const why = countryView(after, "United Kingdom").heads.flatMap(({ parts }) => parts.flatMap((part) => part.why)).filter(({ from }) => from === "yours");
  assert.ok(why.length); assert.ok(why.every(({ name, by }) => name === "What you do to them" && by < 0), JSON.stringify(why));
});
