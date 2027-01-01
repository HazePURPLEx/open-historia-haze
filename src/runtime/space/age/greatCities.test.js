// The cities of the great peoples: who may walk in, who is about, and where they stand.
import assert from "node:assert/strict"; import { test } from "node:test";
import { placed, STREETS } from "../../../Game/Space/cities/streets.js";
import { groundOf as brass } from "../../../Game/Space/walk/brass/plan.js"; import { groundOf as deep } from "../../../Game/Space/walk/deep/plan.js"; import { groundOf as bough } from "../../../Game/Space/walk/bough/plan.js"; import { groundOf as dusk } from "../../../Game/Space/walk/dusk/plan.js";
import { cityBy, cityOn, cityWord, folkInCity, saysInCity } from "./greatCities.js"; import { GREAT_HOMES, homeOf, homesRound } from "./homes.js"; import { withKnown } from "./others.js"; import { withRule } from "./rule.js";

const DAY = "2041-01-02", met = (id) => withKnown({ hisSpace: { on: DAY } }, id, "met", DAY);
test("a people's city is there from the day he has met them, on their own world only", () => {
  for (const id of Object.keys(STREETS)) { const place = homeOf(id); assert.equal(GREAT_HOMES[place].people, id); assert.equal(cityOn({ hisSpace: { on: DAY } }, place, DAY), null); assert.equal(cityOn(met(id), place, DAY).people, id); assert.equal(cityOn(met(id), place, "2041-01-01"), null); }
  assert.equal(cityOn(met("liss"), homeOf("liss"), DAY), null); assert.equal(cityOn(met("kessari"), "mars", DAY), null);
});
test("as he lands on a people's world he is told of their city, or that he hasn't met them", () => {
  const none = { hisSpace: { on: DAY } }, velune = homeOf("velune"), liss = homeOf("liss");
  assert.match(cityWord(met("velune"), velune, DAY), /^The town of the Velune is here\./); assert.match(cityWord(none, velune, DAY), /haven't met them yet\. Once you have/); assert.match(cityWord(none, liss, DAY), /haven't met them yet\.$/);
  for (const [world, place] of [[met("liss"), liss], [none, "mars"], [none, "earth"], [met("velune"), "p:r356-9:3"]]) assert.equal(cityWord(world, place, DAY), "", place);
});
test("a star tells which of its worlds is somebody's home, once he has met them", () => { assert.deepEqual(homesRound(met("velune"), "r356-9", DAY), [{ world: "Halesoth IV", name: "Velune" }]); assert.deepEqual(homesRound({ hisSpace: { on: DAY } }, "r356-9", DAY), []); });
test("he can walk in only while he is on that world", () => { assert.equal(cityBy(met("kessari"), homeOf("kessari"), DAY), null); });
test("those who are about are of that people, each with a name of their own, and say something else each time", () => {
  for (const id of Object.keys(STREETS)) { const folk = folkInCity(id, DAY); const met = folk.filter(({ stands }) => !stands); assert.ok(id === "ouranth" ? met.length === 8 : met.length >= 20, `${id}: ${folk.length}`); assert.equal(new Set(folk.map(({ name }) => name)).size, folk.length); assert.deepEqual(folk, folkInCity(id, DAY)); for (const one of folk) { if (one.race !== "hurn") { assert.equal(one.race, "found"); assert.ok(one.body); } assert.ok(one.stands || one.age >= 21); assert.notEqual(saysInCity(id, one, 0), saysInCity(id, one, 1)); } }
});
test("he comes in, and they begin, on level ground", () => { for (const [id, ground] of [["kessari", brass], ["naiun", deep], ["velune", dusk], ["green", bough]]) for (const { x, z } of [STREETS[id].from, ...placed(folkInCity(id, DAY), STREETS[id])]) assert.equal(ground(x, z), 0, `${id} at ${x}, ${z}`); });
test("nobody begins inside somebody else", () => { for (const id of Object.keys(STREETS)) { const all = [STREETS[id].from, ...placed(folkInCity(id, DAY), STREETS[id])]; for (const [n, a] of all.entries()) for (const b of all.slice(n + 1)) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 1.2, `${id}: ${a.x}, ${a.z}`); } });
test("whoever has the throne of the Hurn is before the fire of their Great Hold, and nobody else", () => {
  const at = (world) => folkInCity("hurn", DAY, world).filter(({ stands }) => stands).map(({ name, x, z }) => [name, x, z]), now = at(met("hurn")), hers = at(withRule(met("hurn"), "hurn", () => ({ who: "ovrane" })));
  assert.deepEqual(now.map(([name]) => name), ["Vharenne", "Tharsika", "Orskhane"]); assert.deepEqual(hers[2], now[2]); assert.deepEqual(hers[1].slice(1), now[0].slice(1)); assert.notDeepEqual(hers[0].slice(1), now[0].slice(1)); assert.notDeepEqual(now[1].slice(1), now[0].slice(1));
});
test("Orsithe, who builds with coral, has a place of her own beside the road into the city of the Naiun", () => { assert.deepEqual(folkInCity("naiun", DAY).filter(({ stands }) => stands).map(({ name, body }) => [name, body]), [["Orsithe", "orsithe"]]); });
