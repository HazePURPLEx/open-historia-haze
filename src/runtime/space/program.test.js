/*! Open Historia — sending things and people into space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { fortuneOf } from "../character.js";
import { addGameDays, diffGameDays } from "../gameDates.js";
import { personStatValue } from "../person.js";
import { applyScienceOps } from "../science.js";
import { techAtWork } from "../techAtWork.js";
import { baseOn, normalizeSpace, satellitesOn } from "./atWork.js";
import { craftOn, enginesOf, happened, lift, makes, monthOn, needsFor, priceOf, settleSpace, sitesFor, spaceAYear, spaceMarkers, supplyOf, two, waysTo, wayOf, withAdded, withBase, withCraft, withHomeward, withSatellites, withSite, withSpaceBusiness, withStoryBase, withStoryJob } from "./program.js";
import { launchSaves } from "./launchSite.js";
import { spaceChanged } from "./age/whatHappened.js";
import { PLACE_KEYS, SPACE_TECHS } from "./places.js";

const HIM = "Zed Smith", DAY = "2017-07-15", when = { date: DAY, round: 19 };
const stat = (key, value, more = {}) => ({ key, label: key, kind: "index", minimum: 0, maximum: 100, ...more, value });
const world = ({ money = 4e9, found = [], markers = [], hisSpace } = {}) => ({
  person: { home: "United Kingdom", stats: [stat("fortune", money, { kind: "currency", decimals: 2, maximum: undefined }), stat("publicProfile", 5), stat("scientificReputation", 15)].map(({ value: _value, ...row }) => row), values: { fortune: money, publicProfile: 5, scientificReputation: 15 } },
  character: { settings: { fortuneStat: "fortune" } }, markers,
  science: { settings: { fields: [{ name: "Craft", stat: "" }], moneyStat: "fortune", grantedFrom: 6 }, tree: [{ name: "Engineering", field: "Craft", tier: 2 }, { name: "Computing", field: "Craft", tier: 1 }], discoveries: ["Engineering", "Computing", ...found].map((name) => ({ name, field: "Craft", tier: 1, date: "2016-01-01" })) },
  ...(hisSpace ? { hisSpace } : {}),
});
const ALL = SPACE_TECHS.map(({ name }) => name);
const ok = (done) => { assert.equal(done.problem, undefined, done.problem); return done.world; };
const run = (from, start, end, step) => { let at = start, next = from; while (at < end) { const to = addGameDays(at, Math.min(step, diffGameDays(at, end))); next = settleSpace(next, HIM, at, to).world; at = to; } return next; };

test("anybody with the money can put a satellite up today, and it is on the map once, from where rockets are hired", () => {
  const before = world({ money: 3e6 }), done = withSatellites(before, HIM, { job: "internet", many: 1, name: "Red Kite" }, when);
  const after = ok(done);
  assert.ok(done.cost > 1.05e6 && done.cost < 1.15e6, `two fifths off the ride, from Florida: ${done.cost}`); assert.equal(fortuneOf(after, HIM), 3e6 - done.cost);
  assert.deepEqual(after.strikes.map(({ id, weapon, from, eventId, date }) => [id, weapon, from.name, eventId, date]), [["his-launch:red-kite", "rocket launch", "Cape Canaveral", "", DAY]]);
  assert.deepEqual(satellitesOn(after, DAY), { internet: 1, watch: 0, phones: 0, weather: 0 });
  assert.ok(personStatValue(after, "publicProfile") > 5, "his first is news"); assert.deepEqual([before.strikes, before.hisSpace], [undefined, undefined]);
  const twice = ok(withSatellites(after, HIM, { job: "watch", name: "Red Kite" }, when));
  assert.equal(normalizeSpace(twice.hisSpace).craft[1].name, "Red Kite 2"); assert.equal(personStatValue(twice, "publicProfile"), personStatValue(after, "publicProfile"));
  assert.match(withSatellites(twice, HIM, {}, when).problem, /costs £[\d,]+, and you have £[\d,]+/);
});

test("what each kind of satellite does is in the sums the game already had", () => {
  const plain = techAtWork(world()), with20 = (job) => techAtWork(world({ hisSpace: { on: DAY, craft: [{ id: "a", name: "A", kind: "satellites", job, count: 20, to: "orbit", left: DAY, due: DAY }] } }));
  assert.ok(with20("phones").companies.growth > plain.companies.growth + 0.1); assert.ok(with20("weather").companies.costs < plain.companies.costs);
  assert.ok(with20("watch").soldiers > plain.soldiers + 0.1); assert.ok(with20("watch").holding > plain.holding + 0.1);
  const month = (job) => monthOn(world({ hisSpace: { on: DAY, craft: [{ id: "a", name: "A", kind: "satellites", job, count: 20, to: "orbit", left: DAY, due: DAY }] } }), DAY).reduce((sum, row) => sum + row.amount, 0);
  assert.ok(month("internet") > 1e6); assert.ok(month("weather") > 0); assert.equal(month("watch"), 0);
});

test("an old save, and one with only the story's own satellites, are as they were", () => {
  const old = world({ markers: [{ id: "m1", name: "Ion Beam", kind: "satellite", family: "space", ownerCode: HIM, status: "active", lng: 0, lat: 51 }] });
  assert.equal(settleSpace(old, HIM, DAY, "2018-07-15").world, old); assert.deepEqual(techAtWork(old), techAtWork(world())); assert.deepEqual(spaceAYear(old, DAY), { in: 0, out: 0 });
  // Given a job by him, it works like any other; and its going takes the work with it.
  const works = ok(withStoryJob(old, HIM, "m1", "internet", when));
  assert.equal(satellitesOn(works, DAY).internet, 1); assert.equal(satellitesOn({ ...works, markers: [] }, DAY).internet, 0);
  assert.ok(withStoryJob(old, "Somebody Else", "m1", "internet", when).problem);
});

test("his rockets leave from his own site, and a site of his own costs nothing more", () => {
  const his = world({ found: ["Rocketry"], markers: [{ id: "s", name: "Hackney Pad", kind: "launch site", ownerCode: HIM, lng: -0.05, lat: 51.55 }] });
  assert.equal(wayOf(his), "own"); assert.match(withBase(world({ found: ["Rocketry", "Life Support"] }), HIM, { place: "moon" }, when).problem, /Choose where/);
  // (A few satellites go up on somebody else's all the same, for what they did before he found it: and one alone goes on that even from a site of his own.)
  const plain = priceOf.satellites(world(), 1, DAY); assert.equal(priceOf.satellites(his, 1, DAY), plain); assert.equal(fortuneOf(ok(withSatellites(his, HIM, {}, when)), HIM), 4e9 - plain);
  const [own, home] = sitesFor(his, HIM, "United Kingdom");
  assert.deepEqual([own.name, own.price, home.country], ["Hackney Pad", 0, "United Kingdom"]);
  const placed = ok(withSite(his, HIM, own, when)), up = ok(withSatellites(placed, HIM, { many: 10 }, when)); assert.equal(priceOf.satellites(placed, 1, DAY), plain); assert.ok(priceOf.satellites(placed, 10, DAY) < plain * 10);
  assert.equal(fortuneOf(placed, HIM), fortuneOf(his, HIM)); assert.deepEqual([up.strikes[0].from.lng, up.strikes[0].from.lat], [-0.05, 51.55]);
  assert.equal(fortuneOf(ok(withSite(his, HIM, home, when)), HIM), 4e9 - 3e6);
});

test("a craft to Mars waits for its window, leaves on its day, finds something, and comes home, all on days worked out at the press", () => {
  const start = ok(withCraft(world(), HIM, { kind: "probe", to: "mars", home: true, name: "Skylark" }, when)), [one] = normalizeSpace(start.hisSpace).craft;
  assert.equal(start.strikes, undefined, "nothing goes up today"); assert.equal(craftOn(one, DAY).state, "waiting");
  assert.ok(one.left > "2018-04-01" && one.left < "2018-05-15"); assert.ok(diffGameDays(one.left, one.due) > 200);
  assert.deepEqual(["going", "there", "coming", "home"], [one.left, one.due, one.back.left, one.back.due].map((date) => craftOn(one, date).state));
  const end = addGameDays(one.back.due, 5), rows = happened(start, DAY, end);
  assert.deepEqual(rows.map(({ what }) => what), ["launched", "arrived", "back", "home"]); assert.match(rows[1].find, /river/);
  // The launch of a skip is there for the map to show when that skip ends, once.
  const flown = settleSpace(start, HIM, DAY, addGameDays(one.left, 2), { round: 20 }).world;
  assert.deepEqual(flown.strikes.map(({ id, date }) => [id, date]), [["his-launch:skylark", one.left]]);
  assert.match(spaceChanged(start, flown, { from: DAY, to: addGameDays(one.left, 2) })[0], /^Skylark left for Mars\.$/);
});

test("one long skip and many short ones come to the same, to the penny", () => {
  let start = world({ found: ALL }); start = ok(withSite(start, HIM, sitesFor(start, HIM)[0], when));
  start = ok(withSatellites(start, HIM, { job: "internet", many: 40 }, when)); start = ok(withSpaceBusiness(start, HIM, true, when)); start = ok(withBase(start, HIM, { place: "moon" }, when)); start = ok(withBase(start, HIM, { place: "mars" }, when));
  const [moon, mars] = normalizeSpace(start.hisSpace).bases; start = ok(withAdded(start, HIM, { base: moon.id, what: "works" }, when)); start = ok(withAdded(start, HIM, { base: mars.id, what: "lab" }, when)); start = ok(withCraft(start, HIM, { kind: "crew", to: "saturn", people: 5 }, when));
  const end = "2019-07-15", [whole, weeks, odd] = [730, 7, 17].map((step) => run(start, DAY, end, step));
  for (const other of [weeks, odd]) { assert.equal(fortuneOf(other, HIM), fortuneOf(whole, HIM)); assert.deepEqual(other.hisSpace, whole.hisSpace); assert.deepEqual(happened(other, DAY, end), happened(whole, DAY, end)); for (const key of ["publicProfile", "scientificReputation"]) assert.equal(personStatValue(other, key), personStatValue(whole, key)); }
  assert.ok(fortuneOf(whole, HIM) > fortuneOf(start, HIM)); assert.ok(techAtWork(whole).learning > techAtWork(start).learning, "the laboratory on Mars");
});

test("a base has people, room, what it makes and costs, and its next ship", () => {
  let now = world({ found: ALL }); now = ok(withSite(now, HIM, sitesFor(now, HIM)[0], when)); now = ok(withBase(now, HIM, { place: "moon", site: "Tranquility Base" }, when));
  const id = normalizeSpace(now.hisSpace).bases[0].id, base = () => normalizeSpace(now.hisSpace).bases[0], later = addGameDays(DAY, 40), then = { date: later, round: 20 };
  assert.deepEqual([base().site, base().people, base().since], ["Tranquility Base", 6, addGameDays(DAY, 1)]); assert.equal(baseOn(base(), DAY), null, "not there yet");
  assert.match(withAdded(now, HIM, { base: id, what: "people", many: 4 }, then).problem, /full/);
  const keep = (date) => -monthOn(now, date).reduce((sum, row) => sum + Math.min(0, row.amount), 0), dear = keep(later);
  now = ok(withAdded(now, HIM, { base: id, what: "homes" }, then)); now = ok(withAdded(now, HIM, { base: id, what: "people", many: 50 }, then)); now = ok(withAdded(now, HIM, { base: id, what: "farm" }, then));
  assert.equal(baseOn(base(), addGameDays(later, 3)).people, 16); assert.ok(keep(addGameDays(later, 3)) < (dear * 16) / 6, "a farm makes each cost less");
  const ship = supplyOf(now, base(), later); assert.ok(ship.arrives >= later && diffGameDays(later, ship.leaves) <= 30);
  const before = waysTo(now, "saturn", later)[0]; assert.ok(before.now); assert.match(withAdded(now, HIM, { base: id, what: "farm" }, then).problem, /has one/);
});

test("nobody who can't pay loses anything", () => {
  let now = world({ found: ALL, money: 1e9 }); now = ok(withSite(now, HIM, sitesFor(now, HIM)[0], when)); now = ok(withBase(now, HIM, { place: "moon" }, when));
  now = { ...now, person: { ...now.person, values: { ...now.person.values, fortune: 10 } } };
  const after = settleSpace(now, HIM, "2017-08-01", "2018-01-15"); assert.ok(after.unpaid > 0); assert.equal(fortuneOf(after.world, HIM), 0, "what he has goes to it, and nothing more"); assert.equal(baseOn(normalizeSpace(after.world.hisSpace).bases[0], "2018-01-15").people, 6);
});

test("further, as he finds more; and quicker", () => {
  const go = (found, place, people, stay) => needsFor(world({ found }), place, { people, stay });
  assert.deepEqual(PLACE_KEYS.map((place) => needsFor(world(), place)), PLACE_KEYS.map(() => []), "a robot can go anywhere");
  assert.deepEqual(go([], "moon", true), ["Life Support"]); assert.deepEqual(go(["Life Support"], "mars", true), []); assert.deepEqual(go(["Life Support"], "mars", true, true), ["Living off the Land"]); assert.deepEqual(go(["Life Support", "Living off the Land"], "saturn", true), ["Long Voyages"]);
  assert.deepEqual(enginesOf(world()), ["rocket"]); assert.deepEqual(enginesOf(world({ found: ALL })), ["rocket", "ion", "nuclear", "fusion"]);
  const best = (found) => waysTo(world({ found }), "jupiter", DAY)[0]; assert.equal(best(ALL).engine, "fusion"); assert.equal(best(["Ion Engine"]).engine, "ion"); assert.ok(best(ALL).arrives < best(["Nuclear Engine"]).arrives);
  assert.match(withCraft(world(), HIM, { kind: "crew", to: "mars" }, when).problem, /Life Support/);
});

// (Where he researches them himself is the space tree: age/tree.test.js.)
const byAdvisor = (now, name) => ({ ...now, science: applyScienceOps(now.science, [{ kind: "research", op: "start", fields: { tech: name } }], { date: DAY }).science });
test("one of today's technologies his Advisor begins goes on his own tree, as places.js has it, and can be researched there", () => {
  const done = byAdvisor(world(), "Rocketry").science; assert.equal(done.tree.length, 3); assert.deepEqual([done.tree.at(-1).name, done.tree.at(-1).tier, done.research.map(({ tech }) => tech)], ["Rocketry", 3, ["Rocketry"]]);
  for (const one of SPACE_TECHS) { assert.ok(one.tier < 6, `${one.name} can be researched`); for (const need of one.requires) assert.ok(["Engineering", "Computing", ...ALL].includes(need)); }
});

test("a craft that stayed can be told to come home, and what the story built can be run by him", () => {
  let now = ok(withCraft(world({ found: ALL, hisSpace: { site: { name: "Pad", lng: 0, lat: 50, own: true } } }), HIM, { kind: "probe", to: "mars" }, when)); const id = normalizeSpace(now.hisSpace).craft[0].id, due = normalizeSpace(now.hisSpace).craft[0].due;
  now = ok(withHomeward(now, id, { date: addGameDays(due, 10), round: 21 })); assert.ok(normalizeSpace(now.hisSpace).craft[0].back.due > due);
  const story = world({ markers: [{ id: "b", name: "Emperor's Seat", kind: "moon base", family: "space", ownerCode: HIM, status: "active", lng: 0, lat: 51 }] }), mine = ok(withStoryBase(story, HIM, "b", when));
  assert.equal(fortuneOf(mine, HIM), 4e9); assert.equal(baseOn(normalizeSpace(mine.hisSpace).bases[0], DAY).people, 4); assert.deepEqual(spaceMarkers(mine, HIM, DAY), [], "the map has it already"); assert.ok(withStoryBase(mine, HIM, "b", when).problem);
});
test("a laboratory on Mars makes research quicker from the day it opens, however the days are cut", async () => {
  const { settleResearch, normalizeScience } = await import("../science.js");
  const lab = { on: DAY, bases: [{ id: "m", name: "Mars Base", place: "mars", since: DAY, left: DAY, people: 6, adds: [{ what: "lab", count: 1, left: DAY, on: "2017-08-20" }] }] };
  const begin = (hisSpace) => { const now = world({ hisSpace }); return byAdvisor(now, "Rocketry"); };
  const go = (start, step) => { let at = DAY, next = start; const end = addGameDays(DAY, 72); while (at < end) { const to = addGameDays(at, step); next = settleResearch(next, HIM, at, to).world; next = settleSpace(next, HIM, at, to).world; at = to; } return normalizeScience(next.science).research[0].progress; };
  const [whole, weeks] = [72, 6].map((step) => go(begin(lab), step)); assert.ok(Math.abs(whole - weeks) < 0.2, `${whole} and ${weeks}`); assert.ok(whole > go(begin(undefined), 72) + 0.3);
});
test("a satellite that watches shows how strong an army really is, and nothing without one", async () => {
  const { seenFromAbove, seenSaid } = await import("./seen.js"), bare = { ...world(), forces: { Libya: { size: 49.08, quality: 25, reach: 3, condition: 47.2, called: 22.5 } } };
  assert.equal(seenFromAbove(bare, "Libya", DAY), null); const up = ok(withSatellites(bare, HIM, { job: "watch" }, when));
  assert.equal(seenSaid(seenFromAbove(up, "Libya", DAY)), "49,100 soldiers and 22,500 called up, 25 out of 100 for skill and weapons, 47% fresh."); assert.equal(seenFromAbove(up, "", DAY), null); assert.ok(seenFromAbove(up, "France", DAY).soldiers);
});

test("his own land is a launch site, and the nearer the equator it is, the less every launch costs", () => {
  const land = { id: "p1", name: "Quito Field", category: "Properties", lng: -78.5, lat: -0.2 }, his = { ...world({ found: ["Rocketry"] }), character: { settings: { fortuneStat: "fortune" }, possessions: [land] } };
  const [own] = sitesFor(his, HIM, "United Kingdom"); assert.deepEqual([own.name, own.own, own.price], ["Quito Field", true, 0]);
  const from = (lat) => ({ ...his, hisSpace: { on: DAY, site: { name: "Here", lng: 0, lat, own: true } } }), costs = (lat) => [priceOf.satellites(from(lat), 10, DAY), lift(from(lat), "mars", 3, DAY)];
  assert.deepEqual([0, 28.49, 45.96, 69.29, 85].map((lat) => launchSaves({ lat })), [0.5, 0.41, 0.26, 0, 0]);
  assert.deepEqual([launchSaves(null), launchSaves({ lat: -28.49 })], [0, 0.41]);
  const [north, south] = [costs(80), costs(0)]; assert.equal(south[1], north[1] * 0.5); assert.ok(south[0] < north[0]);
  assert.deepEqual(costs(80), [two(4e6 * makes(his) + 4e6), lift({ ...his, hisSpace: undefined }, "mars", 3, DAY)], "no launch costs more than it did");
});

test("what lies at a pole is found by who comes down there, and by nobody in another region", () => {
  const base = (id, land, since) => ({ id, name: id, place: "moon", land, site: "", left: since, since, people: 6, engine: "rocket", adds: [] }), finds = (bases) => happened({ hisSpace: { on: "2030-01-01", bases } }, "", "2030-01-01").filter(({ what }) => what === "founded").map(({ find }) => find);
  const [plain, pole, last, none] = finds([base("a", "procellarum", "2026-01-01"), base("b", "shackleton", "2026-02-01"), base("c", "imbrium", "2026-03-01"), base("d", "nectaris", "2026-04-01")]);
  assert.match(plain, /lava/); assert.match(pole, /south pole/); assert.match(last, /billion years/); assert.equal(none, "");
});
