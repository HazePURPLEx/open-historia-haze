/*! Open Historia — tests for who is about in a station © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/space/age/stationFolk.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { folkAboard, newLine, saysAboard } from "./stationFolk.js";

const DAY = "2040-01-10", station = { id: "station-1", name: "High Harbour", size: "wheel", owner: "you", place: "mars", since: "2039-01-01", people: 200 }, world = { hisSpace: { on: DAY, age: { on: DAY, stations: [station] } } };
test("the same people all year, each grown up, one at every counter", () => {
  const does = ["dock", "mend", "jobs", "crew", "market", "bar", "bed"], all = folkAboard(station, DAY, does); assert.equal(all.length, 8); assert.deepEqual(all.map(({ name }) => name), folkAboard(station, "2040-06-01", does).map(({ name }) => name)); assert.ok(all.every(({ age }) => age >= 18)); assert.deepEqual(all.map(({ keeps }) => keeps).filter(Boolean), ["bar", "market", "mend", "bed"]); assert.equal(new Set(all.map(({ name }) => name)).size, 8);
});
test("each says something, another thing each time, and none of it is empty", () => { for (const one of folkAboard(station, DAY, ["bar", "market"])) { const said = Array.from({ length: 12 }, (_, n) => saysAboard(world, station, one, DAY, n)); assert.ok(said.every((line) => typeof line === "string" && line.length > 5)); assert.ok(new Set(said).size > 2); } });
test("two people he asks on one walk don't say the same while there is something new to hear", () => {
  const lines = ["a", "b", "c", "d"], sayer = (from) => (times) => lines[(from + times) % lines.length], said = new Set(), heard = [0, 0, 1, 0].map((from) => newLine(sayer(from), said));
  assert.equal(new Set(heard).size, 4); const next = newLine(sayer(0), said); assert.ok(lines.includes(next)); assert.notEqual(next, heard.at(-1)); assert.equal(newLine(() => "only", new Set(["only"])), "only");
});
