// Whose is what among the great peoples.
import assert from "node:assert/strict"; import { test } from "node:test";
import { asFolk, folkOf, looksOf, OWNERS, shipOf, speakerOf, withRace } from "./races.js";
import { withKnown } from "./others.js"; import { ageOf } from "./record.js"; import { letsIn, stationsOn } from "./stations.js"; import { homeOf } from "./homes.js"; import { folkAboard, saysAboard } from "./stationFolk.js";

const DAY = "2036-04-01", met = () => withKnown({ hisSpace: { on: DAY } }, "liss", "met", DAY);
test("a people's station stands at their home from the day he has met them, once, and lets him in", () => {
  const before = { hisSpace: { on: DAY } }; assert.equal(withRace(before, "liss", DAY), before); const world = withRace(met(), "liss", DAY), [one, ...more] = stationsOn(world, DAY, { place: homeOf("liss") });
  assert.equal(more.length, 0); assert.equal(one.owner, "other:liss"); assert.equal(one.name, "Celestial Ring"); assert.equal(withRace(world, "liss", DAY), world); assert.equal(letsIn(world, one.id, DAY).in, true); assert.equal(ageOf(world).stations.length, 1);
});
test("who is about in their street is of their people, each with a name of their own, the same every time", () => {
  const world = withRace(met(), "liss", DAY), [one] = stationsOn(world, DAY), folk = folkAboard(one, DAY, ["bar", "market"]), names = folkOf("other:liss");
  assert.ok(folk.length > 4); assert.equal(new Set(folk.map(({ name }) => name)).size, folk.length); assert.deepEqual(folk, folkAboard(one, DAY, ["bar", "market"]));
  for (const row of folk) { assert.equal(row.race, "liss"); assert.ok(names[row.drawn].includes(row.name)); assert.ok(row.age >= 21); assert.ok(names.says.concat("x").length && typeof saysAboard(world, one, row, DAY) === "string"); }
});
test("everybody else's street stays as it was", () => { assert.equal(folkOf("you"), null); assert.equal(folkOf("country:France"), null); assert.equal(folkAboard({ id: "a", owner: "you" }, DAY, []).some((one) => one.race), false); });
test("each thing has one owner, and more people than names keep their own", () => { for (const of of Object.values(OWNERS)) assert.equal(typeof of, "string"); assert.equal(speakerOf("liss").name, "Ilvane"); assert.equal(speakerOf("hurn").name, "Drovhan"); assert.equal(speakerOf("ordin"), null); const rows = Array.from({ length: 20 }, (_, n) => ({ name: `Ann ${n}`, drawn: "her" })); assert.equal(new Set(asFolk(folkOf("other:liss"), rows).map(({ name }) => name)).size, 20); });
test("a people's own ship goes round what is theirs and fights for them, and nobody else's does", () => { assert.equal(shipOf("other:liss"), "golden"); assert.deepEqual(looksOf("other:liss"), { cruiser: "golden" }); for (const who of ["you", "country:France", "other:nobody", undefined]) { assert.equal(shipOf(who), ""); assert.deepEqual(looksOf(who), {}); } });
