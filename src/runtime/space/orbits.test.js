/*! Open Historia — the planets and the journeys, against the real ones © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { diffGameDays } from "../gameDates.js";
import { AU_KM, ENGINE_KEYS, PLANET_KEYS, journeyOf, kmBetween, nextLining, planetAt, roadOf, shipAt } from "./orbits.js";

const within = (a, b, days, what) => assert.ok(Math.abs(diffGameDays(a, b)) <= days, `${what}: ${a}, not within ${days} days of ${b}`);
const degrees = (one) => (((one.angle * 180) / Math.PI) % 360 + 360) % 360;

test("the planets stand where they really stood", () => {
  // Earth at its nearest to the Sun, 3 January 2017: 0.9833 AU. Mars opposite the Sun on 27 July 2018, 57.8 million km off at its nearest.
  assert.ok(Math.abs(planetAt("earth", "2017-01-04").r - 0.9833) < 0.0005);
  within([...Array(120)].map((_, n) => { const date = new Date(Date.UTC(2018, 5, 1 + n)).toISOString().slice(0, 10); return { date, km: kmBetween("earth", "mars", date) }; }).sort((a, b) => a.km - b.km)[0].date, "2018-07-31", 3, "Mars at its nearest");
  assert.ok(Math.abs(kmBetween("earth", "mars", "2018-07-31") / 1e6 - 57.6) < 1.5);
  // Jupiter and Saturn met in the sky on 21 December 2020: seen from the Sun, on 2 November.
  assert.ok(Math.abs(degrees(planetAt("jupiter", "2020-11-02")) - degrees(planetAt("saturn", "2020-11-02"))) < 0.6);
  // Pluto was 32.9 AU from the Sun when New Horizons went past it.
  assert.ok(Math.abs(planetAt("pluto", "2015-07-14").r - 32.9) < 0.3);
});

test("the planets line up for a rocket when ships have really been sent", () => {
  // InSight left on 5 May 2018, Perseverance on 30 July 2020, Curiosity on 26 November 2011, Venus Express on 9 November 2005.
  within(nextLining("earth", "mars", "2017-07-15"), "2018-05-12", 25, "Mars, 2018");
  within(nextLining("earth", "mars", "2019-06-01"), "2020-07-25", 25, "Mars, 2020");
  within(nextLining("earth", "mars", "2010-12-01"), "2011-11-20", 25, "Mars, 2011");
  within(nextLining("earth", "venus", "2005-05-01"), "2005-11-05", 30, "Venus, 2005");
  // Every 26 months for Mars, every 19 for Venus, every 13 for Jupiter.
  const gap = (to, from) => diffGameDays(from, nextLining("earth", to, new Date(Date.parse(`${from}T00:00:00Z`) + 40 * 864e5).toISOString().slice(0, 10)));
  const mars = nextLining("earth", "mars", "2017-07-15"), venus = nextLining("earth", "venus", "2017-07-15"), jupiter = nextLining("earth", "jupiter", "2017-07-15");
  assert.ok(Math.abs(gap("mars", mars) - 780) < 45); assert.ok(Math.abs(gap("venus", venus) - 584) < 20); assert.ok(Math.abs(gap("jupiter", jupiter) - 399) < 20);
});

test("how long a rocket takes, and that it waits for its window", () => {
  const near = { venus: [146, 8], mars: [259, 25], ceres: [472, 40], jupiter: [997, 60], saturn: [2210, 120] };
  for (const [to, [days, give]] of Object.entries(near)) assert.ok(Math.abs(journeyOf("earth", to, "rocket", "2017-07-15").days - days) < give, `${to}: ${journeyOf("earth", to, "rocket", "2017-07-15").days}`);
  const waits = journeyOf("earth", "mars", "rocket", "2017-07-15");
  assert.equal(waits.now, false); assert.equal(waits.leaves, waits.window.from);
  const open = journeyOf("earth", "mars", "rocket", waits.leaves);
  assert.equal(open.now, true); assert.equal(open.leaves, waits.leaves); assert.equal(open.arrives, waits.arrives);
  // On the last day of it, still; the day after, the next one, two years on.
  assert.equal(journeyOf("earth", "mars", "rocket", waits.window.to).now, true);
  assert.ok(diffGameDays(waits.window.to, journeyOf("earth", "mars", "rocket", waits.window.to.replace(/\d\d$/, "") + "28").leaves) > 600);
  // And home again: a crew that lands on Mars waits more than a year for the way back.
  const back = journeyOf("mars", "earth", "rocket", waits.arrives);
  assert.ok(diffGameDays(waits.arrives, back.leaves) > 300 && diffGameDays(waits.arrives, back.leaves) < 560);
});

test("each engine is as its physics has it", () => {
  const days = (to, engine) => journeyOf("earth", to, engine, "2017-07-15").days;
  for (const to of ["mars", "jupiter", "saturn", "neptune"]) { assert.ok(days(to, "nuclear") < days(to, "rocket") * 0.7); assert.ok(days(to, "fusion") < days(to, "nuclear")); }
  assert.ok(days("mars", "ion") > days("mars", "rocket"), "no quicker to a near one"); assert.ok(days("neptune", "ion") < days("neptune", "rocket") / 3, "much quicker to a far one");
  assert.ok(days("mars", "fusion") < 75 && days("pluto", "fusion") < 330);
  for (const engine of ["ion", "fusion"]) assert.equal(journeyOf("earth", "pluto", engine, "2017-07-15").now, true);
  assert.deepEqual([journeyOf("earth", "moon", "rocket", "2017-07-15").arrives, journeyOf("earth", "orbit", "rocket", "2017-07-15").arrives], ["2017-07-18", "2017-07-15"]);
  assert.equal(journeyOf("moon", "mars", "rocket", "2017-07-15"), null);
});

test("a ship leaves from where the Earth is and comes to where the planet is, whatever the engine", () => {
  for (const engine of ENGINE_KEYS) for (const to of PLANET_KEYS.filter((key) => key !== "earth")) {
    const go = journeyOf("earth", to, engine, "2017-07-15"), trip = { from: "earth", to, engine, leaves: go.leaves, arrives: go.arrives };
    const first = shipAt(trip, go.leaves), last = shipAt(trip, go.arrives), earth = planetAt("earth", go.leaves), there = planetAt(to, go.arrives);
    assert.ok(Math.hypot(first.x - earth.x, first.y - earth.y) < 1e-6, `${engine} to ${to} leaves the Earth`);
    assert.ok(Math.hypot(last.x - there.x, last.y - there.y) < 1e-6, `${engine} to ${to} comes to it`);
    // Never a jump on the way, nor through the Sun but for a fusion engine's straight line.
    const road = roadOf(trip, 200), steps = road.slice(1).map((at, n) => Math.hypot(at.x - road[n].x, at.y - road[n].y));
    assert.ok(Math.max(...steps) < there.r * 0.12 + 0.05, `${engine} to ${to}: ${Math.max(...steps)}`);
    if (engine !== "fusion") assert.ok(Math.min(...road.map((at) => Math.hypot(at.x, at.y))) > 0.25);
  }
  assert.ok(AU_KM > 149e6);
});
