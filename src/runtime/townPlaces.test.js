import assert from "node:assert/strict";
import { barValue } from "./yourStats.js";
import { plannedSessions, weeklyTrains } from "./schedule.js";
import test from "node:test";
import { purseOf } from "./character.js";
import { earthNow, withHimBack } from "./goOnEarth.js";
import { lifeOnMap, placeFinder } from "./lifeOnMap.js";
import { undoRecordChange, withRecordChange } from "./recordChanges.js";
import { normalizeSchedule, skipScheduleBlock, waitingPlansBlock, whereaboutsBlock } from "./schedule.js";
import { amountOf } from "./taking.js";
import { kindOfPlace } from "./placeKinds.js";
import { drinksToday, isThere, placeSaid, thereOf, trainedToday, weeklyAt, withDrink, withHimAt, withoutWeekly, withPlanThere, withTraining, withWeekly } from "./townPlaces.js";

const DAY = "2016-04-07", NEXT = "2016-04-08", PLAYER = "Robin Vale", PUB = { name: "Cock Tavern", lng: -0.0561, lat: 51.5449 }, WHERE = "Cock Tavern, London";
const bank = (fortune) => ({ name: PLAYER, home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", prefix: "£" }], values: { fortune } });
const world = (more = {}) => ({ person: bank(100), character: { cash: 10, settings: { fortuneStat: "fortune" }, places: [{ id: "place-1", name: "The old room", near: "London", lat: 51.5, lng: -0.1 }] }, schedule: { settings: { home: "London" } }, ...more });
const find = (of) => placeFinder({ entries: [{ name: "London", aliases: ["london"], lng: -0.1276, lat: 51.5072, weight: 1 }], remembered: of.character.places });

test("what a place is goes by the map's own fields, and its name never counts", () => {
  assert.deepEqual(kindOfPlace({ class: "beer", subclass: "pub", name: "The Bank" }), { kind: "bar", one: "Pub" });
  assert.deepEqual(kindOfPlace({ class: "bar", subclass: "nightclub" }), { kind: "out", one: "Nightclub" });
  assert.equal(kindOfPlace({ class: "bank", subclass: "bank" }).kind, "bank");
  assert.equal(kindOfPlace({ class: "lodging", subclass: "hostel" }).kind, "hotel");
  assert.equal(kindOfPlace({ class: "swimming_pool", subclass: "swimming_pool" }).one, "Pool");
  assert.equal(kindOfPlace({ class: "grocery", subclass: "supermarket" }).kind, "shop");
  for (const none of [{ class: "atm", subclass: "atm" }, { class: "shop", subclass: "beauty" }, { class: "hospital", subclass: "clinic" }, {}]) assert.equal(kindOfPlace(none), null);
});

test("he is at the place itself for the day, and home again the next", () => {
  const { world: gone, on } = withHimAt(world(), PUB, { town: "London" }, { date: DAY });
  assert.equal(on, DAY);
  assert.deepEqual(earthNow(gone, DAY), { where: WHERE, went: true, until: DAY });
  assert.equal(earthNow(gone, NEXT).where, "London");
  assert.ok(isThere(gone, PUB, "London", DAY));
  assert.ok(!isThere(gone, { ...PUB, lng: -0.2 }, "London", DAY), "another of the same name in the same town is another place");
  assert.ok(!isThere(gone, PUB, "London", NEXT));
  // Of all the places of the town at once: his week is read once, not once for each of them.
  let read = 0;
  const watched = new Proxy(gone, { get: (target, key) => { if (key === "schedule") read += 1; return target[key]; } }), many = Array.from({ length: 500 }, (_, index) => ({ ...PUB, name: `Other ${index}` }));
  assert.equal(thereOf(watched, [...many, PUB], "London", DAY), PUB);
  const once = read; read = 0;
  isThere(watched, PUB, "London", DAY);
  assert.equal(once, read);
  const { him } = lifeOnMap(gone, DAY, find(gone));
  assert.deepEqual([him.lng, him.lat, him.where], [PUB.lng, PUB.lat, WHERE]);
  assert.match(whereaboutsBlock(gone, DAY), /Cock Tavern, London/);
  assert.equal(earthNow(withHimBack(gone).world, DAY).where, "London");
});

test("one pin follows him from place to place, and his own stay", () => {
  const one = withHimAt(world(), PUB, { town: "London" }, { date: DAY }).world, two = withHimAt(one, { name: "Barclays", lng: -0.05, lat: 51.546 }, { town: "London" }, { date: DAY }).world;
  assert.deepEqual(two.character.places.map(({ name }) => name).sort(), ["Barclays, London", "The old room"]);
  const long = withHimAt(world(), PUB, { town: "London", stay: "30" }, { date: DAY }).world;
  assert.equal(earthNow(long, DAY).until, "2016-05-06");
});

test("a drink is paid for and drunk, and stands in his week as done", () => {
  let now = world();
  for (let n = 0; n < 3; n += 1) now = withDrink(now, PLAYER, WHERE, { date: DAY }).world;
  assert.equal(purseOf(now, PLAYER).bank, 82);
  assert.equal(purseOf(now, PLAYER).cash, 10);
  assert.equal(drinksToday(now, DAY), 3);
  assert.deepEqual(normalizeSchedule(now.schedule).plans.map(({ what, where, status, date }) => [what, where, status, date]), [["3 drinks", WHERE, "done", DAY]]);
  // (Nobody is told to play it out once more, nor charges him for it again.)
  assert.doesNotMatch(skipScheduleBlock(now, DAY, "2016-04-14"), /drink/i);
  assert.doesNotMatch(waitingPlansBlock(now, DAY), /drink/i);
});
test("with too little in the bank it is paid in cash, and with neither it isn't poured", () => {
  const poor = world({ person: bank(2) }), cash = withDrink(poor, PLAYER, WHERE, { date: DAY });
  assert.deepEqual([purseOf(cash.world, PLAYER).bank, purseOf(cash.world, PLAYER).cash], [2, 4]);
  const none = withDrink(cash.world, PLAYER, WHERE, { date: DAY });
  assert.ok(none.problem); assert.equal(none.world, cash.world); assert.equal(amountOf(none.world, "", "drink", DAY), 1);
});
test("what a drink costs is the scenario's to say", () => {
  const free = withDrink(world({ builtInRules: { "n-drink": "" } }), PLAYER, WHERE, { date: DAY });
  assert.equal(free.problem, undefined); assert.equal(purseOf(free.world, PLAYER).bank, 100); assert.equal(drinksToday(free.world, DAY), 1);
});

test("a plan at a place goes in his week, and is told as every plan is", () => {
  const { world: next } = withPlanThere(world(), WHERE, { kind: "social", what: "Drinks", day: DAY, part: "evening", who: "Priya Nair" });
  assert.match(skipScheduleBlock(next, DAY, "2016-04-14"), /Drinks at Cock Tavern, London with Priya Nair/);
  assert.ok(withPlanThere(world(), WHERE, { what: " ", day: DAY }).problem);
  assert.ok(withPlanThere(world(), WHERE, { what: "Drinks", day: "" }).problem);
  const gym = placeSaid({ name: "London Fields Lido" }, "London"), trains = withPlanThere(world(), gym, { kind: "training", what: "Training", day: DAY }).world;
});

test("going there and drinking can be taken back from the history of changes", () => {
  const start = world(), stamp = { source: "You (The map)", date: DAY, round: 1, player: PLAYER };
  const there = withRecordChange(start, withHimAt(start, PUB, { town: "London" }, { date: DAY }).world, { ...stamp, id: "one" });
  const drunk = withRecordChange(there, withDrink(there, PLAYER, WHERE, { date: DAY }).world, { ...stamp, id: "two" });
  const back = undoRecordChange(drunk, "two").world;
  assert.equal(purseOf(back, PLAYER).bank, 100); assert.equal(drinksToday(back, DAY), 0); assert.ok(isThere(back, PUB, "London", DAY));
  assert.equal(earthNow(undoRecordChange(back, "one").world, DAY).where, "London");
});
test("training at the gym counts there and then, once a day, and no skip counts it again", () => {
  const gym = "Iron House, London", person = { home: "London", yours: {}, stats: [{ key: "fitness", label: "Fitness", kind: "index", max: 100 }], values: { fitness: 20 } }, before = world({ person });
  const done = withTraining(before, gym, { date: DAY });
  assert.ok(Math.abs(barValue(done.world, "fitness") - barValue(before, "fitness") - 1.3) < 0.2, String(barValue(done.world, "fitness")));
  assert.ok(trainedToday(done.world, DAY)); assert.equal(withTraining(done.world, gym, { date: DAY }).problem, "You have trained today.");
  assert.deepEqual(plannedSessions(done.world, done.world), []);
});
test("training there every week is a routine of his, changed and stopped from there", () => {
  const gym = "Iron House, London", on = withWeekly(world(), gym, { days: 3, date: DAY }).world;
  assert.equal(weeklyAt(on, gym).every, "Mon, Wed, Fri"); assert.equal(weeklyTrains(on, weeklyAt(on, gym)), "fitness");
  const more = withWeekly(on, gym, { days: 7, date: DAY }).world;
  assert.equal(normalizeSchedule(more.schedule).entries.length, 1); assert.equal(weeklyAt(more, gym).every, "daily"); assert.equal(weeklyAt(withoutWeekly(more, gym).world, gym), null);
});
