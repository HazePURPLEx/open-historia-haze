// The cities of the great peoples: who may walk in, who is about, and where they stand.
import assert from "node:assert/strict"; import { test } from "node:test";
import { placed, STREETS } from "../../../Game/Space/cities/streets.js";
import { groundOf as brass } from "../../../Game/Space/walk/brass/plan.js"; import { groundOf as deep } from "../../../Game/Space/walk/deep/plan.js"; import { groundOf as bough } from "../../../Game/Space/walk/bough/plan.js"; import { groundOf as dusk } from "../../../Game/Space/walk/dusk/plan.js";
import { cityBy, cityOn, folkInCity, saysInCity } from "./greatCities.js"; import { GREAT_HOMES, homeOf } from "./homes.js"; import { withKnown } from "./others.js";

const DAY = "2041-01-02", met = (id) => withKnown({ hisSpace: { on: DAY } }, id, "met", DAY);
test("a people's city is there from the day he has met them, on their own world only", () => {
  for (const id of Object.keys(STREETS)) { const place = homeOf(id); assert.equal(GREAT_HOMES[place].people, id); assert.equal(cityOn({ hisSpace: { on: DAY } }, place, DAY), null); assert.equal(cityOn(met(id), place, DAY).people, id); assert.equal(cityOn(met(id), place, "2041-01-01"), null); }
  assert.equal(cityOn(met("liss"), homeOf("liss"), DAY), null); assert.equal(cityOn(met("kessari"), "mars", DAY), null);
});
test("he can walk in only while he is on that world", () => { assert.equal(cityBy(met("kessari"), homeOf("kessari"), DAY), null); });
test("those who are about are of that people, each with a name of their own, and say something else each time", () => {
  for (const id of Object.keys(STREETS)) { const folk = folkInCity(id, DAY); assert.ok(folk.length >= 20, `${id}: ${folk.length}`); assert.equal(new Set(folk.map(({ name }) => name)).size, folk.length); assert.deepEqual(folk, folkInCity(id, DAY)); for (const one of folk) { assert.equal(one.race, "found"); assert.ok(one.body); assert.ok(one.age >= 21); assert.notEqual(saysInCity(id, one, 0), saysInCity(id, one, 1)); } }
});
test("he comes in, and they begin, on level ground", () => { for (const [id, ground] of [["kessari", brass], ["naiun", deep], ["velune", dusk], ["green", bough]]) for (const { x, z } of [STREETS[id].from, ...placed(folkInCity(id, DAY), STREETS[id])]) assert.equal(ground(x, z), 0, `${id} at ${x}, ${z}`); });
test("nobody begins inside somebody else", () => { for (const id of Object.keys(STREETS)) { const all = [STREETS[id].from, ...placed(folkInCity(id, DAY), STREETS[id])]; for (const [n, a] of all.entries()) for (const b of all.slice(n + 1)) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 1.2, `${id}: ${a.x}, ${a.z}`); } });
