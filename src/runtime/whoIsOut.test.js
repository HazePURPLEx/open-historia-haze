/*! Open Historia — who is out tonight © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { outTonight } from "./whoIsOut.js";

const DAY = "2016-03-04", pub = (n) => ({ id: `bar|${n}`, name: `Pub ${n}`, kind: "bar", one: "Pub" });
const person = (name, more = {}) => ({ id: name, name, group: "friend", stage: "friend", standing: "warm", status: "active", born: "1988-04-02", where: "Hackney, London", met: "2015-01-01", ...more });
const world = (people, more = {}) => ({ circle: { people }, ...more });
const pubs = Array.from({ length: 60 }, (_, n) => pub(n)), seen = (w, how = { town: "London", date: DAY }) => pubs.filter((one) => outTonight(w, one, how).length).length;

test("a friend who lives in the town is in about a third of its pubs, the same whenever it is asked", () => {
  const w = world([person("Mara Finch")]), many = seen(w);
  assert.ok(many > 8 && many < 34, String(many)); assert.equal(seen(w), many);
  assert.equal(seen(w, { town: "Leeds", date: DAY }), 0);
  assert.equal(seen({ ...w, builtInRules: { "n-out": "1" } }), 60);
});
test("nobody who isn't known to be grown up, who is against him or who is gone is there, nor anybody in a shop", () => {
  for (const more of [{ born: "2003-02-03" }, { born: "" }, { standing: "hostile" }, { status: "dead" }]) assert.equal(seen(world([person("Teddy Finch", more)])), 0, JSON.stringify(more));
  assert.deepEqual(outTonight(world([person("Mara Finch")], { builtInRules: { "n-out": "1" } }), { ...pub(1), kind: "shop", one: "Shop" }, { town: "London", date: DAY }), []);
});
