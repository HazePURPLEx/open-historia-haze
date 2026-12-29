// Whose is what among the great peoples.
import assert from "node:assert/strict"; import { test } from "node:test";
import { asFolk, folkOf, looksOf, OWNERS, shipOf, speakerOf, withRace } from "./races.js";
import { withKnown } from "./others.js"; import { stationsOn } from "./stations.js"; import { homeOf } from "./homes.js"; import { folkAboard, saysAboard } from "./stationFolk.js";

const DAY = "2036-04-01", met = () => withKnown({ hisSpace: { on: DAY } }, "liss", "met", DAY);
test("the station of the Liss stands at their home from the day he has met them, once", () => {
  assert.equal(OWNERS["celestial-ring"], "liss"); const world = withRace(met(), "liss", DAY), all = stationsOn(world, DAY, { place: homeOf("liss") }); assert.deepEqual(all.map(({ name, size, look, owner }) => [name, size, look, owner]), [["Celestial Ring", "wheel", "pearl", "other:liss"]]); assert.equal(withRace(world, "liss", DAY), world);
});
test("who is about in their street is of their people, each with a name of their own, the same every time", () => {
  const world = met(), one = { id: "theirs", owner: "other:liss" }, folk = folkAboard(one, DAY, ["bar", "market"]), names = folkOf("other:liss");
  assert.ok(folk.length > 4); assert.equal(new Set(folk.map(({ name }) => name)).size, folk.length); assert.deepEqual(folk, folkAboard(one, DAY, ["bar", "market"]));
  for (const row of folk) { assert.equal(row.race, "liss"); assert.ok(names[row.drawn].includes(row.name)); assert.ok(row.age >= 21); assert.ok(names.says.concat("x").length && typeof saysAboard(world, one, row, DAY) === "string"); }
});
test("everybody else's street stays as it was", () => { assert.equal(folkOf("you"), null); assert.equal(folkOf("country:France"), null); assert.equal(folkAboard({ id: "a", owner: "you" }, DAY, []).some((one) => one.race), false); });
test("each thing has one owner, and more people than names keep their own", () => { for (const of of Object.values(OWNERS)) assert.equal(typeof of, "string"); assert.equal(speakerOf("liss").name, "Ilvane"); assert.equal(speakerOf("hurn").name, "Drovhan"); assert.equal(speakerOf("orrukai").name, "The captain"); assert.equal(speakerOf("nobody"), null); const rows = Array.from({ length: 20 }, (_, n) => ({ name: `Ann ${n}`, drawn: "her" })); assert.equal(new Set(asFolk(folkOf("other:liss"), rows).map(({ name }) => name)).size, 20); });
test("a people's own ship goes round what is theirs and fights for them, and nobody else's does", () => { assert.equal(shipOf("other:liss"), "golden"); assert.deepEqual(looksOf("other:liss"), { cruiser: "golden" }); for (const who of ["you", "country:France", "other:nobody", undefined]) { assert.equal(shipOf(who), ""); assert.deepEqual(looksOf(who), {}); } });

test("the Kessari's station stands over their home from the day he has met them: traders under their own names, and two with places of their own in the first street", () => {
  const owner = "other:kessari", station = { id: "race-bazaar", size: "wheel", owner, people: 1900 }, does = ["bar", "market", "mend", "bed"], all = folkAboard(station, "2041-01-02", does), [last, carrier] = all.slice(-2);
  assert.equal(last.name, "Gorzhun"); assert.equal(last.body, "gorzhun"); assert.equal(carrier.body, "kessari-water-carrier"); assert.ok(all.slice(0, -2).every(({ body, drawn, race, name }) => body === "kessari-trader" && drawn === "her" && race === "found" && name)); assert.equal(new Set(all.map(({ name }) => name)).size, all.length);
  assert.equal(folkAboard(station, "2041-01-02", does, 1).some(({ stands }) => stands), false); assert.match(saysAboard({}, station, last, "2041-01-02"), /lamp/);
});
