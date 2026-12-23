/*! Open Historia — good times bring customers: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/goodTimes.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { normalizeCharacter } from "./character.js";
import { settleBusiness } from "./businessDays.js";
import { daysBeside, runDays } from "./countryDays.js";
import { HEADS } from "./countryParts.js";
import { sumsOf, withStatPushes, withSumsBegun } from "./countrySums.js";
import { addGameDays } from "./gameDates.js";
import { landOf } from "./warLand.js";
import { goodTimesOf, moreFor, moreFrom } from "./goodTimes.js";
import { advisorVenturesBlock, boostOf, businessTrade, expectedMonthly, monthlyIncome, normalizeVentures, usualOf, venturesOwners } from "./ventures.js";

const ME = "Rowan", START = "2016-01-05", HOME = "United Kingdom";
const COUNTRIES = [HOME, "Germany", "France"];
const actor = (country) => ({ country, government: { ruler: `The leader of ${country}`, headOfGovernment: `The leader of ${country}`, approval: 45, stability: 60 } });
const venture = (kind, attrs = {}) => ({ id: kind, name: `The ${kind}`, kind, stage: "launched", owner: "Nova Ltd", audience: 0, quality: 80, auto: true, started: START, ...usualOf(kind), ...attrs });
const worldOf = (ventures, more = {}) => ({
  person: { name: ME, home: HOME },
  politicalActors: { version: 2, byPolity: Object.fromEntries(COUNTRIES.map((country) => [country, actor(country)])) },
  character: normalizeCharacter({ businesses: [{ name: "Nova Ltd", account: "yes", bank: 5e7, stake: 100 }], settings: {} }),
  ventures: normalizeVentures({ settings: { manager: "JAX" }, ventures }), ...more,
});
// Every part of a country's economy up by a word, for good.
const boom = (world, country, size = "huge", date = START) => withStatPushes(world, [{ country, stat: "economy", way: "up", size, kind: "lasts", what: "a boom", date }], date);
// A skip as the turn does it: the books among the country's days, then the days themselves with the people the books left.
const skip = (world, from, to, given = {}) => {
  const booked = settleBusiness(world, ME, { from, to, days: daysBeside(world, { from, to, given }) });
  assert.deepEqual(booked.world.countrySums, world.countrySums, "the books settle no country's numbers");
  return { ...booked, world: JSON.parse(JSON.stringify(runDays(booked.world, { from, to, at: world, given: { ...given, staff: booked.staffDays } }).world)) };
};
const skips = (world, cut, given = {}) => cut.reduce(({ world: now, date }, days) => {
  const to = addGameDays(date, days);
  const mine = Object.fromEntries(Object.entries(given).map(([part, rows]) => [part, rows.filter((row) => row.date > date && row.date <= to)]));
  return { world: skip(now, date, to, mine).world, date: to };
}, { world, date: START }).world;
const leaves = (world) => ({
  bank: world.character.businesses[0].bank, sums: world.countrySums,
  ventures: world.ventures.ventures.map(({ history: _history, last: _last, earned: _earned, ...kept }) => kept),
});

test("one in a hundred more for each whole point of a country's Economy over where it began, a quarter at most, and never fewer", () => {
  const start = Object.fromEntries(Object.values(HEADS).flatMap((parts) => Object.keys(parts)).map((part) => [part, 50]));
  const at = (by) => moreFrom({ start, now: { ...start, ...Object.fromEntries(Object.keys(HEADS.economy).map((part) => [part, 50 + by])) } });
  assert.deepEqual([0, 0.9, 1, 7.4, 25, 45, -3, -50].map(at), [0, 0, 0.01, 0.07, 0.25, 0.25, 0, 0]);
  // Of a record with no parts yet, or none at all: nothing.
  assert.equal(moreFrom({ now: { support: 60, stability: 50 }, start: { support: 40, stability: 50 } }), 0);
  assert.deepEqual([goodTimesOf({}), goodTimesOf(null), moreFor({ country: "Germany" }, null)], [{}, {}, 0]);
});

test("it's found by so many more people, where the business is, and nothing else of it changes", () => {
  const app = venture("app", { audience: 20000, subscription: 5, paying: 5 }), abroad = { ...app, id: "app-de", name: "The app, Germany", country: "Germany" };
  const still = worldOf([app, abroad]), good = boom(still, "Germany");
  const pace = (world, id) => { const owners = venturesOwners(world, ME), one = world.ventures.ventures.find((row) => row.id === id); return { grows: expectedMonthly(one, { boost: boostOf(one, owners) }), boost: boostOf(one, owners) }; };
  assert.equal(moreFor(abroad, venturesOwners(good, ME)), 0.11, "a huge boom: twelve points, but for its prices, which can't be better");
  assert.equal(moreFor(app, venturesOwners(good, ME)), 0, "at home it's as it was");
  assert.deepEqual(pace(good, "app"), pace(still, "app"));
  const { times, ...rest } = pace(good, "app-de").boost;
  assert.equal(times, 1.11);
  assert.deepEqual(rest, pace(still, "app-de").boost);
  assert.ok(pace(good, "app-de").grows > pace(still, "app-de").grows);
  // The one at home, by where he lives.
  assert.equal(moreFor(app, venturesOwners(boom(still, HOME, "large"), ME)), 0.06);
  assert.equal(moreFor(app, venturesOwners({ ...boom(still, HOME, "large"), person: { home: `the ${HOME}` } }, ME)), 0.06);
});

test("a place that is full has so many more visits, and takes the money for them: its people stay as they are", () => {
  const cafe = venture("cafe", { audience: 800, staff: 6 }), still = worldOf([cafe]), good = boom(still, HOME, "large");
  const week = (world) => { const [one] = world.ventures.ventures; return businessTrade(one, 7, one.audience, { boost: boostOf(one, venturesOwners(world, ME)) }); };
  assert.equal(week(good).orders, Math.round(week(still).orders * 1.06));
  assert.ok(Math.abs(week(good).ordered - week(still).ordered * 1.06) < 0.02);
  assert.deepEqual([week(good).wages, week(good).rent], [week(still).wages, week(still).rent]);
  const [a, b] = [still, good].map((world) => skip(world, START, "2016-02-01").world);
  assert.equal(b.ventures.ventures[0].audience, a.ventures.ventures[0].audience);
  assert.ok(b.character.businesses[0].bank > a.character.businesses[0].bank);
});

test("a gym takes no orders: so many more pay to come in, and what the Advisor is told it makes is what its card says", () => {
  const w = boom(worldOf([venture("gym", { audience: 1500 }), venture("cafe", { audience: 800, staff: 6 })]), HOME, "large"), owners = venturesOwners(w, ME);
  for (const one of w.ventures.ventures) {
    const boost = boostOf(one, owners), has = businessTrade(one, 30), good = businessTrade(one, 30, one.audience, { boost });
    assert.ok(Math.abs(good.revenue - has.revenue * 1.06) < 0.05, one.kind);
    const card = Math.round(monthlyIncome(one, boost) - one.costs * boost.costs).toLocaleString("en-GB");
    assert.ok(advisorVenturesBlock(w.ventures, { owners, date: START }).includes(card), `${one.kind}: ${card}`);
  }
});

test("a country standing still, or doing worse, changes no sum of a business: every one as before there were good times", () => {
  const w = worldOf([venture("cafe", { audience: 300, staff: 6 }), venture("app", { audience: 5000, subscription: 5, paying: 5, country: "Germany" }), venture("security")]);
  const bad = withStatPushes(w, [{ country: "Germany", stat: "economy", way: "down", size: "huge", kind: "lasts", what: "a crash", date: START }], START);
  const to = "2016-07-05", plain = settleBusiness(w, ME, { from: START, to });
  for (const world of [w, bad]) {
    const beside = settleBusiness(world, ME, { from: START, to, days: daysBeside(world, { from: START, to }) });
    assert.deepEqual(beside.world.ventures, plain.world.ventures);
    assert.deepEqual(beside.world.character, plain.world.character);
    assert.deepEqual(beside.staffDays, plain.staffDays);
  }
});

test("the same days come to the same however they're skipped: the economy moves, the business with it, and its people move the economy", () => {
  const w = withSumsBegun(boom(worldOf([venture("app", { audience: 9000, subscription: 5, paying: 5, marketing: "light" }), venture("security", { audience: 40, staff: 200000 }), venture("cafe", { country: "Germany", audience: 100, staff: 4 })]), "Germany", "medium"), HOME, START);
  const given = { stats: [{ country: HOME, stat: "economy", way: "up", size: "large", kind: "lasts", what: "a trade deal", date: "2016-02-20" }, { country: "Germany", stat: "growth", way: "up", size: "huge", kind: "fades", what: "a good year", date: "2016-03-03" }] };
  const whole = leaves(skips(w, [180], given));
  for (const cut of [[30, 30, 30, 30, 30, 30], [...Array(25).fill(7), 5], Array(180).fill(1), [1, 58, 2, 77, 3, 39]]) assert.deepEqual(leaves(skips(w, cut, given)), whole);
  // And good times did come of it: more than the same business in a country that nothing happened in.
  const quiet = skips(w, [180], { stats: given.stats.slice(1) });
  assert.ok(whole.ventures[0].audience > quiet.ventures.ventures[0].audience, `${whole.ventures[0].audience} over ${quiet.ventures.ventures[0].audience}`);
  assert.ok(sumsOf(quiet, HOME).now.jobs > sumsOf(quiet, HOME).start.jobs, "his people's work counted");
});

test("numbers that begin partway through a skip count the people he has by then, however it is cut", () => {
  const deal = { id: "roads", with: "A minister", about: "roads", status: "accepted", signed: "2015-11-20", starts: "2016-01-15", ends: "2017-06-01", state: { country: HOME, does: "roads", size: "huge" }, history: [] };
  const w = worldOf([venture("security", { audience: 40, staff: 200000 }), venture("app", { audience: 9000, subscription: 5, paying: 5 })], { deals: { deals: [deal] } });
  const whole = leaves(skips(w, [120]));
  assert.ok(whole.sums?.length, "the contract began them");
  for (const cut of [[30, 30, 30, 30], [...Array(17).fill(7), 1], [9, 111]]) assert.deepEqual(leaves(skips(w, cut)), whole);
});

test("when the good times end, nobody they brought leaves for it", () => {
  const w = worldOf([venture("app", { audience: 20000, subscription: 5, paying: 5 })]);
  const month = (world, from) => skip(world, from, addGameDays(from, 30)).world;
  const good = month(boom(w, HOME), START), next = addGameDays(START, 30);
  const over = withStatPushes(good, [{ country: HOME, stat: "economy", way: "down", size: "huge", kind: "lasts", what: "it's over", date: next }, { country: HOME, stat: "economy", way: "down", size: "huge", kind: "lasts", what: "it's over", date: next }], next);
  const after = month(over, next), had = good.ventures.ventures[0].audience, has = after.ventures.ventures[0].audience;
  assert.deepEqual(goodTimesOf(over), {});
  assert.ok(has > had);
  // As fast as it would have grown from there in a country that stood still all along.
  const { countrySums: _sums, ...none } = good;
  assert.equal(has, month(none, next).ventures.ventures[0].audience);
});

test("the days beside the books: none without a business, and the wars only where one can reach a country he trades in", () => {
  const w = boom(worldOf([venture("cafe")]), HOME);
  assert.equal(daysBeside(worldOf([])), null);
  assert.equal(daysBeside(worldOf([venture("cafe", { stage: "closed" })])), null);
  // One he is to open in, or lives in by now, counts too.
  const rows = Array.from({ length: 16 }, (_, at) => { const x = at % 8, y = Math.floor(at / 8); return { properties: { id: `${x}-${y}`, name: `${x}-${y}`, owner: x < 4 ? "France" : "Germany" }, geometry: { type: "Polygon", coordinates: [[[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1], [x, y]]] } }; });
  const land = landOf({ features: rows }, [["Paris", 1.5, 0.5], ["Berlin", 6.5, 0.5]].map(([name, lng, lat]) => ({ name, lng, lat, population: 1000, capital: true })));
  const wars = [{ id: "w", title: "A war", status: "active", sideA: ["France"], sideB: ["Germany"], startedDate: START }], regionOwnershipOverrides = Object.fromEntries(rows.map(({ properties }) => [properties.id, properties.owner]));
  const fought = (world, as) => { let moved = false; daysBeside({ ...world, wars, regionOwnershipOverrides }, { from: START, to: "2016-03-08", land }, as)((_, sums) => { moved ||= (sums || []).some((one) => one.country === "Germany"); return []; }); return moved; };
  assert.equal(fought(w), false);
  assert.equal(fought(worldOf([venture("cafe", { openIn: ["Germany"] })])), true);
  assert.equal(fought(w, { ...w, person: { name: ME, home: "Germany" } }), true);
  const staff = [];
  daysBeside(w, { from: START, to: "2016-01-08" })((date, sums) => { staff.push([date, Array.isArray(sums)]); return []; });
  assert.deepEqual(staff, [["2016-01-05", true], ["2016-01-06", true], ["2016-01-07", true], ["2016-01-08", true]]);
});
