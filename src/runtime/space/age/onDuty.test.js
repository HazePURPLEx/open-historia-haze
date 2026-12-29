// Who of the space police is where, and Jiro Ash.
import assert from "node:assert/strict"; import { test } from "node:test";
import { hunterAt, HUNTERS_SHIP, isKept, onDutyAt, POLICE_SHIP, shipsRound } from "./onDuty.js"; import { withKnown } from "./others.js"; import { saysAboard } from "./stationFolk.js"; import { partyRef } from "./parties.js";
const DAY = "2041-04-01", station = (id, owner) => ({ id, name: id, owner, place: "mars", since: "2040-01-01", size: "wheel", people: 900 }), world = { hisSpace: { on: DAY, age: { on: DAY, stations: [station("one", "you"), station("two", "country:France"), station("three", "country:Japan")] } } };
test("four of the police at a station, each with a name of their own, the same all year", () => {
  const { door, beat } = onDutyAt(world, station("one", "you"), DAY), all = [...door, ...beat]; assert.equal(new Set(all.map(({ name }) => name)).size, 4); assert.deepEqual(door.map(({ body }) => body), ["enforcer", "officer"]);
  assert.deepEqual(onDutyAt(world, station("one", "you"), "2041-11-30").door, door); assert.equal(saysAboard(world, station("one", "you"), door[0], DAY, 1), door[0].says[1]);
});
test("a people of their own keep their station themselves, and pirates have no police", () => {
  const met = withKnown(world, "liss", "met", DAY), theirs = station("four", partyRef("other", "liss")); assert.equal(isKept(met, theirs), false); assert.deepEqual(onDutyAt(met, theirs, DAY), { door: [], beat: [], hunter: null }); assert.deepEqual(shipsRound(met, theirs, DAY), ["golden"]);
  assert.deepEqual(shipsRound(met, station("five", ""), DAY), []);
});
test("Jiro Ash is at one station a month, with his ship, and goes from one to another", () => {
  const at = hunterAt(world, DAY), rows = world.hisSpace.age.stations; assert.ok(at); assert.equal(rows.filter((one) => onDutyAt(world, one, DAY).hunter).length, 1);
  for (const one of rows) assert.deepEqual(shipsRound(world, one, DAY), [POLICE_SHIP, one.id === at ? HUNTERS_SHIP : POLICE_SHIP]);
  assert.ok(new Set(Array.from({ length: 12 }, (_, n) => hunterAt(world, `2042-${String(n + 1).padStart(2, "0")}-05`))).size > 1); assert.equal(hunterAt({ hisSpace: {} }, DAY), "");
});
