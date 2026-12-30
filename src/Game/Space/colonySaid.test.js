/*! Open Historia — a colony in words © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { asColony, chooses, colonyBy, gainOf, wouldDo } from "../../runtime/space/age/colony.js";
import { DISTRICT_KEYS } from "../../runtime/space/age/districts.js";
import { daysOf, firstSaid, gainSaid, metalSaid, whySaid } from "./colonySaid.js";
import { peopleSaid as said } from "./colonySaid.js";

const DAY = "2030-01-01", add = (what) => ({ what, count: 1, left: "2028-01-01", on: "2028-06-01" });
const world = (adds, people = 6) => ({ person: {}, science: { discoveries: ["Life Support", "Living off the Land"].map((name) => ({ name, date: "2020-01-01" })) }, hisSpace: { on: DAY, bases: [{ id: "b", name: "Ares", place: "mars", site: "Gale Crater", left: "2027-01-01", since: "2027-09-01", people, adds: adds.map(add) }] } });
const seen = (adds, people) => { const { world: now, id } = asColony(world(adds, people), "b", DAY); return { now, colony: colonyBy(now, id) }; };

test("every district says something it brings, on an empty camp and on a busy one", () => {
  for (const { now, colony } of [seen([]), seen(["homes", "homes", "homes", "works", "farm"], 30)]) for (const what of DISTRICT_KEYS) { const lines = gainSaid(gainOf(now, colony, 5, what, DAY), what); assert.ok(lines.length && lines.every((line) => line.length > 5 && !/NaN|undefined|\.$/.test(line)), `${what}: ${lines}`); }
});
test("homes say how many more can live there, a works what it makes, and a good plot says why", () => {
  const { now, colony } = seen(["homes", "visitors", "works"], 12);
  assert.match(gainSaid(gainOf(now, colony, 3, "homes", DAY), "homes")[0], /^Room for \d+ more people$/); assert.match(gainSaid(gainOf(now, colony, 3, "works", DAY), "works")[0], /^Makes .+ cr more a month$/);
  assert.deepEqual(whySaid(wouldDo(colony, 2, "homes", DAY), "homes"), ["Beside a park, it does a quarter more"]); assert.match(whySaid(wouldDo(colony, 5, "park", DAY), "park")[0], /with a view/);
});
test("it opens on what the colony needs, in a line of its own", () => {
  const camp = seen([]), first = chooses(camp.now, camp.colony, DAY); assert.equal(first.what, "homes"); assert.equal(firstSaid(first, 0), "Homes are what it needs: it is full."); assert.equal(firstSaid({ what: "farm", why: "lacks" }, 9), "It has no farm yet."); assert.equal(firstSaid({ what: "homes", why: "room" }, 40764), "Homes: it takes many more to be the next size."); assert.equal(firstSaid(null, 0), "");
  assert.deepEqual([daysOf(1), daysOf(1200)], ["tomorrow", "in 1,200 days"]);
});

test("the metal it takes: what is in store, and what the rest costs from the Earth", () => {
  assert.equal(metalSaid({ loads: 30, has: 30, price: 0 }), "30 loads, all in store"); assert.match(metalSaid({ loads: 30, has: 12, price: 18.6e6 }), /^30 loads: 12 in store, the rest from the Earth for 18,600 cr of that$/); assert.match(metalSaid({ loads: 3, has: 0, price: 3e6 }), /^3 loads from the Earth, 3,000 cr of that$/);
});

test("how many live there: to a head, and from ten million in words", () => { assert.deepEqual([1, 2676, 9999999, 239062560, 2e9, 3787500012].map(said), ["1 person", "2,676 people", "9,999,999 people", "239 million people", "2 billion people", "3.78 billion people"]); });
