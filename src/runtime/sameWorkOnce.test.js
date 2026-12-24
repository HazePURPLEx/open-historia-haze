/*! Open Historia — work done once: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/sameWorkOnce.test.js
// What was slow on a slow computer was the same work again: a sheet tidied once for each company on it, an index of every country built for each
// country asked about, the whole world put in order to read one list of it. Each answer is what it was; how often a record is read is counted.
import test from "node:test";
import assert from "node:assert/strict";
import { yearlyIncome, yearlyMoney, yearlyPay } from "./character.js";
import { comingUp } from "./comingUp.js";
import { agreementsOfWorld, consolidatedHistoryOfWorld, landsOfWorld, normalizeWorldState, relationsOfWorld, warsOfWorld } from "./gameState.js";
import { normalizePoliticalActorRecord, normalizePoliticalActors } from "./politicalActors.js";
import { withElectionOn } from "./races.js";
import { weekPlan, weeksPlan } from "./schedule.js";
import { votesOf } from "./votes.js";

// `value`, with each reading of its `key` counted.
const counted = (value, key) => { let reads = 0; const kept = value[key], out = { ...value }; Object.defineProperty(out, key, { enumerable: true, get: () => { reads += 1; return kept; } }); return [out, () => reads]; };
const AT = "2016-01-01T00:00:00.000Z";
const names = Array.from({ length: 40 }, (_, at) => `Land ${String(at).padStart(2, "0")}`).concat("United Kingdom");
const party = (name, percent) => ({ id: name.toLowerCase(), name, support: { percent } });
const world = () => ({
  person: { home: "United Kingdom" }, polityOverrides: Object.fromEntries(names.map((name) => [name, { name, status: "active" }])), regionOwnershipOverrides: Object.fromEntries(names.map((name, at) => [`r-${at}`, name])),
  politicalActors: { byPolity: Object.fromEntries(names.map((name) => [name, { polityKey: name, parties: [party("Reds", 40), party("Blues", 35)], politicalSystem: { representation: "electoral" }, government: { headOfGovernment: { name: `Head of ${name}`, title: "Prime Minister" }, nextElection: { status: "scheduled", kind: "legislative", earliestDate: "2020-05-07", latestDate: "2020-05-07" } } }])) },
});

test("what a year brings is worked out on a sheet read once, however many companies are on it", () => {
  const sheet = { businesses: Array.from({ length: 12 }, (_, at) => ({ name: `Shop ${at}`, status: "running", stake: 50, income: 1000 + at })), jobs: [{ name: "The Crown", status: "working", pay: 9360 }] };
  const [character, reads] = counted(sheet, "businesses"), money = yearlyMoney(character, "Ann");
  assert.ok(reads() <= 2, `${reads()} readings`);
  assert.equal(yearlyIncome(sheet), 6033); assert.equal(yearlyPay(sheet), 9360); assert.ok(money.in >= 15393 && money.tax >= 0);
});

test("a country is found among all of them by one index", () => {
  const [kept, reads] = counted(world(), "regionOwnershipOverrides"), next = withElectionOn(kept, "United Kingdom", "2017-06-08");
  assert.equal(next.politicalActors.byPolity["United Kingdom"].government.nextElection.latestDate, "2017-06-08");
  assert.ok(reads() < 12, `${reads()} readings for ${names.length} countries`);
  const [again, more] = counted(world(), "regionOwnershipOverrides"); votesOf(again); assert.ok(more() < 12, `${more()} readings`);
});

test("several weeks are the weeks one by one, and what is coming up reads his schedule for all of them together", () => {
  const w = { schedule: { entries: [{ id: "e-1", kind: "appearance", what: "Council", where: "Leeds", every: "Thursday", active: true }], settings: { home: "Hove" } } };
  assert.deepEqual(weeksPlan(w, "2016-02-01", 3), ["2016-02-01", "2016-02-08", "2016-02-15"].flatMap((day) => weekPlan(w, day)));
  assert.deepEqual(weeksPlan(w, "", 3), []);
  const [kept, reads] = counted(w, "schedule"); assert.equal(comingUp(kept, "2016-02-01").filter((row) => row.kind === "appearance").length, 8); assert.ok(reads() <= 6, `${reads()} readings`);
});

test("one list of a world is the one the whole of it has", () => {
  const w = { ...world(), relations: [{ a: "Land 01", b: "Land 02", score: 40, status: "friendly", createdAt: AT, updatedAt: AT }], agreements: [{ id: "a-1", title: "A pact", type: "trade", parties: ["Land 01", "Land 03"], status: "active", createdAt: AT, updatedAt: AT }], wars: [{ id: "w-1", title: "A war", status: "active", sideA: ["Land 04"], sideB: ["Land 05"], startedDate: "2016-01-01", createdAt: AT, updatedAt: AT }], consolidatedHistory: [{ summary: "It began.", throughEventId: "e-1", createdAt: AT }] }, whole = normalizeWorldState(w), { customRegions, ...lands } = landsOfWorld(w);
  assert.deepEqual([relationsOfWorld(w), agreementsOfWorld(w), warsOfWorld(w), consolidatedHistoryOfWorld(w)], [whole.relations, whole.agreements, whole.wars, whole.consolidatedHistory]);
  assert.deepEqual([customRegions, lands], [whole.customRegions, { polityOverrides: whole.polityOverrides, regionOwnershipOverrides: whole.regionOwnershipOverrides }]);
});

test("a country's record that is as it was gives the same answer, its own each time, and one changed in place gives the new one", () => {
  const { politicalActors } = world(), plain = (given) => Object.fromEntries(Object.entries(given.byPolity).map(([key, one]) => [key, normalizePoliticalActorRecord(one, key)]));
  const first = normalizePoliticalActors(politicalActors), second = normalizePoliticalActors(politicalActors);
  assert.deepEqual(first.byPolity, plain(politicalActors)); assert.deepEqual(second, first);
  assert.notEqual(second.byPolity["Land 01"], first.byPolity["Land 01"]); assert.notEqual(second.byPolity["Land 01"].parties, first.byPolity["Land 01"].parties);
  second.byPolity["Land 01"].parties.push(party("Greens", 5)); second.byPolity["Land 02"].government.headOfGovernment.name = "Somebody Else";
  assert.equal(first.byPolity["Land 01"].parties.length, 2);
  const third = normalizePoliticalActors(second); assert.deepEqual(third.byPolity, plain(second)); assert.equal(third.byPolity["Land 01"].parties.length, 3);
  assert.deepEqual(JSON.stringify(normalizePoliticalActors(politicalActors)), JSON.stringify(first));
});
