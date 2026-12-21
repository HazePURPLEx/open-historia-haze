// Local benchmark only. No requests, persistence, provider libraries or real saves.
import { performance } from "node:perf_hooks";
import assert from "node:assert/strict";
import { addGameDays } from "../../gameDates.js";
import { plan } from "../engine.js";
import { createRegistry } from "../registry.js";
import { londonFixture, sensorDrift, FROM } from "./london.js";

const end = addGameDays(FROM, 366);
const definitions = Array.from({ length: 1000 }, (_, i) => ({
  ...sensorDrift, id: "bench." + i, choices: [], cooldownDays: 28,
}));
const input = londonFixture();
const compile = performance.now();
input.registry = createRegistry(definitions);
const planning = performance.now();
const result = plan(input, FROM, end);
const elapsed = performance.now() - planning;
assert.ok(result.occurrences.length);
assert.equal(result.blocking, null);
assert.deepEqual(result, plan(input, FROM, end));
console.log(JSON.stringify({
  node: process.version, definitions: definitions.length, days: 366, weeklyOpportunities: 52000,
  compileMs: +(planning - compile).toFixed(2), planMs: +elapsed.toFixed(2),
  occurrencesBeforeGrouping: result.occurrences.length, writes: 0, providerCalls: 0,
}));
