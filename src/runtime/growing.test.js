/*! Open Historia — what he does builds him: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/growing.test.js
import assert from "node:assert/strict";
import { test } from "node:test";
import { settleDeals } from "./deals.js";
import { grown } from "./growing.js";
import { undoRecordChange, withRecordChange } from "./recordChanges.js";
import { buyGround, joinWith, partWays, settleFights, startFight } from "./turf/ground.js";
import { BARS, barValue, LIVES, POWER_CONTROL, withUnpaid, withYourStatsBegun, yourStatRows } from "./yourStats.js";

const KEYS = [...BARS, ...LIVES, POWER_CONTROL].map((one) => one.key), DAY = "2016-01-10", TO = "2016-01-20", player = "United Kingdom";
const world = (more = {}, values = {}) => withYourStatsBegun({ person: { home: player, stats: yourStatRows(), values: { ...Object.fromEntries(KEYS.map((key) => [key, 0])), ...values } }, character: { cash: 0, turf: [], rivals: [] }, ...more });
// What each bar came to between two worlds: { bar: points }.
const built = (now) => Object.fromEntries(KEYS.map((key) => [key, barValue(now, key)]).filter(([, value]) => value));
const between = (before, change, more = {}) => grown(before, { ...before, ...change }, { to: TO, player, ...more }).world;
const venture = (more = {}) => ({ id: "v1", name: "Pocket", kind: "app", stage: "building", audience: 10, staff: 0, started: "2015-06-01", releases: [], history: [], ...more });
const firms = (...all) => ({ ventures: { ventures: all } });
const deal = (more = {}) => ({ id: "d1", with: "Kelvin", about: "rent", status: "accepted", signed: DAY, started: DAY, offers: {}, pay: { amount: 100, every: "month" }, history: [], ...more });
const deals = (...all) => ({ deals: { deals: all } });
const vote = (...pushes) => ({ votes: [{ id: "eu", race: { kind: "council", country: player, date: "2016-05-05", begun: DAY, title: "Hackney", who: "Me", him: true, sides: [{ name: "Me", start: 50 }, { name: "Other", start: 50 }] }, pushes }] });
const push = (more = {}) => ({ date: DAY, side: "Me", size: "medium", points: 2, what: "A speech", ...more });

test("a deal signed counts by what it brings in a year, once, on the day it was signed", () => {
  const signed = (pay) => built(between(world(), deals(deal({ pay }))));
  assert.deepEqual([{ amount: 100, every: "month" }, { amount: 5000, every: "month" }, { once: 300000 }].map((pay) => signed(pay).business), [2, 4, 8]);
  assert.equal(signed({ once: 5 }).architect, 2);
  const now = between(world(), deals(deal()));
  assert.deepEqual(now.person.yours.log.map(({ on, why }) => [on, why]), [[DAY, "A deal signed with Kelvin"], [DAY, "A deal signed with Kelvin"]]);
  assert.deepEqual(built(grown(now, now, { to: TO }).world), built(now), "nothing new, nothing counted");
  assert.deepEqual(built(between(world(), deals(deal({ status: "talking", signed: "" })))), {});
});
test("a deal kept to its end builds Trust; one called off doesn't", () => {
  const before = world(deals(deal({ signed: "2015-01-01", ends: DAY, started: "2015-01-01" }))), ran = settleDeals(before.deals, "2016-01-01", TO);
  assert.deepEqual(built(between(before, { deals: ran.deals })), { reputation: 5 });
  assert.deepEqual(built(between(before, deals(deal({ signed: "2015-01-01", ends: DAY, status: "ended" })))), {});
});
test("a business up a stage, each stage once, however often it falls back", () => {
  const start = world(firms(venture())), big = between(start, firms(venture({ stage: "growing" })));
  assert.deepEqual(built(big), { business: 8 });
  const back = between(between(big, firms(venture({ stage: "fading" }))), firms(venture({ stage: "growing" })));
  assert.deepEqual(built(back), { business: 8 });
  assert.deepEqual(built(between(back, firms(venture({ stage: "big" })))), { business: 12 });
  assert.deepEqual(built(between(world(firms(venture({ stage: "big" }))), firms(venture({ stage: "big", audience: 20 })))), {}, "what he had as it began is no news");
});
test("one bought, one opened abroad, one sold and one floated", () => {
  const had = venture({ stage: "big" }), start = world(firms(had));
  assert.deepEqual(built(between(start, firms(had, venture({ id: "v2", name: "Mill", stage: "big", bought: DAY })))), { business: 4 });
  assert.deepEqual(built(between(start, firms(had, venture({ id: "v3", name: "Pocket Germany", stage: "launched", branchOf: "v1", started: DAY })))), { business: 4 });
  assert.deepEqual(built(between(start, firms({ ...had, stage: "closed", soldTo: "Kelvin", soldFor: 9 }))), { business: 8 });
  assert.deepEqual(built(between(start, { deals: { deals: [], floats: [{ company: "Pocket", since: DAY }] } })), { business: 8 });
});
test("his people: the first hire, a manager, twice as many, and none of an AI's", () => {
  const start = world(firms(venture())), staffed = (staff, more) => firms(venture({ staff, ...more }));
  const first = between(start, staffed(4));
  assert.deepEqual(built(first), { leadership: 4 });
  assert.deepEqual(built(between(first, staffed(19))), { leadership: 4 }, "from ten up");
  const twice = between(first, staffed(20));
  assert.deepEqual(built(twice), { leadership: 10 });
  assert.deepEqual(built(between(between(twice, staffed(2)), staffed(20))), { leadership: 10 }, "let go and taken on again");
  assert.deepEqual(built(between(twice, staffed(500))), { leadership: 16 }, "one leap is one");
  assert.deepEqual(built(between(between(twice, staffed(500)), staffed(900))), { leadership: 16 });
  assert.deepEqual(built(between(start, staffed(40, { aiRun: true }))), {});
  const ceo = { advisorOrders: { companyPolicies: [{ player, company: "Pocket", manager: { kind: "ceo", name: "Ann Lee" } }] } };
  const run = between(start, ceo);
  assert.deepEqual(built(run), { leadership: 4 });
  assert.deepEqual(built(between(between(run, { advisorOrders: {} }), ceo)), { leadership: 4 });
});
test("a borough, a street fight, a gang taken and one that stands with him, a dealer", () => {
  const ask = { to: TO, player }, start = world({}, {}), rich = { ...start, character: { ...start.character, cash: 1e9 } };
  const fought = settleFights(startFight(start, { id: "a", gang: "hill-family", area: "sutton", date: DAY }).world, TO).world;
  assert.deepEqual(built(grown(start, fought, ask).world), { fitness: 4, underworld: 4, warlord: 5 });
  assert.deepEqual(built(grown(rich, buyGround(rich, "p", { gang: "hill-family", area: "sutton", date: DAY }).world, ask).world), { underworld: 4, warlord: 3 });
  const all = settleFights(startFight(start, { id: "a", gang: "elmgrove", date: DAY }).world, "2017-01-01").world, many = all.character.turf.length;
  const done = built(grown(start, all, { ...ask, to: "2017-01-01" }).world);
  assert.equal(done.fitness, 4, "one fight, for all of it"); assert.equal(done.underworld, 10 + 4 * many);
  const allied = grown(start, joinWith(start, "elmgrove", DAY).world, ask).world;
  assert.equal(allied.person.values.underworld, 10);
  const parted = grown(allied, partWays(allied, "elmgrove").world, ask).world;
  assert.equal(grown(parted, joinWith(parted, "elmgrove", DAY).world, ask).world.person.values.underworld, 10, "once for each gang");
  assert.deepEqual(built(between(start, { gangs: { dealers: [{ id: "x", name: "Ray", area: "sutton", drug: "weed", since: DAY }] } })), { underworld: 2 });
});
test("a push in a vote by its size, a seat, a party, a law and a movement", () => {
  const start = world(vote());
  assert.deepEqual(["small", "medium", "large", "huge"].map((size) => built(between(start, vote(push({ size }))))), [[2], [4], [8], [8]].map(([politicalInfluence]) => ({ politicalInfluence, paragon: 2 })));
  assert.deepEqual(built(between(start, vote(push(), push()))), { politicalInfluence: 8, paragon: 4 }, "the same thing done twice is two");
  const won = (kind) => { const { votes: [one] } = vote(); return { votes: [{ ...one, race: { ...one.race, kind }, result: { date: DAY, side: "Me", shares: { Me: 60, Other: 40 } } }] }; };
  assert.deepEqual(built(between(start, won("council"))), { politicalInfluence: 10 });
  assert.deepEqual(built(between(start, won("party"))), { leadership: 10 });
  const law = (source) => ({ laws: [{ id: "l1", country: player, title: "Clean Air Act", text: "…", source, enacted: DAY }] });
  assert.deepEqual(built(between(start, law("panel"))), { politicalInfluence: 6, paragon: 5 });
  assert.deepEqual(built(between(start, law("story"))), {}, "a government's own, not his");
});
test("a war of his won; one lost, or somebody else's, is nothing to him", () => {
  const war = (more = {}) => ({ wars: [{ id: "w", name: "The Island War", sideA: ["My army"], sideB: ["Borduria"], own: true, status: "active", ...more }] }), start = world(war());
  const ended = (more) => war({ status: "ended", endedDate: DAY, ...more });
  assert.deepEqual(built(between(start, ended({ outcome: { lost: ["Borduria"] } }))), { leadership: 8, publicProfile: 10 });
  assert.deepEqual(built(between(start, ended({ outcome: { lost: ["My army"] } }))), {});
  assert.deepEqual(built(between(start, ended({ own: false, outcome: { lost: ["Borduria"] } }))), {});
  assert.deepEqual(built(between(start, ended({ outcome: { lost: ["Borduria"] } }), { wars: false })), {}, "counted once its days are gone through");
});
test("whole months: everything paid, his companies, his people; the same in one skip or thirty", () => {
  const start = world(firms(venture({ stage: "growing", staff: 12 }))), skip = { player, bills: true };
  const once = grown(start, start, { ...skip, from: "2016-01-01", to: "2016-03-01" }).world;
  assert.deepEqual(built(once), { reputation: 12, business: 8, leadership: 16 });
  const days = Array.from({ length: 60 }, (_, day) => new Date(Date.UTC(2016, 0, 1 + day)).toISOString().slice(0, 10));
  const many = days.reduce((now, from, at) => grown(now, now, { ...skip, from, to: days[at + 1] || "2016-03-01" }).world, start);
  assert.deepEqual(built(many), built(once)); assert.deepEqual(many.person.yours.log, once.person.yours.log);
  const behind = withUnpaid(start, "2016-01-20");
  assert.deepEqual(built(grown(behind, behind, { ...skip, from: "2016-01-20", to: "2016-02-10" }).world).reputation, undefined, "a month with one unpaid");
  assert.equal(built(grown(start, start, { player, from: "2016-01-01", to: "2016-03-01" }).world).reputation, undefined, "no bills, none paid");
});
test("at once, with an Undo that takes back what it built and nothing else", () => {
  const start = world({}, { business: 10 }), ask = { date: DAY, player };
  const one = withRecordChange(start, { ...start, ...deals(deal()) }, { ...ask, id: "a" });
  assert.equal(barValue(one, "business"), 12);
  assert.ok(one.recordChanges[0].notes.some((note) => /Business: 10 → 12/.test(note)), one.recordChanges[0].notes.join("; "));
  const two = withRecordChange(one, { ...one, gangs: { dealers: [{ id: "x", name: "Ray", area: "sutton", drug: "weed", since: DAY }] } }, { ...ask, id: "b" });
  const back = undoRecordChange(two, "a");
  assert.deepEqual(back.undone, ["a"]);
  assert.deepEqual([barValue(back.world, "business"), barValue(back.world, "architect"), barValue(back.world, "underworld")], [10, 0, 2]);
  assert.deepEqual(back.world.person.yours.log.map((row) => row.why), ["Ray deals for you"]);
  // One that moved his stats itself, undone after what built him was: nothing of it comes back with it (BUGS.md B-420).
  const known = withRecordChange(one, { ...one, person: { ...one.person, values: { ...one.person.values, business: one.person.values.business + 5 } } }, { ...ask, id: "e" });
  assert.equal(barValue(known, "business"), 17);
  const less = undoRecordChange(known, "a").world; assert.equal(barValue(less, "business"), 15);
  assert.equal(barValue(undoRecordChange(less, "e").world, "business"), 10);
  // A stage undone counts again when it is reached again.
  const small = world(firms(venture())), grew = withRecordChange(small, { ...small, ...firms(venture({ stage: "launched" })) }, { ...ask, id: "c" }), undone = undoRecordChange(grew, "c").world;
  assert.equal(barValue(undone, "business"), 0);
  assert.equal(barValue(withRecordChange(undone, { ...undone, ...firms(venture({ stage: "launched" })) }, { ...ask, id: "d" }), "business"), 4);
});
test("a game without the new bars is left as it was", () => {
  const plain = { person: { home: player, stats: yourStatRows(), values: { business: 5 } } }, after = { ...plain, ...deals(deal()) };
  assert.equal(grown(plain, after, { to: TO, player }).world, after);
});
test("a movement with twice the people, counted from the first it had", () => {
  const behind = (n) => ({ character: { cash: 0, turf: [], rivals: [], movements: [{ name: "Fair Rents", backers: { by: { "GBR-1": n } } }] } }), start = world(behind(600));
  const two = between(start, behind(1300));
  assert.deepEqual(built(two), { politicalInfluence: 4, paragon: 3 });
  assert.deepEqual(built(between(between(two, behind(500)), behind(1300))), { politicalInfluence: 4, paragon: 3 });
  assert.deepEqual(built(between(two, behind(2600))), { politicalInfluence: 8, paragon: 6 });
});
test("a steady month of each comes to what the plan counts (pace.py)", () => {
  const start = world(firms(venture({ stage: "launched", staff: 12 }), venture({ id: "v2", name: "Mill", stage: "launched" })));
  const month = { ...start, ...firms(venture({ stage: "growing", staff: 12 }), venture({ id: "v2", name: "Mill", stage: "launched" })),
    ...deals(deal({ pay: { amount: 2000, every: "month" } }), deal({ id: "d2", pay: { amount: 2000, every: "month" } })), ...vote(push(), push({ what: "A march" }), push({ what: "A film" })),
    character: { ...start.character, turf: ["sutton", "merton", "croydon"].map((area) => ({ id: area, name: area, area, kind: "streets", pays: 0, stages: [{ status: "held", date: DAY, why: "Bought" }] })) },
    gangs: { dealers: ["a", "b"].map((id) => ({ id, name: id, area: "sutton", drug: "weed", since: DAY })) } };
  const now = built(grown(start, month, { from: "2016-01-01", to: "2016-02-01", player, bills: true }).world);
  assert.equal(now.business, 2 * 4 + 4 + 4); assert.equal(now.politicalInfluence, 3 * 4); assert.equal(now.underworld, 3 * 4 + 2 * 2); assert.equal(now.reputation, 6);
  // (8 a month leading a middling firm; the men of three boroughs are twelve's double or more, and are told so.)
  assert.ok(now.leadership >= 8, String(now.leadership));
});
test("a country he comes to lead is a seat won, once", () => {
  const start = { ...world(), politicalActors: { byPolity: { Borduria: { government: { headOfGovernment: "Olaf Berg" }, leader: { name: "Olaf Berg" } } } } };
  const led = between(start, { politicalActors: { byPolity: { Borduria: { government: { headOfGovernment: player }, leader: { name: player } } } } });
  assert.deepEqual(built(led), { politicalInfluence: 10, publicProfile: 20 });
  assert.deepEqual(built(between(led, {})), { politicalInfluence: 10, publicProfile: 20 });
});

test("more of the same from a vote's card is one deed, however many presses it took", () => {
  const line = (points, size, what) => vote(push({ how: "mps", points, size, what })), builtBy = (...steps) => { let now = world(); for (const step of steps) now = between(now, step); return built(now); };
  const once = builtBy(line(1, "small", "3 MPs won over, £3m"));
  assert.ok(once.politicalInfluence > 0);
  assert.deepEqual(builtBy(line(0.3, "small", "1 MP won over, £1m"), line(0.6, "small", "2 MPs won over, £2m"), line(1, "small", "3 MPs won over, £3m")), once);
  const grew = [line(1, "small", "3 MPs won over, £3m"), line(4, "large", "30 MPs won over, £30m")];
  assert.ok(builtBy(...grew).politicalInfluence > once.politicalInfluence, "a bigger size counts once more");
  assert.deepEqual(builtBy(...grew, line(4.2, "large", "31 MPs won over, £31m")), builtBy(...grew));
});
