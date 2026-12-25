import test from "node:test";
import assert from "node:assert/strict";
import { powerEffectsOf, readPowerEffects, withPowerEffects } from "./powerEffects.js";
import { readPersonLines, settlePersonDrift } from "./person.js";
import { paceOf } from "./science.js";

const gemini = { powers: [{ name: "Gemini Engine", effects: "stress rises ×0.5; learning ×2" }] };

test("a power's effects are read in the player's words", () => {
  assert.deepEqual(readPowerEffects("stress rises ×0.5; learning x2"), [{ kind: "rises", stat: "stress", factor: 0.5 }, { kind: "learning", factor: 2 }]);
  assert.deepEqual(readPowerEffects("Stress rises half as fast, learning twice as fast"), [{ kind: "rises", stat: "stress", factor: 0.5 }, { kind: "learning", factor: 2 }]);
  assert.deepEqual(readPowerEffects("suspicion falls *2"), [{ kind: "falls", stat: "suspicion", factor: 2 }]);
  assert.deepEqual(readPowerEffects("no numbers here"), []);
  assert.equal(powerEffectsOf({ powers: [...gemini.powers, { name: "Calm", effects: "stress rises ×0.5" }] }).rises.stress, 0.25);
  assert.equal(powerEffectsOf({ powers: [{ name: "Typo", effects: "learning ×500" }] }).learning, 500);
});

test("a rise of his stat is as his powers have it, a fall and a value set are not", () => {
  assert.equal(withPowerEffects(gemini, { key: "stress", label: "Stress" }, 6), 3);
  assert.equal(withPowerEffects(gemini, { key: "stress", label: "Stress" }, -4), -4);
  assert.equal(withPowerEffects(gemini, { key: "charm", label: "Charm" }, 2), 2);
  const world = { character: gemini, person: { stats: [{ key: "stress", label: "Stress", kind: "index", minimum: 0, maximum: 100 }], values: { stress: 10 } } };
  assert.equal(readPersonLines(world, "[STATS] stress | +6 | a hard week").world.person.values.stress, 13);
  assert.equal(readPersonLines(world, "[STATS] stress | 40 | set").world.person.values.stress, 40);
});

test("unpaid bills weigh on him as his powers have it", () => {
  const world = { character: gemini, person: { stats: [{ key: "stress", label: "Stress", kind: "index", minimum: 0, maximum: 100 }], values: { stress: 10 }, drift: { stress: { unpaid: 6 } } } };
  const done = settlePersonDrift(world, { from: "2016-01-01", to: "2016-01-31", unpaid: true });
  assert.equal(done.world.person.values.stress, 13);
});

test("what he studies moves faster with a learning effect", () => {
  const science = { tree: [{ name: "Boxing", field: "Body", tier: 1 }], research: [{ tech: "Boxing", funding: "standard", progress: 0 }] };
  const plain = paceOf(science, science.research[0], { world: {} }).perDay;
  const quick = paceOf(science, science.research[0], { world: { character: gemini } });
  assert.equal(Math.round((quick.perDay / plain) * 100) / 100, 2);
  assert.equal(quick.factors.powers, 2);
});
