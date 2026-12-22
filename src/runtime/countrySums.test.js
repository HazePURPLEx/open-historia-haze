// How a country feels about its government, by the game's own sums (countrySums.js).
// Run with: node --test src/runtime/countrySums.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { feelingOf, normalizeSums, statPushOf, sumsOf, supportMoved, withStatPushes, withSumsAt, withSumsBegun, withSumsOnRecord, withSumsSaid, withSumsWoundBack } from "./countrySums.js";
import { polityChanged } from "../../server/polityChanged.js";

const UK = "United Kingdom";
const world = () => ({ politicalActors: { byPolity: { [UK]: { government: { approval: 42, stability: 80 }, parties: [] } } } });
const begun = () => withSumsBegun(world(), UK, "2016-01-01");

test("left alone, a country stays where the scenario put it", () => {
  const after = withSumsAt(begun(), UK, "2018-01-01");
  assert.deepEqual(feelingOf(after, UK), { support: 42, stability: 80 });
  assert.equal(withSumsOnRecord(after, UK), after, "and its record is not written over");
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

test("news fades back a quarter of the way a month, and Stability follows Support", () => {
  const hit = withSumsAt(begun(), UK, "2016-01-01", [{ stat: "support", way: "down", size: "huge", what: "a scandal", date: "2016-01-01" }]);
  assert.equal(feelingOf(hit, UK).support, 30);
  const month = feelingOf(withSumsAt(hit, UK, "2016-01-31"), UK);
  assert.ok(Math.abs(month.support - 33) < 0.1, `a quarter of the way back: ${month.support}`);
  assert.ok(month.stability < 80 && month.stability > 77);
  const years = feelingOf(withSumsAt(hit, UK, "2019-01-01"), UK);
  assert.ok(Math.abs(years.support - 42) < 0.1 && Math.abs(years.stability - 80) < 0.1, "and in time it is forgotten");
});

test("what lasts moves where a number rests, and an Action that sets one sets it", () => {
  const voted = withSumsAt(begun(), UK, "2017-06-01", [{ stat: "stability", way: "down", size: "large", what: "the vote", date: "2016-06-23", lasts: true }]);
  assert.equal(Math.round(feelingOf(voted, UK).stability), 74);
  const said = withSumsSaid(begun(), UK, { support: 90 }, "2016-01-01");
  assert.equal(Math.round(feelingOf(withSumsAt(said, UK, "2018-01-01"), UK).support), 90);
  assert.equal(supportMoved(said, UK), 48);
  assert.equal(withSumsOnRecord(said, UK).politicalActors.byPolity[UK].government.approval, 90);
  // What lasts in one reaches the other: a law that lifts Support for good leaves the country steadier (counted from its home,
  // it left Stability at 79.7; Claude A, 2026-12-22 21:04).
  const law = withSumsAt(begun(), UK, "2019-01-01", [{ stat: "support", way: "up", size: "large", what: "a law", date: "2016-02-01", lasts: true }]);
  assert.equal(Math.round(feelingOf(law, UK).support), 48);
  assert.equal(Math.round(feelingOf(law, UK).stability), 84);
});

test("a line about a country is counted by its exact words, or says why not", () => {
  const read = (row) => statPushOf({ part: "support", way: "down", size: "small", why: "a strike", ...row }, { places: [UK], home: UK, date: "2016-01-01" });
  assert.deepEqual(read({}).push, { country: UK, stat: "support", way: "down", size: "small", what: "a strike", date: "2016-01-01", lasts: false });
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
