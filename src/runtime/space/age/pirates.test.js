/*! Open Historia — pirates on the long roads: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { spaceHolds } from "./credits.js";
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { settleSpace } from "../program.js";
import { ECONOMY_DIALS, PIRATE_DIALS as DIALS } from "./dials.js";
import { goodsMonth, storeAt, withRoute } from "./economy.js";
import { fleetsOf, howMany, withOrder } from "./fleets.js";
import { haulOf, longRoads, piratesOn } from "./pirates.js";
import { ageOf } from "./record.js";
import { doingSaid } from "../../../Game/Space/spaceView.js";
import { spaceLine } from "./spaceLine.js";
import { worldsRound } from "./stars.js";
import { bigFirst } from "./whatHappened.js";

const DAY = "2060-01-01", HIM = "Zed Smith", FAR = worldsRound("tau-ceti")[0].key;
const plots = (...what) => what.map((one, at) => ({ at, what: one, since: "2029-01-01", on: "2029-06-01" }));
const colony = (n, place, people, ...what) => ({ id: `colony-${n}`, name: `Home ${n}`, place, site: "", spot: { lng: 0, lat: 0 }, since: "2050-01-01", base: "", run: "", calling: "", own: true, people, plots: plots(...what), next: [], got: 1 });
const fleet = (n, ships, order = null, at = "earth") => ({ id: `fleet-${n}`, name: `Fleet ${n}`, ships, at, ...(order ? { order } : {}) });
const world = ({ money = 1e13, finds = [], ...age } = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: money } }, character: { settings: { fortuneStat: "fortune" } },
  science: { discoveries: ["Rocketry", "Reusable Rockets", "Life Support", "Living off the Land", "Nuclear Engine", "Fusion Engine"].map((name) => ({ name, date: "2020-01-01" })) },
  hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases: [], age: { credits: money / 1000, on: DAY, colonies: [colony(1, "moon", 6e4, "mine", "mine", "mine", "power", "farm"), colony(2, FAR, 2000, "homes")], tree: { found: ["Orbital Dock", "Cruisers", "Antimatter Engine", "Warp One", ...finds].map((name) => ({ name, on: "2050-01-01" })) }, ...age } },
});
const run = (from, start, days, step = days) => { let next = from, at = start; for (let done = 0; done < days; done += step) { const to = addGameDays(at, Math.min(step, days - done)); next = JSON.parse(JSON.stringify(settleSpace(next, HIM, at, to).world)); at = to; } return next; };
const trading = (n = 1, more = {}) => fleet(n, { freighter: 4, ...more }, { do: "trade", from: "earth", to: "colony-2" });
const said = (now) => ageOf(now).told.filter(({ what }) => what === "pirates");
const YEARS = 365 * 6;

test("a road is long where it takes days between two stars, and no road where a gate or a door does it", () => {
  const now = run(world({ fleets: [trading(), fleet(2, { freighter: 1 }, { do: "trade", from: "earth", to: "colony-1" })] }), DAY, 5);
  assert.deepEqual(longRoads(now, DAY).map(({ id, from, to }) => [id, from, to]), [["fleet-1", "sun", "tau-ceti"]]);
  assert.equal(longRoads(run(world({ fleets: [trading()], finds: ["The Far Door"] }), DAY, 5), DAY).length, 0);
  assert.equal(longRoads(run(world({ fleets: [trading()], stars: { sun: { gate: "2055-01-01" }, "tau-ceti": { gate: "2055-01-01" } } }), DAY, 5), DAY).length, 0);
});

test("they are seen half a year before they take anything, they take loads and never a ship, and then their star is known", () => {
  const now = run(world({ fleets: [trading()] }), DAY, YEARS), rows = said(now), took = rows.filter(({ says }) => says.includes("took its load"));
  assert.match(rows[0].says, /^Ships that answer nobody were seen on the road from the Sun to Tau Ceti\. A Cruiser in port at Tau Ceti/); assert.ok(took.length >= DIALS.taken);
  assert.ok(diffGameDays(rows[0].on, took[0].on) >= 28 * DIALS.warned); assert.equal(howMany(fleetsOf(now)[0].ships), 4);
  assert.ok(rows.some(({ says }) => says.startsWith("It is known where the pirates live"))); const known = piratesOn(now, ageOf(now).on); assert.ok(known.base && known.base !== "tau-ceti" && known.unsafe.length === 1);
  // (Never more than one a month, and rarer once their star is known.)
  assert.equal(new Set(took.map(({ on }) => on)).size, took.length); assert.ok(took.length < 25);
});

test("what goes by a route is gone from the one star and never comes to the other, and he has the count of it", () => {
  const open = withRoute(world({ goods: { sun: { building: 1e6 } } }), { from: "sun", to: "tau-ceti", line: "building" }, DAY); assert.ok(!open.problem, open.problem);
  const road = ageOf(open.world).routes[0], day = addGameDays(open.on, 0).replace(/\d\d$/, "01"), later = addGameDays(day, 32).replace(/\d\d$/, "01");
  const put = (next) => ({ ...open.world, hisSpace: { ...open.world.hisSpace, age: { ...open.world.hisSpace.age, pirates: { since: DAY, warned: DAY, base: "yz-ceti", ...next } } } });
  const safe = goodsMonth(put({}), later, HIM), lost = goodsMonth(put({ next: { road: road.id, on: later } }), later, HIM), has = (one, star) => storeAt(one, star, later).building;
  assert.equal(has(lost, "sun"), has(safe, "sun")); const { got, took } = ageOf(lost).pirates; assert.equal(got.road, road.id); assert.ok(got.loads > 0 && took.building === got.loads); assert.equal(ageOf(safe).pirates.got, undefined);
});

test("a warship at the far star, or in the very fleet, keeps a road safe", () => {
  for (const fleets of [[trading(), fleet(2, { cruiser: 1 }, null, FAR)], [trading(1, { cruiser: 1 })]]) {
    const now = run(world({ fleets }), DAY, YEARS), rows = said(now); assert.ok(!rows.some(({ says }) => says.includes("took its load"))); assert.equal(rows.filter(({ says }) => says.includes("turned back")).length, 1);
    // (And their star is known in the end all the same, so there is something for his Cruisers to do.)
    assert.ok(ageOf(now).pirates.found); assert.equal(piratesOn(now, ageOf(now).on).safe.length, 1);
  }
  // At home it guards nothing.
  assert.ok(said(run(world({ fleets: [trading(), fleet(2, { cruiser: 9 })] }), DAY, YEARS)).some(({ says }) => says.includes("took its load")));
});

// (Whole years of it, one fewer than there are.)
const QUIET = DIALS.quiet / 12 - 1;
test("a Cruiser sent to their star ends it, he has more than they took, and it is quiet for years", () => {
  let now = run(world({ fleets: [trading(), fleet(2, { cruiser: 1 })] }), DAY, YEARS); const { on, pirates } = ageOf(now), haul = haulOf(pirates.took); assert.ok(haul >= DIALS.least);
  const sent = withOrder(now, HIM, "fleet-2", { do: "go", from: "earth", to: worldsRound(pirates.base)[0].key }, { date: on, round: 1 }); assert.ok(!sent.problem, sent.problem);
  const left = run(now, on, 500); now = run(sent.world, on, 500); const rows = said(now), end = rows.at(-1); assert.match(end.says, /^Fleet 2 took the pirates' base at /);
  assert.ok(ageOf(now).pirates.quiet > addGameDays(end.on, 365 * QUIET)); assert.equal(piratesOn(now, ageOf(now).on), null); assert.ok(spaceHolds(now, HIM) > spaceHolds(left, HIM) + haul / 2);
  // In time others come, and to another star or the same.
  assert.equal(said(run(now, ageOf(now).on, 365 * (QUIET - 2))).length, rows.length);
});

test("a long skip and a day at a time come to the same, raids and all", () => {
  const at = world({ fleets: [trading(), fleet(2, { cruiser: 1 })] }), whole = run(at, DAY, 1100), daily = run(at, DAY, 1100, 1); assert.deepEqual(daily.hisSpace, whole.hisSpace); assert.equal(spaceHolds(daily, HIM), spaceHolds(whole, HIM));
  let now = run(at, DAY, YEARS); const { on, pirates } = ageOf(now); now = withOrder(now, HIM, "fleet-2", { do: "go", from: "earth", to: worldsRound(pirates.base)[0].key }, { date: on, round: 1 }).world;
  assert.deepEqual(run(now, on, 90, 1).hisSpace, run(now, on, 90).hisSpace);
});

test("he never pays more than he has, and the AI is told nothing", () => {
  const poor = run(world({ money: 0, fleets: [trading()] }), DAY, YEARS); assert.ok(spaceHolds(poor, HIM) >= 0);
  const now = run(world({ fleets: [trading()] }), DAY, YEARS), { on } = ageOf(now); assert.ok(bigFirst(now, { from: DAY, to: on }).some(({ what }) => what === "pirates")); assert.doesNotMatch(spaceLine(now, HIM, { from: DAY, date: on }), /irate/);
  assert.ok(ECONOMY_DIALS.load > 0);
});

test("a Cruiser that has come to their star says what it does there, once that star is known", () => {
  const now = (found, ships = { cruiser: 1 }) => world({ fleets: [fleet(1, ships, null, worldsRound("yz-ceti")[0].key)], pirates: { since: DAY, warned: DAY, base: "yz-ceti", ...(found ? { found: DAY } : {}) } }), says = (one) => doingSaid(one, fleetsOf(one)[0], DAY);
  assert.equal(says(now(true)), "Taking the pirates' base"); assert.equal(says(now(false)), "Waiting for you"); assert.equal(says(now(true, { freighter: 1 })), "Waiting for you");
});
