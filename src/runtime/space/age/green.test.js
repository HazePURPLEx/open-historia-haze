/*! Open Historia — making a world green © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { monthOn, settleSpace, spaceMoved } from "../program.js";
import { colonyBy, plotsOf, priceOfDistrict, roomOf } from "./colony.js";
import { barsAfter, barsOf, BAR_TECHS, daysUntil, greenOn, lacksOf, paceOf, stageOfWorld, START, withSeaName, WORLD_STAGES } from "./green.js";
import { fuelShare } from "./fleets.js";
import { ageOf } from "./record.js";

const HIM = "Zed Smith", DAY = "2040-01-01", json = (value) => JSON.parse(JSON.stringify(value));
// `air`: how many Air works stand there, each by itself; `builders`: how many Builders have the order to make it green.
const world = ({ techs = BAR_TECHS, place = "mars", air = 4, builders = 4, bars = null } = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 1e12 } }, character: { settings: { fortuneStat: "fortune" } },
  science: { discoveries: ["Rocketry", "Reusable Rockets", "Life Support", "Living off the Land", "Fusion Engine"].map((name) => ({ name, date: "2030-01-01" })) },
  hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, age: {
    tree: { found: ["Domes", ...techs].map((name) => ({ name, on: "2035-01-01" })) }, ...(bars ? { worlds: { [place]: { bars } } } : {}),
    colonies: [{ id: "colony-1", name: "Ares", place, site: "", spot: { lng: 0, lat: 0 }, since: "2036-01-01", base: "", run: "", calling: "", own: true, people: 500, next: [], plots: [0, 7, 9, 11, 13, 15, 17].slice(0, air).map((at) => ({ at, what: "air", since: "2036-01-01", on: "2036-06-01" })) }],
    ...(builders ? { fleets: [{ id: "fleet-1", name: "First Fleet", colour: "gold", lead: "", ships: { builder: builders }, at: place, order: { do: "green", to: place }, leg: null, aboard: 0 }] } : {}),
  } },
});
const run = (from, start, end, step) => { let next = from, at = start; const told = []; let made = 0; while (at < end) { const day = addGameDays(at, Math.min(step, diffGameDays(at, end))), done = settleSpace(next, HIM, at, day); next = json(done.world); told.push(...(done.ofAge || [])); made += Math.round(((done.money?.in || 0) - (done.money?.out || 0)) * 100); at = day; } return { world: next, told, made }; };

test("Mars takes eighteen to thirty-six years with the first of it, then half, then a quarter, and about one with the last", () => {
  const years = (more, works) => { const now = world({ techs: [...BAR_TECHS, ...more], air: 0, builders: works }); return daysUntil(START.mars, paceOf(now, "mars", DAY), [100, 100, 100, 100]) / 365.25; };
  const all = [[], ["Weather Making"], ["Second Earths"], ["Worldmaker"]].map((more) => [years(more, 16), years(more, 4)]);
  for (const [n, [least, most]] of [[15, 32], [7, 16], [3.5, 8], [0.6, 1.4]].entries()) assert.ok(all[n][0] >= least && all[n][1] <= most, JSON.stringify(all));
});

test("a year in one skip, in cuts of seventeen days and day by day turns it the same way, with the same rows told on the same days", () => {
  for (const more of [["Weather Making"], ["Weather Making", "Second Earths", "At Home Anywhere"], ["Worldmaker"]]) {
    const start = world({ techs: [...BAR_TECHS, ...more], bars: [18, 50, 33, 0] }), end = addGameDays(DAY, 900), [one, some, each] = [900, 17, 1].map((step) => run(start, DAY, end, step));
    assert.deepEqual(some.world.hisSpace, one.world.hisSpace); assert.deepEqual(each.world.hisSpace, one.world.hisSpace); assert.deepEqual(each.told, one.told);
    assert.ok(one.told.some((row) => row.what === "world" && row.stage === "thin")); assert.ok(barsOf(one.world, "mars")[0] > 18);
  }
});

test("life rises only as far as air and water, and comes to the same however the days are cut", () => {
  let turn = 11; const dice = (most) => { turn = (turn * 7919 + 104729) % 1299709; return turn % most; };
  for (let n = 0; n < 200; n += 1) {
    const water = dice(60), air = dice(60), bars = [air, dice(60), water, Math.min(air, water, dice(60))], pace = [dice(90000), dice(90000), dice(90000), dice(90000)], days = 1 + dice(3000), cut = dice(days);
    const whole = barsAfter(bars, pace, days), twice = barsAfter(barsAfter(bars, pace, cut), pace, days - cut);
    assert.deepEqual(twice, whole); assert.ok(whole[3] <= Math.min(whole[0], whole[2])); assert.ok(whole.every((one, at) => one >= bars[at] && one <= 100));
    const next = WORLD_STAGES[WORLD_STAGES.indexOf(stageOfWorld(bars)) + 1], due = next ? daysUntil(bars, pace, next.needs) : Infinity;
    if (Number.isFinite(due)) { assert.equal(stageOfWorld(barsAfter(bars, pace, due)).key === stageOfWorld(bars).key, false); assert.equal(stageOfWorld(barsAfter(bars, pace, due - 1)).key, stageOfWorld(bars).key); }
  }
});

test("each bar waits for what it needs and says what, and a world too small or too hot for its own technology", () => {
  assert.deepEqual(lacksOf(world({ techs: [] }), "mars", DAY), { world: "", bars: BAR_TECHS });
  assert.deepEqual(lacksOf(world({ builders: 0 }), "mars", DAY).bars, ["", "", "builder", ""]);
  assert.deepEqual(lacksOf(world({ builders: 0, air: 0 }), "mars", DAY).bars, ["works", "works", "works", "works"]);
  assert.equal(lacksOf(world({ place: "venus" }), "venus", DAY).world, "Cool Skies"); assert.equal(lacksOf(world({ place: "moon" }), "moon", DAY).world, "Roofed Worlds");
  assert.deepEqual(paceOf(world({ place: "moon" }), "moon", DAY), [0, 0, 0, 0]); assert.ok(paceOf(world({ place: "moon", techs: [...BAR_TECHS, "Moved Worlds"] }), "moon", DAY)[0] > 0);
  const still = run(world({ techs: [] }), DAY, addGameDays(DAY, 400), 400); assert.deepEqual(ageOf(still.world).worlds, {});
});

test("each stage gives what it says to a colony there", () => {
  const at = (bars, more = []) => { const now = world({ bars, techs: [...BAR_TECHS, ...more] }), own = colonyBy(now, "colony-1"); return { price: priceOfDistrict(now, own, "farm", DAY), room: roomOf(now, own, DAY) }; };
  const [dead, thin, , green, earth] = WORLD_STAGES.map(({ needs }) => at(needs.map((one, n) => Math.max(one, START.mars[n]))));
  assert.equal(Math.round((thin.price / dead.price) * 100), 75); assert.equal(green.room, dead.room * 2); assert.equal(earth.room, dead.room * 10);
  assert.equal(at(WORLD_STAGES[3].needs, ["At Home Anywhere"]).room, dead.room * 10);
  const own = { ...colonyBy(world(), "colony-1"), people: 6e4 }, undomed = world({ bars: WORLD_STAGES[4].needs }); undomed.hisSpace.age.tree.found = undomed.hisSpace.age.tree.found.filter((one) => one.name !== "Domes"); assert.equal(plotsOf(undomed, own, DAY), 37);
});

test("he names the sea once there is one, and it is told in the history of changes", () => {
  assert.ok(withSeaName(world(), "mars", "Lorraine", { date: DAY }).problem);
  const start = world({ bars: WORLD_STAGES[2].needs }), { world: now } = withSeaName(start, "mars", "  Lorraine ", { date: DAY });
  assert.equal(greenOn(now, "mars", DAY).sea, "Lorraine"); assert.deepEqual(spaceMoved(start.hisSpace, now.hisSpace), ["The sea on Mars is called Lorraine"]);
  assert.equal(greenOn(run(now, DAY, addGameDays(DAY, 30), 30).world, "mars", addGameDays(DAY, 30)).sea, "Lorraine");
});

test("what the page says of the next stage is the day it comes", () => {
  const start = world({ bars: [30, 50, 30, 0] }), seen = greenOn(start, "mars", DAY), done = run(start, DAY, addGameDays(seen.on, 1), 5000);
  assert.equal(seen.next.key, "rain"); assert.equal(done.told.find((row) => row.stage === "rain")?.on, seen.on); assert.equal(greenOn(done.world, "mars", seen.on).first.rain, seen.on);
});

test("a fleet costs less to run where a colony at either end of its order has Water, up to a third", () => {
  const start = world(), own = start.hisSpace.age.colonies[0], fleet = start.hisSpace.age.fleets[0], water = (many) => ({ ...start, hisSpace: { ...start.hisSpace, age: { ...start.hisSpace.age, colonies: [{ ...own, plots: [0, 7, 9, 11, 13].slice(0, many).map((at) => ({ at, what: "water", since: "2036-01-01", on: "2036-06-01" })) }] } } });
  assert.equal(fuelShare(water(0), fleet, DAY), 1); assert.equal(fuelShare(water(1), fleet, DAY), 0.9); assert.equal(fuelShare(water(5), fleet, DAY), 2 / 3); assert.equal(fuelShare(water(5), { ...fleet, order: { do: "go", to: "moon" } }, DAY), 1);
  assert.equal(monthOn(water(1), DAY).find((row) => row.fleet === "fleet-1").amount / monthOn(water(0), DAY).find((row) => row.fleet === "fleet-1").amount, 0.9);
});
