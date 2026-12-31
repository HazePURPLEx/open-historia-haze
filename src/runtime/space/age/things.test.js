/*! Open Historia — tests for the list of artifacts, loot, trade goods and explorer's things © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/space/age/things.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { MENUS } from "./cityGoods.js";
import { GEAR, GRADES } from "./gear.js";
import { GOODS } from "./goods.js";
import { DOES, PLACES, SETS, thingBy, THINGS, thingsOf } from "./things.js";

const all = Object.values(THINGS), list = (one) => [one].flat(), said = (one) => assert.ok(typeof one === "string" && one.trim().length > 7 && one === one.trim(), String(one));
test("every thing says all there is to it", () => {
  for (const one of all) {
    assert.ok(one.name && one.people, one.id); for (const key of ["says", "from", "use"]) said(one[key]);
    assert.ok(one.weight > 0 && one.price > 0, one.id); assert.ok(GRADES[one.grade], one.id); assert.ok(one.at.length && one.at.every((place) => Object.hasOwn(PLACES, place)), one.id);
    for (const does of list(one.does)) assert.ok(Object.hasOwn(DOES, does.kind), `${one.id}: ${does.kind}`); for (const { place } of list(one.does)) assert.ok(!place || PLACES[place], one.id);
  }
});
test("no thing is there twice, under its name or its id, here or in the goods, gear and dishes there are already", () => {
  const names = [...all, ...Object.values(GOODS), ...Object.values(GEAR), ...Object.values(MENUS).flat()].map(({ name }) => name.toLowerCase()); assert.equal(new Set(names).size, names.length);
  for (const { id } of all) assert.ok(!Object.hasOwn(GOODS, id) && !Object.hasOwn(GEAR, id), id); assert.equal(thingBy("toString"), null);
});
test("an artifact has a story, somebody who made it and a set; only what is marked has a curse, a forger's price or an owner", () => {
  for (const one of thingsOf({ kind: "artifact" })) {
    said(one.story); said(one.maker); assert.ok(SETS[one.set], one.id); assert.ok(!one.mark || ["cursed", "forged", "stolen"].includes(one.mark), one.id);
    assert.equal(Boolean(one.curse), one.mark === "cursed", one.id); assert.equal(Boolean(one.passes), one.mark === "forged", one.id); if (one.wanted) { said(one.wanted.by); said(one.wanted.why); assert.ok(one.wanted.gives > one.price, one.id); }
  }
  for (const { id } of Object.values(SETS)) assert.ok(all.filter(({ set }) => set === id).length > 1, id);
});
test("loot is left by somebody, and there is some of every grade", () => {
  const left = new Set(["pirates", "wrecks", "ruins", "caves", "chests"]), loot = thingsOf({ kind: "loot" }); for (const one of loot) assert.ok(one.drops.length && one.drops.every((by) => left.has(by)), one.id);
  assert.deepEqual(new Set(loot.map(({ grade }) => grade)), new Set(Object.keys(GRADES))); assert.deepEqual(new Set(loot.flatMap(({ drops }) => drops)), left);
});
test("a trade good is cheap in one place and dear in another, and is never wanted openly where it is forbidden", () => {
  for (const one of thingsOf({ kind: "trade" })) {
    assert.ok(one.rich.length && one.wants.length && !one.wants.some((place) => one.rich.includes(place)), one.id); for (const place of [...one.rich, ...one.wants, ...Object.keys(one.forbidden)]) assert.ok(PLACES[place], `${one.id}: ${place}`);
    for (const [place, why] of Object.entries(one.forbidden)) { said(why); assert.ok(!one.wants.includes(place) && !one.rich.includes(place), one.id); }
  }
});
test("the Liss have ten artifacts, twenty pieces of loot, twenty trade goods and ten things for explorers, and each of their three places has some of them", () => {
  const goods = thingsOf({ kind: "trade" }).filter(({ people, rich, wants }) => people === "liss" || [...rich, ...wants].some((place) => ["liss-city", "auralis", "violet"].includes(place)));
  assert.deepEqual([thingsOf({ kind: "artifact", people: "liss" }).length, thingsOf({ kind: "loot", people: "liss" }).length, goods.length, thingsOf({ kind: "gear", people: "liss" }).length], [10, 20, 20, 10]);
  for (const at of ["council", "auralis", "hollow"]) for (const kind of ["artifact", "loot", "trade", "gear"]) assert.ok(thingsOf({ kind, at }).length, `${kind} at ${at}`);
});
