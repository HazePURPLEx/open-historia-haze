// The testing scenario, as it lies in scenarios/: Dev mode on, a ship of his own, everybody met, and a way to each of them. (scripts/scenarios/testing-mode.mjs makes it.)
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import JSZip from "jszip";
import { devModeOn } from "../../src/runtime/devMode.js";
import { cityBy } from "../../src/runtime/space/age/greatCities.js";
import { GREAT_HOMES, homeOf, homeWorldOf, homeWorlds } from "../../src/runtime/space/age/homes.js";
import { himOn } from "../../src/runtime/space/age/him.js";
import { hasMet, POWERS } from "../../src/runtime/space/age/others.js";
import { peoples, youngId } from "../../src/runtime/space/age/peoples.js";
import { flownShip, wayToFly, withLanding, withOwnTrip } from "../../src/runtime/space/age/pilot.js";
import { ageOf } from "../../src/runtime/space/age/record.js";
import { settleAge } from "../../src/runtime/space/age/settle.js";
import { letsIn } from "../../src/runtime/space/age/stations.js";

const read = async (file) => JSON.parse(await (await JSZip.loadAsync(fs.readFileSync(new URL(`../../scenarios/${file}`, import.meta.url)))).file("scenario.json").async("string"));
const pack = await read("Fate-1.2-Testing-Mode-Scenario.zip"), was = await read("Fate-Rise-to-Power-1.2-Scenario.zip");
const { world } = pack.data, DATE = pack.data.game.startDate, when = { date: DATE, round: 1 }, EVERYBODY = [...Object.keys(POWERS), ...peoples().map(youngId)];

test("it is Rise to Power 1.2 but for Dev mode and what is up there", () => {
  const { devMode: _dev, hisSpace, ...rest } = world, { hisSpace: before, ...old } = was.data.world;
  assert.deepEqual(rest, old);
  assert.deepEqual(hisSpace.age.vault, before.age.vault);
  assert.deepEqual({ ...pack.data, world: null }, { ...was.data, world: null });
  assert.notEqual(pack.scenario.id, was.scenario.id);
});

test("Dev mode is on, his ship is at the Earth, and everybody is met", () => {
  assert.equal(devModeOn(world), true);
  assert.equal(flownShip(world).kind, "orionis");
  assert.equal(himOn(world, DATE), null);
  assert.equal(EVERYBODY.length, 42);
  for (const id of EVERYBODY) assert.ok(hasMet(world, id, DATE), id);
});

test("he gets to every home world the same day, is let in at its station and city, and nobody is met a second time", () => {
  for (const place of homeWorlds()) {
    assert.ok(homeWorldOf(world, place, DATE), place);
    assert.equal(wayToFly(world, place, DATE).arrives, DATE, place);
    const trip = withOwnTrip(world, place, when);
    assert.equal(trip.problem, undefined, place);
    assert.equal(trip.due, DATE, place);
    assert.deepEqual(ageOf(trip.world).told.filter(({ what }) => ["visit", "sign", "young"].includes(what)), [], place);
    const down = withLanding(trip.world, place, when); assert.equal(down.problem, undefined, place);
    const people = GREAT_HOMES[place]?.people;
    if (people && homeOf(people) === place && !["liss", "thrum"].includes(people)) assert.equal(cityBy(down.world, place, DATE)?.people, people);
  }
  assert.deepEqual(ageOf(world).stations.map(({ id }) => letsIn(world, id, DATE).in).filter((one) => !one), []);
});

test("a year goes by, and nobody of them comes to him as if for the first time", () => {
  const { world: after } = settleAge(world, "Alex Carter", DATE, "2017-01-01"), age = ageOf(after);
  assert.ok(age.powers, "the great peoples live by themselves from the first day");
  assert.deepEqual(age.told.filter(({ what }) => ["visit", "sign", "relic"].includes(what)), []);
  assert.equal(Object.keys(age.others).length, EVERYBODY.length);
});
