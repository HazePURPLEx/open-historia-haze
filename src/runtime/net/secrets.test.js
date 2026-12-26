/*! Open Historia — what he learns from a country's cameras and phones © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { fortuneOf } from "../character.js";
import { circleText } from "../circle.js";
import { addGameDays } from "../gameDates.js";
import { saysIn } from "../hisPart.js";
import { castOf } from "../inPower/index.js";
import { leaderOf } from "../leadersChanged.js";
import { recordChangeFor, undoRecordChange, withRecordChange } from "../recordChanges.js";
import { MONTH, SECRETS, SYSTEMS } from "./numbers.js";
import { settleNet, withUse } from "./program.js";
import { canOwe, secretsHere, withSecretSold, withSecretUsed } from "./secrets.js";

const HIM = "Zed Smith", DAY = "2016-02-01", FR = "France", when = { date: DAY, player: HIM };
const ok = (done) => { assert.equal(done.problem, undefined, done.problem); return done.world; };
const start = (days = 0) => ({
  person: { home: "United Kingdom", name: HIM, values: { fortune: 1000 }, stats: [{ key: "fortune", name: "Fortune" }] }, character: { settings: { fortuneStat: "fortune" }, ais: [{ id: "c", name: "Atlas", tier: "core", count: 1 }] }, countryStats: { [HIM]: { customStats: { fortune: 1000 } } },
  circle: { people: [{ id: "a", name: "Ann Lee", group: "people", role: "Writer", status: "active", met: "At a party" }] },
  politicalActors: { schemaVersion: 1, byPolity: { [FR]: { polityName: FR, government: { approval: 42, stability: 80, headOfState: "François Hollande", headOfGovernment: "Manuel Valls" }, parties: [] } } },
  net: { on: DAY, ais: ["c"], sites: [{ id: "site-1", town: "London", country: "United Kingdom", lng: 0, lat: 51.5, since: DAY }], countries: [{ name: FR, held: Object.fromEntries(SYSTEMS.map((one) => [one, ""])), coming: [], notice: 0, caught: null, ...(days ? { secrets: { days, used: 0 } } : {}) }] },
});
const siphon = (world, systems, use = "siphon", date = DAY) => ok(withUse(world, { country: FR, systems, use }, { date }));
const skip = (world, from, days) => JSON.parse(JSON.stringify(settleNet(world, HIM, from, addGameDays(from, days), { unseen: true }).world)), run = (world, cuts) => cuts.reduce(({ world: next, at }, days) => ({ world: skip(next, at, days), at: addGameDays(at, days) }), { world, at: DAY }).world;
const count = (world, date) => secretsHere(world, FR, date).count, invented = () => castOf(FR).find((one) => !one.real);

test("cameras and phones bring a secret a month each while he siphons them, the same however the days are cut, and none once he stops", () => {
  const both = siphon(start(), ["cameras", "phones"]), on = addGameDays(DAY, 61);
  assert.equal(count(run(both, [61]), on), 4); assert.equal(count(run(siphon(start(), ["phones"]), [61]), on), 2); assert.equal(count(run(siphon(start(), ["banks", "news"]), [61]), on), 0);
  assert.deepEqual(run(both, [61]).net, run(both, [1, 10, 20, 30]).net);
  const due = secretsHere(both, FR, DAY).next; assert.equal(count(both, addGameDays(due, -1)), 0); assert.equal(count(both, due), 1, "and it comes on the day it says");
  const ended = siphon(run(both, [61]), ["cameras", "phones"], "", on); assert.equal(count(skip(ended, on, 60), addGameDays(on, 60)), 4, "he keeps what he has"); assert.equal(secretsHere(ended, FR, on).next, "");
});

test("one used on somebody in power makes them owe him, with a card only from then on, and he reads what it is", () => {
  const world = start(2 * Math.ceil(MONTH)), them = invented(), names = () => canOwe(world, FR, when).map((one) => one.id);
  assert.ok(names().includes(them.id)); assert.equal(world.circle.people.length, 1);
  const used = ok(withSecretUsed(world, { country: FR, person: them.id }, when)), card = used.circle.people.find((one) => one.name === them.name);
  assert.ok(card.owes); assert.equal(card.group, "people"); assert.equal(used.circle.people.length, 2); assert.equal(count(used, DAY), 1);
  assert.deepEqual(secretsHere(used, FR, DAY).over, [{ name: them.name, secret: them.secret }]); assert.ok(!JSON.stringify(used.circle).includes(them.secret), "what it is stays off the card the AI reads");
  assert.ok(!canOwe(used, FR, when).some((one) => one.id === them.id), "once each, till it is called in");
  const real = ok(withSecretUsed(used, { country: FR, person: "record:none" in used ? "" : canOwe(used, FR, when).find((one) => one.real).id }, when)); assert.equal(secretsHere(real, FR, DAY).over[1].secret, "", "nothing is made up of somebody who truly lives");
  assert.match(withSecretUsed(real, { country: FR, person: canOwe(real, FR, when)[0].id }, when).problem, /no secret/);
  assert.match(withSecretUsed(world, { country: FR, person: "a" }, when).problem, /Choose/);
});
test("used on whoever leads the country, its army does as he says once", () => {
  const world = start(Math.ceil(MONTH)), leader = canOwe(world, FR, when).find((one) => one.name === leaderOf(world, FR).name);
  assert.equal(saysIn(world, FR, { date: DAY, player: HIM }).how, ""); assert.equal(saysIn(ok(withSecretUsed(world, { country: FR, person: leader.id }, when)), FR, { date: DAY, player: HIM }).how, "owes");
});
test("one sold pays, and Undo and a save keep all of it straight", () => {
  const world = start(Math.ceil(MONTH)), sold = ok(withSecretSold(world, { country: FR }, when)); assert.equal(fortuneOf(sold, HIM), 1000 + SECRETS.price); assert.equal(count(sold, DAY), 0); assert.ok(withSecretSold(sold, { country: FR }, when).problem);
  const them = invented(), kept = JSON.parse(JSON.stringify(withRecordChange(world, ok(withSecretUsed(world, { country: FR, person: them.id }, when)), { id: "one", date: DAY, player: HIM })));
  assert.ok(recordChangeFor(kept, { id: "one" }).notes.includes(`France: a secret used on ${them.name}`));
  const undone = undoRecordChange(kept, "one").world; assert.equal(count(undone, DAY), 1); assert.equal(undone.circle.people.length, 1);
});
test("what a favour adds to what the AI reads", () => {
  let world = start(20 * Math.ceil(MONTH)); const size = (at) => circleText(at.circle, { owing: at.circle.people.map((one) => one.id) }).length, was = size(world), said = [];
  for (let n = 1; n <= 10; n += 1) { const them = canOwe(world, FR, when)[0]; if (!them) break; world = ok(withSecretUsed(world, { country: FR, person: them.id }, when)); if (n === 1 || n === 10) said.push(size(world) - was); }
  if (process.env.SHOW) console.log("FAVOUR", said);
  assert.ok(said[0] < 160 && said[1] < 1500, String(said));
});
