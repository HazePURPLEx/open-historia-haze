// How a country feels about its government, by the game's own sums (countrySums.js).
// Run with: node --test src/runtime/countrySums.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { LEFT_THE_EU, feelingOf, normalizeSums, statPushOf, sumsOf, supportMoved, withNewsCapped, withStatPushes, withSumsAt, withSumsBegun, withSumsOnRecord, withSumsSaid, withSumsWoundBack, withSumsYours } from "./countrySums.js";
import { polityChanged } from "../../server/polityChanged.js";

const UK = "United Kingdom";
const world = () => ({ politicalActors: { byPolity: { [UK]: { government: { approval: 42, stability: 80 }, parties: [] } } } });
const begun = () => withSumsBegun(world(), UK, "2016-01-01");

test("left alone, a country stays where the scenario put it", () => {
  const after = withSumsAt(begun(), UK, "2018-01-01");
  const { support, stability } = feelingOf(after, UK);
  assert.ok(support > 40.5 && stability > 78.5, "but for what was already on its way");
  const plain = withSumsBegun({ politicalActors: { byPolity: { Narnia: { government: { approval: 55, stability: 61 } } } } }, "Narnia", "2016-01-01");
  assert.deepEqual(feelingOf(withSumsAt(plain, "Narnia", "2018-01-01"), "Narnia"), { support: 55, stability: 61 }, "one with no figures of its own stays to the last digit");
  assert.equal(withSumsOnRecord(plain, "Narnia"), plain, "and its record is not written over");
});

test("one long skip and the same days in short ones come to the same", () => {
  const news = [{ stat: "support", way: "down", size: "large", what: "a strike", date: "2016-02-10" }, { stat: "support", way: "up", size: "small", what: "a budget", date: "2016-05-01" }];
  const once = withSumsAt(begun(), UK, "2016-07-01", news);
  let parts = begun();
  for (const [from, to] of [["2016-01-01", "2016-02-10"], ["2016-02-10", "2016-04-02"], ["2016-04-02", "2016-07-01"]]) {
    parts = withSumsAt(parts, UK, to, news.filter((push) => push.date > from && push.date <= to));
  }
  assert.deepEqual(sumsOf(parts, UK), sumsOf(once, UK));
});

test("news fades by itself, and what a part moves reaches the next", () => {
  const hit = withSumsAt(begun(), UK, "2016-01-01", [{ stat: "support", way: "down", size: "huge", what: "a scandal", date: "2016-01-01" }]);
  assert.equal(Math.round(feelingOf(hit, UK).support), 30);
  const month = feelingOf(withSumsAt(hit, UK, "2016-01-31"), UK);
  assert.ok(month.support > 32 && month.support < 35, `on its way back: ${month.support}`);
  assert.ok(month.stability < 80 && month.stability > 77);
  const years = feelingOf(withSumsAt(hit, UK, "2019-01-01"), UK);
  const left = feelingOf(withSumsAt(begun(), UK, "2019-01-01"), UK);
  assert.ok(Math.abs(years.support - left.support) < 1.5 && Math.abs(years.stability - left.stability) < 1.5, "and in time it is forgotten");
});

test("what lasts moves where a number rests, and an Action that sets one sets it", () => {
  const voted = withSumsAt(begun(), UK, "2017-06-01", [{ stat: "stability", way: "down", size: "large", what: "the vote", date: "2016-06-23", lasts: true }]);
  assert.equal(Math.round(feelingOf(voted, UK).stability), 73);
  const said = withSumsSaid(begun(), UK, { support: 90 }, "2016-01-01");
  assert.equal(feelingOf(said, UK).support, 90);
  assert.ok(feelingOf(withSumsAt(said, UK, "2018-01-01"), UK).support > 88);
  assert.equal(Math.round(supportMoved(said, UK)), 48);
  assert.equal(withSumsOnRecord(said, UK).politicalActors.byPolity[UK].government.approval, 90);
  // What lasts in one reaches the other: a law that lifts Support for good leaves the country steadier (counted from its home,
  // it left Stability at 79.7; Claude A, 2026-12-22 21:04).
  const law = withSumsAt(begun(), UK, "2019-01-01", [{ stat: "support", way: "up", size: "large", what: "a law", date: "2016-02-01", lasts: true }]);
  const without = withSumsAt(begun(), UK, "2019-01-01");
  assert.ok(feelingOf(law, UK).support - feelingOf(without, UK).support > 5.5);
  assert.ok(feelingOf(law, UK).stability - feelingOf(without, UK).stability > 1.5);
});

test("a line about a country is counted by its exact words, or says why not", () => {
  const read = (row) => statPushOf({ part: "support", way: "down", size: "small", why: "a strike", ...row }, { places: [UK], home: UK, date: "2016-01-01" });
  assert.deepEqual(read({}).push, { country: UK, stat: "support", way: "down", size: "small", what: "a strike", date: "2016-01-01", kind: "fades" });
  assert.equal(read({ place: "united kingdom" }).push.country, UK);
  for (const [row, why] of [[{ place: "France" }, /France/], [{ part: "mood" }, /mood/], [{ way: "sideways" }, /couldn't be read/], [{ size: "massive" }, /couldn't be read/], [{ size: "constructor" }, /couldn't be read/]]) assert.match(read(row).problem, why);
});

test("going back to earlier the same day puts the numbers and the country's record back", () => {
  const push = [{ country: UK, stat: "support", way: "down", size: "large", what: "a leak", date: "2016-01-05" }];
  const plain = world(), pushed = withStatPushes(plain, push, "2016-01-05");
  assert.equal(pushed.politicalActors.byPolity[UK].government.approval, 36);
  const { countrySums: _gone, ...left } = pushed;
  assert.deepEqual(withSumsWoundBack(left, pushed), plain, "begun since then: as if never");
  const twice = withStatPushes(pushed, [{ ...push[0], what: "another" }], "2016-01-05");
  assert.equal(withSumsWoundBack({ ...twice, countrySums: pushed.countrySums }, twice).politicalActors.byPolity[UK].government.approval, 36);
});

test("a country's numbers go with it to a new name, and end with it", () => {
  assert.equal(polityChanged(begun(), { how: "renamed", from: UK, to: "British Republic" }).countrySums[0].country, "British Republic");
  assert.deepEqual(polityChanged(begun(), { how: "taken", from: UK, to: "France" }).countrySums, []);
  const none = world();
  assert.equal(polityChanged(none, { how: "renamed", from: UK, to: "X" }), none);
});

test("a country with no numbers on record is left alone, and bad saves are dropped", () => {
  const none = { politicalActors: { byPolity: { Narnia: { government: {} } } } };
  assert.equal(withSumsBegun(none, "Narnia", "2016-01-01"), none);
  assert.deepEqual(normalizeSums([null, { country: "X" }, { country: UK, on: "2016-01-01", support: "42", stability: 80 }]), []);
});

test("a save from the piece before opens with its Support and Stability as they were, at home too", () => {
  const old = { ...world(), countrySums: [{ country: UK, on: "2016-05-05", support: 36.5, stability: 77.2, home: { support: 44, stability: 79 }, start: { support: 42, stability: 80 }, log: [{ date: "2016-04-01", stat: "support", by: -6, what: "a leak" }] }] };
  const now = feelingOf(old, UK);
  assert.ok(Math.abs(now.support - 36.5) < 1e-9 && Math.abs(now.stability - 77.2) < 1e-9);
  const kept = sumsOf(old, UK);
  assert.ok(Math.abs(kept.lasting.leader - 2 / 0.7) < 1e-9 && Math.abs(kept.lasting.unity + 1) < 1e-9);
  assert.equal(kept.log[0].what, "a leak");
  assert.deepEqual(normalizeSums(withSumsAt(old, UK, "2016-05-05").countrySums), normalizeSums(old.countrySums).map((entry) => ({ ...entry, healed: true })), "and only once");
});

test("an Action sets a part or a headline to a number, and it stays there; nobody else's line can", () => {
  const row = { part: "jobs", to: "5", why: "I sack everyone" };
  const { push } = statPushOf(row, { places: [UK], home: UK, date: "2016-02-01", his: true });
  assert.deepEqual(push, { country: UK, stat: "jobs", to: 5, what: "I sack everyone", date: "2016-02-01" });
  const set = withSumsAt(begun(), UK, "2016-02-01", [push]);
  assert.equal(sumsOf(set, UK).now.jobs, 5);
  assert.ok(sumsOf(withSumsAt(set, UK, "2018-02-01"), UK).now.jobs < 8);
  assert.match(statPushOf(row, { places: [UK], home: UK }).problem, /couldn't be read/);
  assert.equal(statPushOf({ part: "economy", way: "up", size: "large", lasts: "heals" }, { places: [UK], home: UK, his: true }).push.kind, "heals");
  assert.equal(statPushOf({ part: "economy", way: "up", size: "large" }, { places: [UK], home: UK, his: true }).push.kind, "lasts");
});

test("the people who work for him lift his country's jobs, by how many they are now and not skip by skip", () => {
  const w = { ...world(), person: { home: UK }, ventures: { ventures: [{ name: "Zed", stage: "growing", staff: 100000 }, { name: "Bots", stage: "growing", staff: 900000, aiRun: true }, { name: "Gone", stage: "closed", staff: 500000 }] } };
  const one = withSumsBegun(w, UK, "2016-01-01");
  assert.equal(Math.round(sumsOf(one, UK).yours.jobs), 11);
  const years = (at) => sumsOf(withSumsAt(at, UK, "2019-01-01"), UK).now.jobs, plain = years(begun());
  assert.ok(years(one) - plain > 10 && years(one) - plain < 16);
  assert.equal(withSumsYours(one, UK), one, "the same staff count once");
  assert.deepEqual(sumsOf(withSumsYours({ ...one, ventures: { ventures: [] } }, UK), UK).yours, {});
  assert.deepEqual(sumsOf(withSumsBegun({ ...w, person: { home: "France" } }, UK, "2016-01-01"), UK).yours, {}, "and only where he lives");
});

// BUGS.md B-55 (his own game, 2026-12-23): a Prime Minister shot in the chat left Britain 15 less orderly for good.
test("what he tells his Advisor heals; only a law, a vote or an Action keeps a country down for good", () => {
  const kind = (row, how) => statPushOf({ part: "order", way: "down", size: "large", ...row }, { places: [UK], home: UK, date: "2016-02-01", ...how }).push.kind;
  assert.deepEqual([kind({}, { chat: true }), kind({ lasts: "lasts" }, { chat: true }), kind({ lasts: "fades" }, { chat: true }), kind({ lasts: "lasts" }, { chat: true, law: true })], ["heals", "heals", "fades", "lasts"]);
  assert.equal(kind({ way: "up", lasts: "lasts" }, { chat: true }), "lasts", "what he does for it may stay");
  assert.deepEqual([kind({}, { his: true }), kind({}, {}), kind({ lasts: "lasts" }, {})], ["lasts", "fades", "lasts"], "an Action of his and the news as they were");
  const shot = withStatPushes(begun(), [statPushOf({ part: "order", way: "down", size: "large", why: "he is shot" }, { places: [UK], home: UK, date: "2016-01-01", chat: true }).push], "2016-01-01");
  assert.equal(sumsOf(shot, UK).lasting.order, undefined);
  assert.ok(sumsOf(withSumsAt(shot, UK, "2020-01-01"), UK).now.order > 76, "and years on it is nearly gone");
});

test("a save from before that: what a reply took off with no law in it heals from the day it is opened, once", () => {
  const at = "2016-06-23";
  const first = withSumsAt(begun(), UK, at, [{ stat: "stability", way: "down", size: "large", kind: "lasts", what: LEFT_THE_EU, date: at }]);
  const reply = (w, by, id, more = {}) => {
    const { countrySums } = withSumsAt(w, UK, at, [{ stat: "order", way: "down", size: by, kind: "lasts", what: `told in ${id}`, date: at }]);
    return { ...w, countrySums, recordChanges: [...(w.recordChanges || []), { id, source: "Advisor", date: at, sections: ["countrySums"], snapshot: { countrySums: w.countrySums }, ...more }] };
  };
  const aged = (w) => ({ ...w, countrySums: w.countrySums.map(({ healed: _new, ...entry }) => entry) });
  const old = aged(reply(reply(first, "medium", "shot"), "large", "dead"));
  assert.equal(old.countrySums[0].lasting.order, -21);
  const kept = sumsOf(old, UK);
  assert.deepEqual([kept.lasting.order, kept.scar.order], [-6, -15], "the vote's own six stay");
  assert.equal(kept.now.order, old.countrySums[0].now.order, "nothing jumps");
  const on = withSumsAt(old, UK, "2016-07-23");
  assert.equal(on.countrySums[0].healed, true);
  assert.equal(sumsOf(on, UK).lasting.order, -6, "once");
  assert.ok(sumsOf(withSumsAt(on, UK, "2021-01-01"), UK).now.order > kept.now.order + 8);
  // A law passed in the reply, one taken back, and the history cut short.
  assert.equal(sumsOf(aged(reply(first, "large", "law", { sections: ["laws", "countrySums"] })), UK).lasting.order, -16);
  assert.equal(sumsOf(aged(reply(first, "large", "gone", { undone: true })), UK).lasting.order, -16);
  const cut = aged(reply(first, "large", "cut", { snapshot: undefined }));
  assert.equal(sumsOf(cut, UK).lasting.order, -6);
});

test("of the news a skip tells, the two largest on one part count; what his Actions did always does", () => {
  const push = (stat, size, more = {}) => ({ country: UK, stat, way: "down", size, kind: "fades", what: size, ...more });
  const { stats, dropped } = withNewsCapped([push("safety", "small"), push("safety", "huge"), push("safety", "huge"), push("safety", "huge"), push("order", "small"), push("safety", "huge", { his: true })]);
  assert.deepEqual([stats.length, dropped.length], [4, 2]);
  assert.ok(stats.some((one) => one.his) && stats.some((one) => one.stat === "order"));
  assert.deepEqual(withNewsCapped([push("stability", "huge"), push("order", "huge"), push("order", "large"), push("unity", "small")]).stats.map((one) => [one.stat, one.size]), [["stability", "huge"], ["order", "huge"], ["unity", "small"]], "a headline is each of its parts");
});

test("only identical country figures without pushes can share a day's calculation", () => {
  const cache = new Map(), date = "2016-01-02";
  const first = begun();
  const check = (world, pushes = []) => {
    const result = withSumsAt(world, UK, date, pushes, cache);
    assert.deepEqual(result, withSumsAt(world, UK, date, pushes));
    return result.countrySums[0];
  };
  const original = check(first);
  assert.equal(check({ ...structuredClone(first), other: true }), original);
  const push = { date, country: UK, stat: "support", to: 73 };
  assert.notDeepEqual(check(first, [push]), original);
  const changed = withSumsAt(first, UK, "2016-01-01", [push]);
  assert.notDeepEqual(check(changed), original);
  assert.deepEqual(check(first), original);
});
