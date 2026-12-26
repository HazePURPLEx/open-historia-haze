import test from "node:test";
import assert from "node:assert/strict";
import { fileReply } from "../../household.js";
import { faithDay, faithWord, followersBy, followersOf, followingsOf } from "./faith.js";
import { advisorHistoryBlock, historyLine, historyOfCountry, historyOfProvince, historyWord, leaderInHistory } from "./historyChanged.js";
import { provinceTable } from "../provinces.js";
import { hisPlaces, holdOf } from "./hisPlaces.js";
import { canSend, placeOfProvince, robotsLost, robotsWhere, withRobotsSent } from "./robots.js";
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

// --- His robots on the map (robots.js) ---------------------------------------------------------------------------------------
const robot = (name, more = {}) => ({ id: name.toLowerCase(), name, does: "Works", size: "robot", mark: 1, status: "ready", worker: true, ...more });
const spots = { London: { lng: -0.1, lat: 51.5, spot: false }, Leeds: { lng: -1.5, lat: 53.8, spot: false } };
const ground = { find: (name) => (spots[name] ? { ...spots[name], name } : null), provinceAt: (lng) => (lng < -1 ? Y : L) };
const life = { him: { lng: -0.1, lat: 51.5 }, things: [{ kind: "home", name: "Warehouse in Leeds, by the canal", lng: -1.5, lat: 53.8 }, { kind: "circle", name: "Imogen Thursfield", lng: -0.1, lat: 51.5 }], towns: [{ name: "The old mill", lng: -1.5, lat: 53.8 }] };
const where = (job, more) => robotsWhere({ character: { builds: [robot("Atlas", { ...(job ? { job } : {}), ...more })] } }, { ...ground, life })[0];

test("a robot is where its job is: by a thing of his, a town, a province, a country, or whoever it is with", () => {
  assert.equal(where({ what: "guards", place: "Leeds" }).id, Y);
  assert.equal(where({ what: "guards", place: "the warehouse" }).id, Y, "the one of his whose name has it");
  assert.equal(where({ what: "guards", place: "The Old Mill" }).id, Y, "a place of his he hasn't put on the map yet, by its town");
  assert.equal(where({ what: "cleans", place: "Normandy" }).id, "France|Normandy");
  assert.match(where({ what: "digs", place: "Libya" }).id, /^Libya\|/);
  assert.equal(where({ what: "drives her", with: "Imogen Thursfield" }).id, L);
  const docks = (home) => robotsWhere({ person: { home }, character: { builds: [robot("Atlas", { job: { what: "unloads", place: "the Leeds canal docks" } })] } }, { ...ground, life })[0].id;
  assert.deepEqual([docks(UK), docks("France")], [Y, Y], "a town named in it");
  assert.equal(where({ what: "drives them", with: "Georgia" }).id, where({ what: "drives them", with: "him" }).id, "with somebody the map hasn't got: beside him, and in no country of her name");
  assert.equal(where(null).id, L, "one with no job is with him");
  assert.deepEqual([where({ what: "digs", place: "the old Blackmoor pit" }).id, where({ what: "digs", place: "the old Blackmoor pit" }).lost], ["", "the old Blackmoor pit"]);
  assert.equal(where(null, { status: "broken" }), undefined);
  assert.equal(where({ what: "guards", place: "Leeds" }, { status: "building" }), undefined, "one still on the bench is nowhere yet");
});

test("those at a war are the war's, and the rest of the squad is where it was", () => {
  const world = { character: { builds: [robot("Atlas", { count: 40, job: { what: "guards", place: "Leeds" } })] }, wars: [] };
  assert.equal(robotsWhere(world, { ...ground, life })[0].count, 40);
  assert.deepEqual(robotsLost({ character: { builds: [robot("Atlas", { job: { what: "digs", place: "Nowhere at all" } })] } }, { find: ground.find }), ["Atlas"]);
  assert.deepEqual(robotsLost({ character: { builds: [robot("Atlas", { job: { what: "digs", place: "Nowhere at all" } })] } }, {}), [], "with no map to ask, nothing is said");
});

test("sent where he clicks, its job goes with it, and there is where it is found", () => {
  const world = { person: { home: UK }, character: { possessions: [], builds: [robot("Atlas", { count: 40, job: { what: "guards the works", place: "Leeds" } }), robot("Bit"), robot("Bench", { status: "building", ready: "2016-09-01" })] } };
  assert.deepEqual(canSend(world).map((one) => one.name), ["Atlas", "Bit"]);
  for (const { id } of provinceTable()) {
    const sent = withRobotsSent(world, { id, name: "Atlas" }, { date: "2016-07-21" }).world, [job] = sent.character.builds.map((one) => one.job);
    assert.equal(job.what, "guards the works");
    assert.equal(robotsWhere(sent, { find: () => null, provinceAt: ground.provinceAt, life: { ...life, things: [], towns: [] } })[0].id, id, placeOfProvince(id, UK));
  }
  assert.deepEqual([placeOfProvince(Y, UK), placeOfProvince("France|Normandy", UK), placeOfProvince("United States|Georgia", "United States")], ["Yorkshire", "Normandy, France", "Georgia, United States"]);
  const waits = withRobotsSent(world, { id: Y, name: "Bit" }, { date: "2016-07-21" }).world.character.builds[1].job;
  assert.deepEqual([waits.what, waits.place], ["Waiting there", "Yorkshire"]);
  assert.ok(withRobotsSent(world, { id: Y, name: "Bench" }).problem);
  assert.ok(withRobotsSent(world, { id: Y, name: "Nobody" }).problem);
});

test("a place is read as somebody who lives there means it, and left off where it could be somewhere else", () => {
  const read = (place, more = {}) => robotsWhere({ person: { home: UK }, character: { builds: [robot("Atlas", { job: { what: "works", place } })] } }, { find: () => null, provinceAt: ground.provinceAt, life: { ...life, things: [], towns: [], ...more } })[0].id.replace(`${UK}|`, "");
  const right = { Newcastle: "North East", "St James's Park, Newcastle": "North East", "the turkey farm, Norfolk": "East of England", Kent: "South East", Richmond: "London", Birmingham: "West Midlands", Washington: "United States|Washington DC", Boston: "United States|Massachusetts", "the port of Rotterdam": "Netherlands|South Holland", "São Paulo": "Brazil|Sao Paulo", Mexico: "Mexico|Mexico City", "Liverpool docks": "North West", "the docks at Hull": "Yorkshire", home: "London", "Normandy, France": "France|Normandy",
    "Paris, Texas": "United States|Texas", "Birmingham, Alabama": "United States|Alabama", "Naples, Florida": "United States|Florida", "Portland, Maine": "United States|Maine", "Chelsea, New York": "United States|New York", "Victoria, London": "London", "Stratford, London": "London", "Boston, Lincolnshire": "East Midlands", "Perth, Scotland": "Scotland", "Sale, Manchester": "North West", "Washington, Tyne and Wear": "North East", "Leeds, by the river": "Yorkshire", "Washington, DC": "United States|Washington DC" };
  for (const [place, id] of Object.entries(right)) assert.equal(read(place), id, place);
  for (const place of ["Oxford Street", "the shop on Oxford Street", "Liverpool Street station", "Manchester Square", "outside Parliament", "the garage", "everywhere", "Hull University", "Statue of Liberty", "Marks and Spencer", "Lake Victoria", "Hotel Florence", "Project Phoenix", "The Duke of Wellington", "Prince of Wales pub", "Bradford on Avon", "Stratford", "Windsor", "Lancaster", "Rochester", "Scarborough", "Sale", "Victoria", "Temple", "Alexandria", "Lancaster, England", "Windsor, England"]) assert.equal(read(place), "", place);
  const friend = { things: [{ kind: "circle", name: "Georgia", lng: -0.1, lat: 51.5 }, { kind: "business", name: "Normandy Robotics", lng: -0.1, lat: 51.5 }, { kind: "home", name: "Mayfair penthouse", lng: -0.1, lat: 51.5 }] };
  assert.deepEqual([read("Georgia", friend), read("Normandy", friend), read("his penthouse in Mayfair", friend)], ["Georgia|Tbilisi", "France|Normandy", "London"]);
});

test("away is away by whatever name, and one ordered off can't be sent somewhere else", () => {
  const war = { id: "w", title: "The War", status: "active", sideA: ["Russia"], sideB: ["Ukraine"], startedDate: "2016-07-01", fight: { on: "2016-07-10", help: [{ side: 1, by: "Zed", what: "15 Atlas", thousands: 1, from: "2016-07-01", his: true, condition: 100, force: { kind: "robots", id: "atlas", name: "Atlas", count: 15, each: 10 } }] } };
  const world = (name) => ({ character: { builds: [robot(name, { id: "atlas", count: 40, job: { what: "guards", place: "Leeds" } })] }, wars: [war] });
  for (const name of ["Atlas", "Longshoremen"]) assert.equal(robotsWhere(world(name), { ...ground, life })[0].count, 25, name);
  const going = { ...world("Atlas"), wars: [{ ...war, fight: { ...war.fight, help: [] } }], warOrders: [{ id: "o", war: "w", do: "send", date: "2016-07-20", country: "Ukraine", side: 1, count: 40, thousands: 4, force: { kind: "robots", id: "atlas", name: "Atlas", count: 40, each: 10 } }] };
  assert.equal(robotsWhere(going, { ...ground, life })[0].count, 40, "still at home until they go");
  assert.deepEqual(canSend(going), []);
  const some = { ...going, warOrders: [{ ...going.warOrders[0], count: 15, force: { ...going.warOrders[0].force, count: 15 } }] };
  assert.deepEqual(canSend(some).map((one) => one.count), [25], "only those who are free");
});
