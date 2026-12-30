/*! Open Historia — everything of the space age going at once: what is kept while a skip runs is what it would be worked out anew, and ten years are the same however they are cut © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays } from "../../gameDates.js";
import { settleSpace } from "../program.js";
import { factionsOf } from "./factions.js";
import { regionsOf } from "./galaxy.js";
import { checkKept } from "./kept.js";
import { programmeBases } from "./programmes.js";
import { ageOf } from "./record.js";
import { settleSpaceOnly, withEarthStopped } from "./stopped.js";
import { regionOfStar, worldsRound } from "./stars.js";
import { TREE } from "./techs.js";
import { reachOf } from "./workDone.js";
import { WORKS } from "./works.js";

const ME = "Zed Smith", DAY = "2060-01-01", FAR = worldsRound("tau-ceti")[0].key, FARTHER = worldsRound("sirius")[0].key, WHAT = ["power", "farm", "mine", "water", "homes", "power", "farm", "works", "garrison", "homes", "mine", "lab"];
const HOME = regionOfStar("sun"), PLACES = ["mars", "moon", FAR, "venus", "ceres", FARTHER, "mercury"], SIZES = [400, 3000, 60000, 300000];
const colony = (n) => ({ id: `colony-${n + 1}`, name: `Town ${n + 1}`, place: PLACES[n % PLACES.length], site: "", spot: { lng: 0, lat: 0 }, since: "2052-03-01", base: "", calling: "", people: SIZES[n % 4], got: 1, plots: Array.from({ length: [3, 6, 10, 12][n % 4] }, (_, at) => ({ at, what: WHAT[at], since: "2052-03-01", on: "2052-08-01" })) });
const fleet = (n, ships, order = null, at = "earth") => ({ id: `fleet-${n}`, name: `Fleet ${n}`, ships, at, ...(order ? { order } : {}) });
const LATER = new Set(["The Far Door", "First Wormhole", "Second Earths", "Star Lances", "Fleet Mind", "Genesis"]);
// Colonies round three stars with governors of each kind, a route pirates come for, a world being made green, fleets at every order there is, his port, a business that flies for others, people who
// want something of their own, a region of the galaxy, sales, ships being built, research going, and him on Mars with the Earth stopped.
// `works`: every one of the great works being built, each finished on a first of some month of the first two years.
const all = ({ colonies = 14, money = 4e12, works = false } = {}) => {
  const world = {
    person: { name: ME, home: "United Kingdom", at: "Leeds", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: money } }, character: { settings: { fortuneStat: "fortune" }, possessions: [{ id: "item-1", name: "Mill House", category: "Property", value: 4e5, let: 24000 }] },
    circle: { people: [{ id: "mia", name: "Mia Reed", group: "circle" }, { id: "ana", name: "Ana Cole", group: "circle" }] }, science: { discoveries: ["Rocketry", "Reusable Rockets", "Life Support", "Living off the Land", "Nuclear Engine", "Fusion Engine"].map((name) => ({ name, date: "2040-01-01" })) },
    hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, business: { since: "2055-01-01" }, bases: [{ id: "base-1", name: "Halley", place: "moon", site: "Peary Crater", left: "2050-10-20", since: "2050-10-24", people: 4, engine: "rocket", adds: [] }], age: { credits: money / 1000,
      on: DAY, colonies: Array.from({ length: colonies }, (_, n) => colony(n)), tree: { found: TREE.map(({ name }) => name).filter((name) => !LATER.has(name)).map((name, n) => ({ name, on: n % 9 ? "2050-01-01" : "2060-07-15" })), goal: "The Far Door", funding: "high", all: true },
      fleets: [fleet(1, { freighter: 6 }, { do: "trade", from: "earth", to: "colony-1" }), fleet(2, { freighter: 4, cruiser: 1 }, { do: "trade", from: "earth", to: "colony-3" }), fleet(3, { ark: 2 }, { do: "carry", from: "earth", to: "colony-6" }), fleet(4, { builder: 3, scout: 1 }, { do: "green", to: "mars" }), fleet(5, { cruiser: 4 }, { do: "guard", to: "France" }), fleet(6, { freighter: 2 }, { do: "help", to: "Kenya" })],
      yards: [{ id: "yard-1", at: "earth", what: "freighter", count: 3, fleet: "fleet-1", on: "2060-02-01" }], routes: [{ id: "route-1", from: "sun", to: "tau-ceti", line: "people", on: "2060-01-20" }, { id: "route-2", from: "tau-ceti", to: "sirius", line: "building", on: "2060-03-20" }],
      posts: { mars: { run: "robots", since: "2055-01-01", mode: "auto", green: 1 }, "s:sun": { run: "mia", since: "2055-01-01", mode: "auto", loyal: 60, spend: 5e9 }, "s:tau-ceti": { run: "ana", since: "2056-01-01", mode: "auto", loyal: 20 } },
      worlds: { mars: { bars: [30, 40, 30, 0] } }, regions: works ? Object.fromEntries([HOME, 12, ...reachOf(HOME)].map((n) => [n, { begun: "2058-01-01", at: 0 }])) : { 12: { begun: "2058-01-01", at: 0 } }, ...(works ? { galaxy: { grown: 13e6 }, works: Object.fromEntries(WORKS.map(({ key, in: where }, n) => [key, { at: where === "star" ? "tau-ceti" : "sun", since: "2059-01-01", price: 6e10, months: 60, paid: 57 - n }])) } : {}), countries: { given: [{ country: "Japan", name: "Domes", on: "2057-01-01" }] },
      always: Object.fromEntries([["faction:goods", "give"], ["rich", "share"], ["runner", "robots"], ["sea", "theirs"], ["wish:green", "yes"], ["country:ride", "sell"]].map(([key, answer]) => [key, { answer, on: "2059-06-01" }])),
      port: { name: "Hull", lng: -0.3, lat: 53.7, country: "United Kingdom", since: "2057-01-01" }, factions: [{ id: "faction-1", kind: "city", name: "Town 4", since: "2058-01-20", of: ["colony-4"], mood: 60 }, { id: "faction-2", kind: "city", name: "Town 11", since: "2057-01-20", of: ["colony-11"], mood: 30, left: "2059-06-01" }],
      him: { at: "colony-1", since: "2059-12-01", left: "2059-12-01", due: "2059-12-01", there: true },
    } },
  };
  return withEarthStopped(world, { date: DAY, round: 4 }).world;
};
const plain = (value) => JSON.parse(JSON.stringify(value));

test("what is kept from one day to the next is, every time it is used, what it would be worked out anew", () => {
  const used = {};
  checkKept((name, of, fresh) => { used[name] = (used[name] || 0) + 1; assert.deepEqual(of, fresh(), `${name} is another by now`); });
  try {
    for (const start of [all(), all({ colonies: 5, money: 2e8 }), all({ colonies: 5, works: true })]) {
      let next = start, day = DAY;
      // (In pieces of their own, as he presses: what one skip kept must not be taken for the next one's.)
      for (const days of [1, 6, 24, 90, 250, 400]) { const to = addGameDays(day, days); next = settleSpace(next, ME, day, to).world; if (days === 90) next = plain(next); day = to; }
    }
  } finally { checkKept(); }
  for (const name of ["a day's money", "colonies' money", "districts of a kind", "a colony's goods", "governors' pay", "countries' steps", "price of making", "rent"]) assert.ok(used[name] > 20, `${name}: ${used[name]}`);
});

// On to the end of ten years, `days` at a press; what stops him on the way he reads, and goes on.
const END = "2070-01-01", going = (from, days, opened = false) => { let world = from, day = DAY, stops = 0; while (day < END) { const ahead = addGameDays(day, days), done = settleSpaceOnly(opened ? plain(world) : world, ME, day, ahead < END ? ahead : END); if (done.to < ahead && done.to < END) stops += 1; world = done.world; day = done.to; } return { world, to: day, stops }; };
test("ten years with all of it going are the same in one press and by the month, in the game as it stands and from a save opened each time", { timeout: 180000 }, () => {
  const start = all(), saved = JSON.stringify(start), once = going(start, 9999);
  assert.equal(JSON.stringify(start), saved, "what he left is as he left it");
  const age = ageOf(once.world), kinds = new Set(factionsOf(once.world).map(({ kind }) => kind));
  // (All of it was there, or this says nothing.)
  assert.ok(age.colonies.length > 20 && (age.pirates?.warned || age.pirates?.beaten) && age.surprise?.last && regionsOf(once.world).length && programmeBases(once.world, "moon", END).length, "all of it goes on"); assert.ok(age.did.mars && Object.values(age.always).some(({ times }) => times > 0), "and governors and what he always answers with it"); for (const kind of ["company", "countries", "city"]) assert.ok(kinds.has(kind), kind);
  // (A press writes a line of its own in his ledger, so there are more of those.)
  const months = going(start, 31, true).world; assert.deepEqual(plain(months.hisSpace), plain(once.world.hisSpace)); assert.equal(months.person.values.fortune, once.world.person.values.fortune);
  assert.deepEqual(plain(going(plain(start), 9999).world), plain(once.world), "the same again from the save");
});

test("a skip that something ends sooner is the very one he would have had by asking for that day", () => {
  let world = all({ colonies: 12, money: 4e12 }).world || all({ colonies: 12, money: 4e12 }), from = DAY, sooner = 0;
  for (let n = 0; n < 4 && from < END; n += 1) {
    const long = settleSpaceOnly(world, ME, from, END); if (long.to < END) sooner += 1;
    assert.deepEqual(plain(long), plain(settleSpaceOnly(world, ME, from, long.to))); world = long.world; from = long.to;
  }
  assert.ok(sooner, "something ends one sooner");
});

test("three years in which all the great works are finished, one after another, are the same in one press and by the day", { timeout: 180000 }, () => {
  // (From a month in: by then every fleet is on the road its order gives it.)
  const from = addGameDays(DAY, 40), start = settleSpaceOnly(all({ colonies: 5, works: true }), ME, DAY, from).world, end = "2063-01-01", by = (days) => { let world = start, day = from; while (day < end) { const ahead = addGameDays(day, days), done = settleSpaceOnly(world, ME, day, ahead < end ? ahead : end); world = done.world; day = done.to; } return world; }, once = by(9999), daily = by(1);
  assert.equal(Object.values(ageOf(once).works).filter(({ on }) => on).length, WORKS.length); assert.deepEqual(plain(daily.hisSpace), plain(once.hisSpace)); assert.equal(daily.person.values.fortune, once.person.values.fortune);
});
