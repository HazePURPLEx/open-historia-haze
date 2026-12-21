import test from "node:test";
import assert from "node:assert/strict";
import { createRegistry } from "../registry.js";
import { effectIds } from "../effects.js";
import { calibrationPath } from "../adapters/calibration.js";
import { ROBOTICIST_EVENT_DEFINITIONS as DEFINITIONS } from "../packs/roboticist/definitions.js";
import { ROBOTICIST_EVENT_TEXTS as TEXTS } from "../packs/roboticist/texts.js";
import { plannerDefinitions, roboticistRegistry } from "./roboticistContract.js";

const pack = { definitions: DEFINITIONS, texts: TEXTS };

test("all fifteen Roboticist events load in the planner, with every effect provided", () => {
  const registry = roboticistRegistry(pack, createRegistry, { effectIds });
  assert.equal(DEFINITIONS.length, 15);
  for (const d of DEFINITIONS) {
    const compiled = registry.get(d.id);
    assert.ok(compiled, d.id);
    assert.deepEqual(compiled.choices.map((c) => [c.id, c.effect]), d.choices.map((c) => [c.id, c.effect]), d.id);
  }
});

test("a child event follows its parent, and nothing else does", () => {
  const registry = roboticistRegistry(pack, createRegistry, { effectIds });
  for (const d of DEFINITIONS) {
    const children = DEFINITIONS.filter((c) => c.parent === d.id).map((c) => c.id);
    assert.deepEqual([...registry.get(d.id).followUps].sort(), children.sort(), d.id);
  }
});

test("the first three match the calibration bridge the effects were proven on", () => {
  const ours = roboticistRegistry(pack, createRegistry, { effectIds });
  const bridge = calibrationPath(pack, createRegistry);
  for (const id of ["roboticist.sensorDrift", "roboticist.coldStart", "roboticist.prototypeAudience"]) {
    const a = ours.get(id), b = bridge.get(id);
    assert.deepEqual({ ...a.requires }, { ...b.requires }, id);
    assert.equal(a.subject, b.subject, id);
    assert.deepEqual(a.choices, b.choices, id);
    assert.equal(a.recordedCalibration, b.recordedCalibration, id);
  }
});

test("conditions become the planner's own facts, and an unknown one refuses to load", () => {
  const byId = Object.fromEntries(plannerDefinitions(DEFINITIONS).map((d) => [d.id, d]));
  assert.deepEqual(byId["roboticist.familiarFace"].requires, { bothAdults: true, sharedVenue: true, contactAvailable: true });
  assert.equal(byId["roboticist.familiarFace"].modifier, "attention");
  assert.deepEqual(byId["roboticist.overlookedEngineer"].requires, { knownCandidate: true, power: "The Talent Eye" });
  assert.deepEqual(byId["roboticist.dateRemembered"].requires, { milestoneApproaching: true });
  assert.equal(byId["roboticist.differentJuly"].subjectId, "ukJuly2016");
  assert.throws(() => plannerDefinitions([{ ...DEFINITIONS[0], requires: { moonPhase: "full" } }]), /unmapped condition moonPhase/);
});
