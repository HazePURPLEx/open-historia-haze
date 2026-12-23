import test from "node:test";
import assert from "node:assert/strict";
import { fileReply } from "../../household.js";
import { faithDay, faithWord, followersBy, followersOf, followingsOf } from "./faith.js";
import { advisorHistoryBlock, historyLine, historyOfCountry, historyOfProvince, historyWord, leaderInHistory } from "./historyChanged.js";
import { hisPlaces, holdOf } from "./hisPlaces.js";
import { hisSide } from "./layers.js";

const UK = "United Kingdom", Y = `${UK}|Yorkshire`, N = `${UK}|North East`, L = `${UK}|London`;
const places = new Map([[Y, { people: 5.39e6, lean: 7.7, near: [N] }], [N, { people: 2.62e6, lean: 8, near: [Y] }], [L, { people: 8.67e6, lean: 0, near: [] }]]);
const months = (from, n) => Array.from({ length: n }, (_, i) => { const at = from + i; return `${2016 + Math.floor(at / 12)}-${String((at % 12) + 1).padStart(2, "0")}-01`; });

const map = { provinces: places, find: (name) => ({ Leeds: Y, London: L })[name] || "" };
const told = (world, line, date) => ({ ...world, household: fileReply(world.household, line, { date }).household });

test("a cult spreads only from a place he names", () => {
  const plain = told({}, "[HOUSEHOLD] cult add | name: The Dawn | head: him | secret: yes", "2016-07-20");
  assert.equal(followingsOf(plain).length, 0);
  assert.equal(faithDay(plain, "2016-08-01", map), plain);
  let world = told(plain, "[HOUSEHOLD] cult update | name: The Dawn | place: Leeds", "2016-07-21");
  assert.deepEqual(followingsOf(world), [{ cult: "The Dawn", secret: true, followers: { began: "2016-07-21", starts: [{ place: "Leeds", date: "2016-07-21" }], by: {} } }]);
  world = faithDay(world, "2016-07-21", map);
  assert.deepEqual(followersBy(world), { [Y]: 500 });
  // In a second place, the first keeps what it had; one the map can't find waits; ended, it is gone.
  world = faithDay(told(world, "[HOUSEHOLD] cult update | name: The Dawn | place: London", "2016-07-25"), "2016-07-25", map);
  assert.deepEqual(followersBy(world), { [Y]: 500, [L]: 500 });
  world = faithDay(told(world, "[HOUSEHOLD] cult update | name: The Dawn | place: Nowhere", "2016-07-26"), "2016-07-26", map);
  assert.deepEqual([followersBy(world), followingsOf(world)[0].followers.starts.length], [{ [Y]: 500, [L]: 500 }, 1]);
  assert.equal(followingsOf(told(world, "[HOUSEHOLD] cult remove | name: The Dawn", "2016-07-27")).length, 0);
});

test("it grows by the month, spreads next door once it is big, and never past a quarter of a place", () => {
  let world = faithDay({ household: { cults: [{ name: "The Dawn", members: [], followers: { began: "2016-07-21", by: { [Y]: 500 } } }] } }, "2016-07-31", map);
  assert.deepEqual(followersBy(world), { [Y]: 500 }, "nothing on any day but the 1st");
  for (const date of months(7, 12)) world = faithDay(world, date, map);
  const year = followersBy(world);
  assert.ok(year[Y] > 5000 && year[Y] < 100000, `a year: ${year[Y]}`);
  assert.ok(year[N] > 0 && !year[L], "next door only");
  for (const date of months(19, 240)) world = faithDay(world, date, map);
  const late = followersBy(world);
  assert.ok(late[Y] <= 5.39e6 * 0.25 && late[N] <= 2.62e6 * 0.25);
  assert.equal(followersOf(followingsOf(world)[0].followers), late[Y] + late[N]);
  assert.equal(faithWord(500, 5.39e6), "A few front rooms");
  assert.equal(faithWord(3e5, 5.39e6), "They swing a vote");
});

const led = (name) => ({ politicalActors: { byPolity: { [UK]: { government: { headOfGovernment: name } } } } });
test("what has gone another way is read off the records", () => {
  assert.equal(leaderInHistory(UK, "2016-07-01"), "David Cameron");
  assert.equal(leaderInHistory(UK, "2016-07-13"), "Theresa May");
  assert.equal(leaderInHistory("Spain", "2016-07-13"), "", "the calendar says nothing of Spain");
  // The big votes after 2016 say who led where they are held.
  assert.deepEqual(["2016-07-13", "2017-05-13", "2017-05-14", "2024-01-01"].map((day) => leaderInHistory("France", day)), ["François Hollande", "François Hollande", "Emmanuel Macron", "Emmanuel Macron"]);
  assert.deepEqual(["2016-07-13", "2017-02-01", "2022-01-01", "2025-02-01"].map((day) => leaderInHistory("United States", day)), ["Barack Obama", "Donald Trump", "Joe Biden", "Donald Trump"]);
  assert.deepEqual(["2016-07-13", "2021-12-08", "2025-05-06"].map((day) => leaderInHistory("Germany", day)), ["Angela Merkel", "Olaf Scholz", "Friedrich Merz"]);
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
  const world = { ...led("David Cameron"), votes: [{ id: "eu-referendum-2016", result: { side: "Remain" } }] };
  assert.equal(advisorHistoryBlock(world, { date: "2016-06-24", home: UK }), "");
  assert.equal(advisorHistoryBlock({ ...world, votes: [] }, { date: "2016-06-24", home: UK, remembers: true }), "");
  assert.match(advisorHistoryBlock(world, { date: "2016-06-24", home: UK, remembers: true }), /^\[History Changed\] United Kingdom: EU referendum: Remain won\..*give odds now, not a promise\.$/);
  assert.equal(historyLine([{ name: "London", why: [] }], { remembers: true }), "");
});

test("everything of his stands in its province, once", () => {
  const at = { London: { lng: -0.1, lat: 51.5, name: "London", spot: false }, Leeds: { lng: -1.5, lat: 53.8, name: "Leeds", spot: false } };
  const world = { household: { cults: [{ name: "The Dawn", members: [], followers: { began: "2016-07-21", by: { [Y]: 500 } } }] }, schedule: { settings: { home: "London" } },
    character: { businesses: [{ id: "b1", name: "Forge Works", location: "Leeds", kind: "Factory", status: "open" }],
      builds: [{ id: "r1", name: "Atlas", does: "Lifts", size: "human", status: "ready", worker: true, count: 12, job: { what: "guards the works", place: "Leeds" } }, { id: "r2", name: "Bit", does: "Beeps", size: "gadget", status: "ready", worker: true }] } };
  const { by } = hisPlaces(world, { date: "2016-07-21", find: (name) => at[name] || null, provinceAt: (lng) => (lng < -1 ? Y : L) });
  assert.deepEqual(by.get(Y).map((row) => [row.kind, row.name, row.count]), [["business", "Forge Works", 1], ["robot", "Atlas", 12], ["faith", "The Dawn", 500]]);
  assert.ok(by.get(L).some((row) => row.name === "Bit"), "one with no place of its own is with him");
  assert.ok(holdOf(by.get(Y)) > holdOf(by.get(L)) && holdOf([]) === 0 && holdOf(by.get(Y)) <= 100);
  assert.deepEqual([...hisPlaces({}, {}).by], []);
});

test("the three buttons of his own: each there only when it has something behind it", () => {
  const map = { provinces: [{ id: Y, country: UK, people: 5.39e6 }, { id: L, country: UK, people: 8.67e6 }], find: (name) => (name === "London" ? { lng: -0.1, lat: 51.5, name, spot: false } : null), provinceAt: () => L };
  const plain = hisSide({ schedule: { settings: { home: "London" } } }, map, { date: "2016-07-21" });
  assert.deepEqual(plain.layers.map((one) => one.key), ["yours"]);
  assert.equal(plain.home, L);
  assert.equal(plain.layers[0].value(Y), null, "nothing of his is nothing, never a nought");
  assert.deepEqual(plain.view(Y), { his: [] });
  const side = hisSide({ ...led("George Osborne"), votes: [{ id: "eu-referendum-2016", result: { side: "Remain" } }], schedule: { settings: { home: "London" } }, simulationRules: "His mind comes back from 2115.",
    household: { cults: [{ name: "The Dawn", members: [], followers: { began: "2016-07-21", by: { [Y]: 20000 } } }] } }, map, { date: "2016-07-21" });
  assert.deepEqual(side.layers.map((one) => [one.key, one.only]), [["yours", "him"], ["faith", "him"], ["history", "him"]]);
  assert.equal(side.layers[1].say(side.layers[1].value(Y)), "20,000");
  assert.deepEqual([side.view(Y).faith, side.view(Y).history.value], [{ n: 20000, word: "A hall in every town" }, 26]);
  assert.equal(side.layers[2].say(20), "Changing, 20%");
});

test("nobody of his story is his before he has met them", () => {
  const at = { find: () => ({ lng: -0.1, lat: 51.5, name: "London", spot: false }), provinceAt: () => L };
  const world = (met) => ({ person: { home: UK }, character: {}, circle: { people: [{ id: "p1", name: "Clemency Ashworth", role: "Junior writer in London", status: "active", where: "London", group: "people", ...met }] } });
  const names = (value) => (hisPlaces(value, at).by.get(L) || []).map((row) => row.name);
  assert.deepEqual(names(world({})), []);
  assert.deepEqual(names(world({ met: "at a reading in Dalston", stage: "met" })), ["Clemency Ashworth"]);
});
