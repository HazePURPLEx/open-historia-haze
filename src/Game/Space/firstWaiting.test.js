/*! Open Historia — the press on what waits in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { firstWaiting } from "./firstWaiting.js";

const world = (age) => ({ hisSpace: { on: "2030-01-01", age } });
const faction = { id: "faction-1", kind: "city", name: "Ares", since: "2028-01-20", of: ["colony-1"], mood: 50, wants: "council", on: "2030-01-14" };
const asked = { id: "faction:faction-1:council", kind: "faction", on: "2030-01-14", about: "faction-1", want: "council", says: "" }, dig = { id: "dig:colony-1", kind: "dig", on: "2030-01-10", about: "colony-1", name: "Ares", finds: ["ice", "caves"] };
const ask = { id: "ask-1", country: "Japan", kind: "power", on: "2030-01-12" };
test("the button on the map goes to the first thing that waits, whatever it is", () => {
  assert.equal(firstWaiting({}), null); assert.equal(firstWaiting(world({})), null);
  assert.deepEqual(firstWaiting(world({ factions: [faction], choices: { open: [asked] } })), { factions: true, craft: "faction-1" });
  assert.deepEqual(firstWaiting(world({ factions: [faction], choices: { open: [dig, asked] } })), {});
  assert.deepEqual(firstWaiting(world({ factions: [faction], choices: { open: [dig, { ...asked, stops: true }] } })), { factions: true, craft: "faction-1" });
  assert.deepEqual(firstWaiting(world({ countries: { asks: [ask] } })), { others: true, craft: "Japan" });
  assert.deepEqual(firstWaiting(world({ factions: [faction], choices: { open: [asked] }, countries: { asks: [ask] } })), { factions: true, craft: "faction-1" });
});
