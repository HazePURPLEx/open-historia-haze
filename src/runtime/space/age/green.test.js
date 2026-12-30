/*! Open Historia — making a world green © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { monthOn, settleSpace, spaceMoved } from "../program.js";
import { colonyBy, plotsOf, priceOfDistrict, roomOf } from "./colony.js";
import { barsAfter, barsOf, BAR_TECHS, canGreen, daysUntil, giftsAt, greenOn, lacksOf, paceOf, stageOfWorld, START, withSeaName, WORLD_STAGES } from "./green.js";
import { GREEN_DIALS } from "./dials.js";
import { barsAt } from "./lines.js";
import { burnersOf, fuelShare, withOrder } from "./fleets.js";
import { ageOf } from "./record.js";

const HIM = "Zed Smith", DAY = "2040-01-01", json = (value) => JSON.parse(JSON.stringify(value));
// `air`: how many Air works stand there, each by itself; `builders`: how many Builders have the order to make it green.
const world = ({ techs = BAR_TECHS, place = "mars", air = 4, builders = 4, bars = null } = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 1e12 } }, character: { settings: { fortuneStat: "fortune" } },
  science: { discoveries: ["Rocketry", "Reusable Rockets", "Life Support", "Living off the Land", "Fusion Engine"].map((name) => ({ name, date: "2030-01-01" })) },
  hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, age: { credits: 1e12 / 1000,
    tree: { found: ["Domes", ...techs].map((name) => ({ name, on: "2035-01-01" })) }, ...(bars ? { worlds: { [place]: { bars } } } : {}),
    colonies: [{ id: "colony-1", name: "Ares", place, site: "", spot: { lng: 0, lat: 0 }, since: "2036-01-01", base: "", calling: "", people: 500, next: [], plots: [0, 7, 9, 11, 13, 15, 17].slice(0, air).map((at) => ({ at, what: "air", since: "2036-01-01", on: "2036-06-01" })) }],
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

test("each bar waits for what it needs and says what, and Venus for its own technology", () => {
  assert.deepEqual(lacksOf(world({ techs: [] }), "mars", DAY), { world: "", bars: BAR_TECHS });
  assert.deepEqual(lacksOf(world({ builders: 0 }), "mars", DAY).bars, ["", "", "builder", ""]);
  assert.deepEqual(lacksOf(world({ builders: 0, air: 0 }), "mars", DAY).bars, ["works", "works", "works", "works"]);
  assert.equal(lacksOf(world({ place: "venus" }), "venus", DAY).world, "Cool Skies"); assert.equal(lacksOf(world({ place: "venus", techs: [...BAR_TECHS, "Cool Skies"] }), "venus", DAY).world, "");
  const still = run(world({ techs: [] }), DAY, addGameDays(DAY, 400), 400); assert.deepEqual(ageOf(still.world).worlds, {});
});

test("each stage gives what it says to a colony there", () => {
  const at = (bars, more = []) => { const now = world({ bars, techs: [...BAR_TECHS, ...more] }), own = colonyBy(now, "colony-1"); return { price: priceOfDistrict(now, own, "farm", DAY), room: roomOf(now, own, DAY) }; };
  const [dead, thin, , green, earth] = WORLD_STAGES.map(({ needs }) => at(needs.map((one, n) => Math.max(one, START.mars[n]))));
  assert.equal(Math.round((thin.price / dead.price) * 100), 75); assert.equal(green.room, dead.room * 2); assert.equal(earth.room, dead.room * 10);
  assert.equal(at(WORLD_STAGES[3].needs, ["At Home Anywhere"]).room, dead.room * 10);
  const own = { ...colonyBy(world(), "colony-1"), people: 6e4 }, undomed = world({ bars: WORLD_STAGES[4].needs }); undomed.hisSpace.age.tree.found = undomed.hisSpace.age.tree.found.filter((one) => one.name !== "Domes"); assert.equal(plotsOf(undomed, own, DAY), 28);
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
  // (Its Builders have finished the world and it waits there: it fills up at that colony as before, and at one that isn't finished it has nothing to do.)
  const over = water(1), idle = { ...fleet, order: null, at: "mars" }; assert.equal(fuelShare(over, idle, DAY), 1); assert.equal(fuelShare({ ...over, hisSpace: { ...over.hisSpace, age: { ...over.hisSpace.age, worlds: { mars: { bars: [100, 100, 100, 100] } } } } }, idle, DAY), 0.9);
  assert.equal(monthOn(water(1), DAY).find((row) => row.fleet === "fleet-1").amount / monthOn(water(0), DAY).find((row) => row.fleet === "fleet-1").amount, 0.9);
});

test("only a world with soil or a thick sky can be made green, one begun in an older game goes on, and a roof gives the others room", () => {
  assert.deepEqual(["mars", "venus", "moon", "mercury", "ceres", "saturn", "pluto", "orbit", "earth"].filter((place) => canGreen(place)), ["mars", "venus"]);
  const moon = world({ place: "moon" }); assert.deepEqual(paceOf(moon, "moon", DAY), [0, 0, 0, 0]); assert.match(withOrder(moon, HIM, "fleet-1", { do: "green", to: "moon" }, { date: DAY }).problem, /can't be made green/);
  const older = world({ place: "moon", bars: [30, 50, 10, 0] }); assert.ok(canGreen("moon", older) && paceOf(older, "moon", DAY)[0] > 0); assert.ok(barsOf(run(older, DAY, addGameDays(DAY, 400), 400).world, "moon")[0] > 30);
  assert.equal(giftsAt(moon, "moon", DAY).room, 1); assert.equal(giftsAt(world({ place: "moon", techs: ["Roofed Worlds"] }), "moon", DAY).room, GREEN_DIALS.roofed); assert.equal(giftsAt(world({ techs: ["Roofed Worlds"] }), "mars", DAY).room, 1);
});

test("each bar takes its line, and waits without it: power on that world, the rest from its star, after what people live on", () => {
  const now = world(), { takes, shares, pace } = greenOn(now, "mars", DAY); assert.ok(takes[0] > 0 && takes[1] === takes[0]); assert.ok(Math.abs((takes[0] * 12) / GREEN_DIALS.takes - pace[1]) < 0.01);
  assert.ok(shares[0] >= 0.5 && shares[0] < 1, "Builders have power of their own"); assert.ok(pace[0] < pace[1]); assert.equal(barsAt(now, "mars", DAY).find(({ key }) => key === "building").need > barsAt(now, "colony-1", DAY).find(({ key }) => key === "building").need, true);
  const poor = JSON.parse(JSON.stringify(now)); poor.hisSpace.age.credits = 0; const after = run(poor, DAY, addGameDays(DAY, 100), 100).world, stuck = greenOn(after, "mars", addGameDays(DAY, 100)); assert.equal(stuck.pace[1], 0); assert.ok(stuck.pace[0] > 0, "power is not bought"); assert.equal(ageOf(after).goods.sun.slow.building, 100); assert.ok(!(ageOf(after).goods.sun.short?.building > 0), "his people have their year in store");
  const bill = monthOn(run(now, DAY, addGameDays(DAY, 40), 40).world, addGameDays(DAY, 40)).find((row) => row.key === "green:mars"); assert.ok(bill?.amount < 0); assert.match(bill.name, /Mars/);
});

test("a world put into a better orbit warms ten times quicker, for no metal", () => {
  const now = greenOn(world({ techs: [...BAR_TECHS, "Moved Worlds"] }), "mars", DAY), was = greenOn(world(), "mars", DAY); assert.ok(Math.abs(now.pace[1] / was.pace[1] - GREEN_DIALS.moved) < 0.01); assert.equal(now.takes[1], 0); assert.equal(now.shares[1], 1);
});
test("once all four bars are full the Builders have done their work: he is told once, they burn no more fuel and wait, and no other is sent", () => {
  const start = world({ bars: [100, 100, 99.99, 100] }), end = addGameDays(DAY, 400), once = run(start, DAY, end, 5000), days = run(start, DAY, end, 1), rows = once.told.filter(({ what }) => what === "finished");
  assert.deepEqual(rows.map(({ says }) => says), ["Mars is finished: First Fleet waits there for your next order"]); assert.deepEqual(days.world.hisSpace, once.world.hisSpace);
  const [fleet] = ageOf(once.world).fleets; assert.equal(fleet.order, undefined); assert.equal(fleet.at, "mars"); assert.ok(burnersOf(start).length === 1 && !burnersOf(once.world).length);
  // One that was finished before is told of the day after, and never again.
  const late = run(world({ bars: [100, 100, 100, 100] }), DAY, end, 5000); assert.deepEqual(late.told.filter(({ what }) => what === "finished").map(({ on }) => on), [addGameDays(DAY, 1)]);
  assert.match(withOrder(late.world, HIM, "fleet-1", { do: "green", to: "mars" }, { date: end }).problem, /Mars is finished/);
  // One that is still on its way there goes on to it, and waits there.
  const far = world({ bars: [100, 100, 100, 100] }); far.hisSpace.age.fleets.push({ id: "fleet-2", name: "Second Fleet", ships: { builder: 1 }, at: "earth", order: { do: "green", to: "mars" }, leg: { from: "earth", to: "mars", left: "2039-12-01", due: "2040-03-01", engine: "fusion" } });
  const both = run(far, DAY, end, 5000); assert.ok(both.told.some(({ says }) => says === "Mars is finished: First Fleet and Second Fleet wait there for your next order")); assert.equal(ageOf(both.world).fleets[1].at, "mars");
});
