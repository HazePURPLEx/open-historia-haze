import test from "node:test";
import assert from "node:assert/strict";
import { faithWord, followersOf, followingDay, followingOf, withFollowingBegun } from "./faith.js";
import { historyLine, historyOfCountry, historyOfProvince, historyWord, leaderInHistory } from "./historyChanged.js";
import { hisPlaces, holdOf } from "./hisPlaces.js";

const UK = "United Kingdom", Y = `${UK}|Yorkshire`, N = `${UK}|North East`, L = `${UK}|London`;
const cult = { household: { cults: [{ id: "cult-1", name: "The Dawn", members: [] }] } };
const places = new Map([[Y, { people: 5.39e6, lean: 7.7, near: [N] }], [N, { people: 2.62e6, lean: 8, near: [Y] }], [L, { people: 8.67e6, lean: 0, near: [] }]]);
const months = (from, n) => Array.from({ length: n }, (_, i) => { const at = from + i; return `${2016 + Math.floor(at / 12)}-${String((at % 12) + 1).padStart(2, "0")}-01`; });

test("a following only ever grows from a cult that is his", () => {
  assert.equal(followingOf(withFollowingBegun({}, { cult: "The Dawn", place: Y, date: "2016-07-21" })), null);
  const world = withFollowingBegun(cult, { cult: "the dawn", place: Y, date: "2016-07-21" });
  assert.deepEqual(followingOf(world), { cult: "The Dawn", began: "2016-07-21", secret: true, by: { [Y]: 500 } });
  // Begun in a second place, the first keeps what it had. Gone with its cult.
  assert.deepEqual(followingOf(withFollowingBegun(world, { cult: "The Dawn", place: L, date: "2016-08-01" })).by, { [Y]: 500, [L]: 500 });
  assert.equal(followingOf({ ...world, household: { cults: [] } }), null);
});

test("it grows by the month, spreads next door once it is big, and never past a quarter of a place", () => {
  let now = followingOf(withFollowingBegun(cult, { cult: "The Dawn", place: Y, date: "2016-07-21" }));
  assert.equal(followingDay(now, "2016-07-31", places), now, "nothing on any day but the 1st");
  for (const date of months(7, 12)) now = followingDay(now, date, places);
  assert.ok(now.by[Y] > 5000 && now.by[Y] < 100000, `a year: ${now.by[Y]}`);
  assert.ok(now.by[N] > 0 && !now.by[L], "next door only");
  for (const date of months(19, 240)) now = followingDay(now, date, places);
  assert.ok(now.by[Y] <= 5.39e6 * 0.25 && now.by[N] <= 2.62e6 * 0.25);
  assert.equal(followersOf(now), now.by[Y] + now.by[N]);
  assert.equal(faithWord(500, 5.39e6), "A few front rooms");
  assert.equal(faithWord(3e5, 5.39e6), "They swing a vote");
});

const led = (name) => ({ politicalActors: { byPolity: { [UK]: { government: { headOfGovernment: name } } } } });
test("what has gone another way is read off the records", () => {
  assert.equal(leaderInHistory(UK, "2016-07-01"), "David Cameron");
  assert.equal(leaderInHistory(UK, "2016-07-13"), "Theresa May");
  assert.equal(leaderInHistory("France", "2016-07-13"), "", "the calendar says nothing of France");
  assert.deepEqual(historyOfCountry({ ...led("David Cameron"), votes: [] }, UK, "2016-07-01"), []);
  // His own game on 21 July: Remain won and George Osborne leads.
  const world = { ...led("George Osborne"), votes: [{ id: "eu-referendum-2016", result: { side: "Remain" } }, { id: "london-mayor-2016", result: { side: "Sadiq Khan" } }], character: { identities: [{ name: "The Emperor", fame: 90, status: "active" }] } };
  assert.deepEqual(historyOfCountry(world, UK, "2016-07-21").map((one) => one.what), ["EU referendum: Remain won", "George Osborne leads, not Theresa May"]);
  assert.equal(historyOfProvince(world, { country: UK }, "2016-07-21").value, 20);
  assert.equal(historyOfProvince(world, { country: UK, lives: true }, "2016-07-21").value, 30);
  assert.equal(historyOfProvince(world, { country: UK, lives: true, robots: 1000, followers: 3e6, people: 8.67e6 }, "2016-07-21").value, 90);
  assert.equal(historyOfProvince(world, { country: "France" }, "2016-07-21").value, 0);
  assert.equal(historyWord(20), "Changing");
});

test("his Advisor gives odds only where it has changed, and only to someone who remembers", () => {
  const changed = { name: "London", value: 30, why: [{ what: "EU referendum: Remain won", by: 10 }] };
  assert.equal(historyLine([changed]), "");
  assert.equal(historyLine([{ ...changed, value: 10 }], { remembers: true }), "");
  assert.match(historyLine([changed], { remembers: true }), /London, changing \(EU referendum: Remain won\).*give odds, not a promise/);
});

test("everything of his stands in its province, once", () => {
  const at = { London: { lng: -0.1, lat: 51.5, name: "London", spot: false }, Leeds: { lng: -1.5, lat: 53.8, name: "Leeds", spot: false } };
  const world = { ...withFollowingBegun(cult, { cult: "The Dawn", place: Y, date: "2016-07-21" }), schedule: { settings: { home: "London" } },
    character: { businesses: [{ id: "b1", name: "Forge Works", location: "Leeds", kind: "Factory", status: "open" }],
      builds: [{ id: "r1", name: "Atlas", does: "Lifts", size: "human", status: "ready", worker: true, count: 12, job: { what: "guards the works", place: "Leeds" } }, { id: "r2", name: "Bit", does: "Beeps", size: "gadget", status: "ready", worker: true }] } };
  const { by } = hisPlaces(world, { date: "2016-07-21", find: (name) => at[name] || null, provinceAt: (lng) => (lng < -1 ? Y : L) });
  assert.deepEqual(by.get(Y).map((row) => [row.kind, row.name, row.count]), [["business", "Forge Works", 1], ["robot", "Atlas", 12], ["faith", "The Dawn", 500]]);
  assert.ok(by.get(L).some((row) => row.name === "Bit"), "one with no place of its own is with him");
  assert.ok(holdOf(by.get(Y)) > holdOf(by.get(L)) && holdOf([]) === 0 && holdOf(by.get(Y)) <= 100);
  assert.deepEqual([...hisPlaces({}, {}).by], []);
});
