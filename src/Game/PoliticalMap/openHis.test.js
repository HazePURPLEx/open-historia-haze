/*! Open Historia — opening what is his from the map: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/PoliticalMap/openHis.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { pageOfThing } from "./openHis.js";

test("a press on a thing on the map opens that thing, not the whole of You", () => {
  assert.deepEqual(pageOfThing({ kind: "home", look: "tower", id: "item-4", name: "Marsh Tower" }), { tab: "properties", one: "", card: "item-4" });
  assert.deepEqual(pageOfThing({ kind: "vehicle", look: "boat", id: "item-9", name: "Ellie Jay" }), { tab: "possessions", one: "", card: "item-9" });
  assert.deepEqual(pageOfThing({ kind: "business", look: "cafe", id: "biz-1", name: "Corner cafe" }), { tab: "corporation", one: "company:Corner cafe", card: "" });
  assert.equal(pageOfThing({ kind: "business", id: "v-3", name: "Marsh Lyon", venture: true }).one, "venture:v-3");
  assert.equal(pageOfThing({ kind: "robot", look: "robots", name: "Working robots" }).tab, "robots");
  assert.equal(pageOfThing({ kind: "structure", id: "m-1", name: "The dam" }), null);
  for (const kind of ["launch", "port"]) assert.deepEqual(pageOfThing({ kind, name: "Kourou" }), { place: "orbit" });
  assert.deepEqual(pageOfThing({ kind: "friend", name: "Harriet Penrose" }), { person: "Harriet Penrose" });
});
