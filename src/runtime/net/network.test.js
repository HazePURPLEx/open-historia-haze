/*! Open Historia — his servers and his AI network © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { fortuneOf, normalizeCharacter } from "../character.js";
import { addGameDays } from "../gameDates.js";
import { recordChangeFor, undoRecordChange, withRecordChange } from "../recordChanges.js";
import { normalizeNet } from "./kept.js";
import { DATA_CENTRE, SYSTEMS } from "./numbers.js";
import { networkOf, priceSaid, withAiOnNet, withDataCentre } from "./network.js";
import { settleNet, withBreakIn } from "./program.js";
import { netView } from "./view.js";

const HIM = "Zed Smith", DAY = "2017-07-15", when = { date: DAY };
const TOWN = { town: "Reykjavik", country: "Iceland", lng: -21.9, lat: 64.15 };
const AIS = [{ id: "c", name: "Atlas", tier: "core", count: 1 }, { id: "a", name: "Wren", tier: "advanced", count: 1, job: { kind: "research" } }, { id: "m", name: "Finch", tier: "medium", count: 12 }];
const game = (money = 50e6, more = {}) => ({ person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", prefix: "£", decimals: 2, minimum: 0 }], values: { fortune: money } }, character: { settings: { fortuneStat: "fortune" }, ais: AIS, ...more } });
const ok = (done) => { assert.equal(done.problem, undefined, done.problem); return done.world; };
const press = (before, after, id) => withRecordChange(before, after, { id, source: "You (The Net)", date: DAY, player: HIM });

test("a data centre is paid for, stands where he put it, and runs fifty", () => {
  const { world, cost } = withDataCentre(game(), HIM, TOWN, when);
  assert.equal(cost, DATA_CENTRE.price); assert.equal(fortuneOf(world, HIM), 30e6);
  assert.deepEqual(networkOf(world, DAY).servers, { has: 50, busy: 0, free: 50 }); assert.deepEqual(networkOf(world, DAY).centres, [{ id: "site-1", town: "Reykjavik", country: "Iceland" }]);
  assert.deepEqual(netView(world, DAY).servers.map(({ at, town, holds }) => [at, town, holds]), [[[-21.9, 64.15], "Reykjavik", 50]]);
  assert.deepEqual(normalizeCharacter(world.character).ledger.map(({ text, amount }) => [text, amount]), [["A data centre in Reykjavik", -20e6]]);
  const two = ok(withDataCentre(world, HIM, { ...TOWN, town: "Akureyri" }, when)); assert.equal(networkOf(two, DAY).servers.has, 100); assert.equal(fortuneOf(two, HIM), 10e6);
});

test("with too little money, or nowhere to stand, nothing is built and nothing is paid", () => {
  const poor = game(19_990_000), no = withDataCentre(poor, HIM, TOWN, when);
  assert.equal(no.world, poor); assert.equal(no.problem, "That costs £20m, and you have £19.9m.");
  const nowhere = game(), done = withDataCentre(nowhere, HIM, { town: "Reykjavik" }, when); assert.equal(done.world, nowhere); assert.match(done.problem, /where it stands/);
  assert.equal(fortuneOf(ok(withDataCentre(game(20e6), HIM, TOWN, when)), HIM), 0, "to the last pound");
  // A game that keeps no money of his.
  assert.equal(networkOf(ok(withDataCentre({ character: { ais: AIS } }, HIM, TOWN, when)), DAY).servers.has, 50);
  assert.deepEqual([priceSaid(game(), 20e6), priceSaid(game(), 1.25e9), priceSaid(game(), 950)], ["£20m", "£1.2bn", "£950"]);
});

test("whoever he is out as pays, as in a shop", () => {
  const world = game(5e6, { identities: [{ id: "heron", name: "The Heron", fortune: 25e6 }], wearing: "heron" }), done = ok(withDataCentre(world, HIM, TOWN, when));
  assert.equal(fortuneOf(done, HIM), 5e6); assert.equal(normalizeCharacter(done.character).identities[0].fortune, 5e6);
});

test("Undo takes it back, the money too, and a world with nothing on the Net is as it was", () => {
  const before = game(), built = press(before, ok(withDataCentre(before, HIM, TOWN, when)), "one"); assert.equal(fortuneOf(built, HIM), 30e6);
  assert.ok(recordChangeFor(built, { id: "one" }).notes.includes("A data centre in Reykjavik: built"));
  const back = undoRecordChange(built, "one").world; assert.equal(back.net, undefined); assert.equal(fortuneOf(back, HIM), 50e6); assert.deepEqual(normalizeCharacter(back.character).ledger, []);
  // An AI put on after it is not taken off by undoing that alone, but goes with the data centre.
  const on = press(built, ok(withAiOnNet(built, "c", true, when)), "two"), off = undoRecordChange(on, "two").world; assert.deepEqual(normalizeNet(off.net).ais, []); assert.equal(networkOf(off, DAY).servers.has, 50); assert.equal(fortuneOf(off, HIM), 30e6);
  assert.equal(fortuneOf(undoRecordChange(on, "one").world, HIM), 50e6);
});

test("his AIs: a tick for each and what it adds, and they keep their other jobs", () => {
  let world = game(); const rows = () => networkOf(world, DAY).ais.map(({ name, on, power, idle }) => [name, on, power, idle]);
  assert.deepEqual(rows(), [["Atlas", false, 1000, 0], ["Wren", false, 100, 0], ["Finch", false, 120, 0]]); assert.deepEqual([networkOf(world, DAY).strength, networkOf(world, DAY).days], [0, null]);
  world = ok(withAiOnNet(world, "a", true, when)); assert.deepEqual([networkOf(world, DAY).strength, networkOf(world, DAY).days], [100, 10]); assert.equal(world.character.ais[1].job.kind, "research");
  world = ok(withAiOnNet(world, "c", true, when)); assert.deepEqual([networkOf(world, DAY).strength, networkOf(world, DAY).days], [1100, 3]);
  assert.equal(withAiOnNet(world, "c", true, when).world, world, "on already");
  world = ok(withAiOnNet(world, "a", false, when)); assert.deepEqual(rows().map(([, on]) => on), [true, false, false]); assert.equal(withAiOnNet(world, "nobody", true, when).world.net.ais.length, 1);
  // Paused, it is on the Net still and adds nothing.
  const paused = { ...world, character: { ...world.character, ais: AIS.map((ai) => (ai.id === "c" ? { ...ai, paused: true } : ai)) } }, now = networkOf(paused, DAY); assert.deepEqual([now.strength, now.days, now.ais[0].on, now.ais[0].paused], [0, null, true, true]);
});

test("the break-ins on their way: those of one press together, the soonest first, and gone from the list once they are his", () => {
  let world = ok(withAiOnNet(ok(withDataCentre(game(), HIM, TOWN, when)), "c", true, when));
  world = ok(withBreakIn({ ...world, intelligence: { Germany: 80 } }, { country: "Germany", systems: ["banks", "news"] }, when)); world = ok(withBreakIn(world, { country: "Spain", systems: SYSTEMS }, when));
  assert.deepEqual(networkOf(world, "2017-07-16").coming.map(({ country, systems, done, share }) => [country, systems.length, done, Math.round(share * 100)]), [["Spain", 6, "2017-07-18", 33], ["Germany", 2, "2017-07-21", 17]]);
  const later = networkOf(world, "2017-07-18"); assert.deepEqual([later.in, later.allHis, later.coming.length, later.servers.busy], [1, 1, 1, 8]);
  const none = networkOf(game(), DAY); assert.deepEqual([none.in, none.allHis, none.centres, none.coming, none.servers.has], [0, 0, [], [], 0]);
});

test("ninety days at once and ninety of one day show the same card", () => {
  const start = ok(withBreakIn(ok(withAiOnNet(ok(withDataCentre(game(), HIM, TOWN, when)), "a", true, when)), { country: "Spain", systems: ["banks", "power"] }, when));
  let short = start; for (let n = 0; n < 90; n += 1) short = settleNet(short, HIM, addGameDays(DAY, n), addGameDays(DAY, n + 1)).world;
  const long = settleNet(start, HIM, DAY, addGameDays(DAY, 90)).world; assert.deepEqual(short.net, long.net); assert.deepEqual(networkOf(short, addGameDays(DAY, 90)), networkOf(long, addGameDays(DAY, 90))); assert.equal(networkOf(long, addGameDays(DAY, 90)).in, 1);
});

test("his data centres count in what he is worth, at what they cost", async () => {
  const { worthOf } = await import("../character.js"), { centresWorth } = await import("./kept.js");
  const world = { character: { cash: 100 } }, site = { id: "site-1", name: "", town: "Leeds", country: "United Kingdom", lng: -1.5, lat: 53.8, since: "2016-01-01" }, built = { ...world, net: { sites: [site, { ...site, id: "site-2" }], ais: [], countries: [], on: "2016-01-01" } };
  assert.equal(centresWorth(built), 40e6); assert.equal(worthOf(built).total - worthOf(world).total, 40e6); assert.equal(worthOf(world).centres, undefined);
});
