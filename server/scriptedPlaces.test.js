// Where a scenario's scripted event happens: node --test server/scriptedPlaces.test.js
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { normalizeScriptedEvents } from "./gameFeatures.js";
import { LATER_YEARS } from "../src/runtime/laterYears.js";
import { buildScriptedEventsInstruction } from "../src/Game/AI/worldDirection.js";

const beat = (more) => ({ id: "one", date: "2016-03-22", title: "One", text: "It happens.", ...more }), place = { kind: "city", name: "Brussels", lng: 4.35, lat: 50.85 };
test("the place an event says is kept, one that is none is left out", () => {
  const read = (places) => normalizeScriptedEvents([beat({ places })])[0].places;
  assert.deepEqual(read([place]), [place]);
  assert.equal(read([{ kind: "country", name: "Belgium", lng: 4, lat: 50 }, { kind: "city", name: "", lng: 4, lat: 50 }, { kind: "city", name: "Nowhere", lng: null, lat: 50 }, { kind: "city", name: "Too far", lng: 4, lat: 95 }]), undefined);
  assert.equal("places" in normalizeScriptedEvents([beat()])[0], false);
});
test("the bundled calendar says where every one of its events is", () => {
  const { scenario } = JSON.parse(fs.readFileSync(new URL("./seed/bundled/rise-to-power/scenario.json", import.meta.url), "utf-8")), events = normalizeScriptedEvents(scenario.features.worldDirection.scriptedEvents);
  assert.deepEqual(events.filter((event) => !event.places).map(({ id }) => id), []);
  assert.ok(LATER_YEARS.filter((event) => event.places).length > 70);
});
test("the AI is told the same with a place as without", () => {
  const due = LATER_YEARS.slice(0, 12), bare = due.map(({ places, ...event }) => event);
  assert.ok(buildScriptedEventsInstruction(due).length > 200);
  assert.equal(buildScriptedEventsInstruction(due), buildScriptedEventsInstruction(bare));
});
