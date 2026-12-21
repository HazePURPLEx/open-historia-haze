import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays } from "../gameDates.js";
import { plan } from "./engine.js";
import { createRegistry } from "./registry.js";
import { probability, conditionContext } from "./conditions.js";
import { londonFixture, sensorDrift, pendingOccurrence, FROM, TO, HIT_SEED, QUIET_SEED } from "./fixtures/london.js";

const run = snapshot => plan(snapshot, FROM, TO);
const ids = result => result.occurrences.map(item => item.definitionId);
const automatic = { ...sensorDrift, choices: [], chancePerWeek: 1, cooldownDays: 0 };
const fixed = (id, date, extra) => ({
  id, version: 1, category: "work", subjectId: "arm-01", template: "test", audience: "private", date, ...extra,
});
const freeze = x => {
  if (x && typeof x === "object") {
    for (const child of Object.values(x)) freeze(child);
    Object.freeze(x);
  }
  return x;
};

test("the London fixture works offline and the same seed replays without writes", () => {
  const snapshot = freeze(londonFixture());
  const result = run(snapshot);
  assert.deepEqual(result, plan(snapshot, FROM, TO, HIT_SEED));
  assert.deepEqual(result, run(JSON.parse(JSON.stringify(snapshot))));
  const [item] = result.occurrences;
  assert.ok(item.occurrenceId);
  assert.deepEqual(result, { occurrences: [{ ...pendingOccurrence, occurrenceId: item.occurrenceId }], blocking: null });
  assert.deepEqual(run(londonFixture({ seed: QUIET_SEED })), { occurrences: [], blocking: null });
  assert.deepEqual(ids(run(londonFixture({ pending: true }))), []);
  assert.deepEqual(ids(run({ world: {} })), []);
  assert.deepEqual(ids(run({ ...snapshot, campaignId: "B", definitions: [] })), []);
  assert.throws(() => run({ ...snapshot, campaignId: "" }), /campaign/);
  assert.throws(() => plan(snapshot, TO, FROM), /period/);
  assert.throws(() => plan(snapshot, FROM, "2016-02-31"), /period/);
});

test("reject invalid packs before activation and isolate compiled definitions from author edits", () => {
  const bad = [
    { version: 0 }, { requires: { inventMoney: true } }, { requires: { bothAdults: "yes" } },
    { chancePerWeek: 1.01 }, { chancePerWeek: -1 }, { chance: 1 }, { cooldownDays: -2 },
    { priority: Infinity }, { audience: "all" }, { date: "2016-02-30" }, { followUps: ["missing"] },
    { choices: [{ id: "bad", effect: "grantCash" }] }, { choices: [], blocking: true },
    { choices: [sensorDrift.choices[0], sensorDrift.choices[0]] }, { runScript: true },
  ];
  for (const change of bad) assert.throws(() => createRegistry([{ ...sensorDrift, ...change }]));
  assert.throws(() => createRegistry([sensorDrift, sensorDrift]), /duplicate/);
  assert.throws(() => createRegistry([fixed("a", TO, { followUps: ["b"] }), fixed("b", TO, { followUps: ["a"] })]), /cycle/);
  assert.throws(() => createRegistry([fixed("a", "2016-02-30")]), /date/);
  assert.throws(() => createRegistry([sensorDrift], { templateIds: [] }), /template/);
  const definition = structuredClone(sensorDrift);
  const registry = createRegistry([definition]);
  definition.choices[0].effect = "grantCash";
  assert.equal(registry.get(sensorDrift.id).choices[0].effect, "scheduleCalibration");
});

test("eligibility reads active projects, unique IDs, saved powers and dated facts only", () => {
  for (const invalidate of [
    w => { w.projects = []; }, w => { w.projects[0].active = false; },
    w => w.projects.push(w.projects[0]), w => { w.projects[0].tag = "chemistry"; },
    w => { w.world.character.powers[0].setting = "Off"; },
    w => { w.opportunities[0].campaignId = "different"; },
    w => { w.opportunities[0].facts = {}; },
    w => { w.definitions[0].requires.workingPrototype = false; },
    w => { w.definitions[0].requires.knownCandidate = false; },
    w => { w.opportunities[0].eligibleThrough = "2016-01-07"; },
  ]) {
    const w = londonFixture();
    invalidate(w);
    assert.deepEqual(ids(run(w)), []);
  }
  const s = londonFixture();
  s.definitions = [{ ...automatic, requires: { minimumActiveDays: 8 } }];
  assert.deepEqual(run(s).occurrences.map(o => o.date), [TO]);
});

test("weekly eligibility carries partial active days over pauses and early stops", () => {
  const w = londonFixture();
  w.definitions = [automatic];
  const first = w.opportunities[0];
  first.eligibleThrough = "2016-01-04";
  w.opportunities.push({ ...first, eligibleFrom: "2016-01-08", priorActiveDays: 3, eligibleThrough: TO });
  assert.equal(plan(w, FROM, "2016-01-11").occurrences.length, 0);
  const resumed = plan(w, "2016-01-11", TO).occurrences;
  assert.deepEqual(resumed.map(o => o.date), ["2016-01-12"]);
  assert.deepEqual(run(w).occurrences, resumed);
  assert.deepEqual(plan(w, "2016-01-12", TO).occurrences, []);
});

test("priority, stable ties and stopping at the earliest blocking date retain same-day events", () => {
  const s = londonFixture();
  const blocking = { choices: [{ id: "ok", effect: "dismiss" }], blocking: true };
  s.definitions = [
    fixed("later", TO), fixed("b", "2016-01-04"), fixed("a", "2016-01-04"),
    fixed("c", "2016-01-04", { ...blocking, priority: 9 }), fixed("early", "2016-01-03"),
    fixed("outside", FROM), fixed("d", "2016-01-04", blocking),
  ];
  const result = run(s);
  assert.deepEqual(ids(result), ["early", "c", "a", "b", "d"]);
  assert.equal(result.blocking.definitionId, "c");
  s.definitions.reverse();
  assert.deepEqual(run(s), result);
  assert.deepEqual(ids(plan(s, result.blocking.date, TO)), ["later"]);
});

test("30 daily skips and a single month agree after serializing receipts and cooldowns", () => {
  const s = londonFixture();
  s.definitions = [automatic, { ...automatic, id: "slow", cooldownDays: 15 },
    { ...automatic, id: "chance", chancePerWeek: 0.5 }];
  s.opportunities.push(structuredClone(s.opportunities[0]));
  const expected = plan(s, FROM, addGameDays(FROM, 30)).occurrences;
  assert.deepEqual(expected.filter(o => o.definitionId === "slow").map(o => o.date), ["2016-01-08", "2016-01-29"]);
  assert.equal(expected.filter(o => o.definitionId === automatic.id).length, 4);
  const actual = [];
  for (let day = 0; day < 30; day++) {
    const part = plan(s, addGameDays(FROM, day), addGameDays(FROM, day + 1));
    const state = s.world.nativeEvents;
    for (const item of part.occurrences) {
      state.resolvedIds.push(item.occurrenceId);
      state.cooldowns[item.cooldownKey] = addGameDays(item.date, item.cooldownDays);
      actual.push(item);
    }
    s.world = JSON.parse(JSON.stringify(s.world));
  }
  assert.deepEqual(actual, expected);
  assert.deepEqual(plan(s, FROM, addGameDays(FROM, 30)).occurrences, []);
});

test("cooldowns are per subject and expire on the first allowed date", () => {
  const w = londonFixture();
  w.definitions = [automatic];
  w.world.nativeEvents.cooldowns[pendingOccurrence.cooldownKey] = TO;
  w.projects.push({ ...w.projects[0], id: "arm-02" });
  w.opportunities.push({ ...w.opportunities[0], projectId: "arm-02" });
  assert.deepEqual(run(w).occurrences.map(o => [o.subjectId, o.date]),
    [["arm-02", "2016-01-08"], ["arm-01", TO], ["arm-02", TO]]);
});

test("only a resolved parent can schedule the registered child later, once, within the same campaign", () => {
  const w = londonFixture();
  const child = { id: "calibrated", version: 1, category: "work", template: "result", audience: "private",
    trigger: "test.completed", subject: "projectId", requires: { calibrationPassed: true } };
  w.definitions = [{ ...sensorDrift, followUps: [child.id] }, child];
  const [parent] = run(w).occurrences;
  const follow = {
    campaignId: w.campaignId, definitionId: child.id, version: 1, subjectId: parent.subjectId,
    parentId: parent.occurrenceId, parentDefinitionId: parent.definitionId, parentDate: parent.date,
    date: TO, facts: { calibrationPassed: true },
  };
  const state = w.world.nativeEvents;
  state.followUps = [follow, follow];
  const due = () => plan(w, parent.date, TO).occurrences;
  w.opportunities = [];
  assert.deepEqual(due(), []);
  state.resolvedIds.push(parent.occurrenceId);
  const [item] = due();
  assert.equal(item.parentId, parent.occurrenceId);
  assert.equal(due().length, 1);
  for (const change of [{ version: 2 }, { campaignId: "other" }, { parentDate: TO },
    { facts: {} }, { parentDefinitionId: "unknown" }]) {
    state.followUps = [{ ...follow, ...change }];
    assert.deepEqual(due(), []);
  }
  state.followUps = [follow];
  state.resolvedIds.push(item.occurrenceId);
  assert.deepEqual(due(), []);
});

test("looks and Full Magnetism modify attention only with a verified audience", () => {
  const w = londonFixture();
  const d = { modifier: "attention", chancePerWeek: 0.05 };
  const facts = { eligibleAudience: true, socialGathering: true };
  w.world.character.looks = 10;
  w.world.character.powers.push({ name: "Magnetism", setting: "Full", always: true });
  const ctx = conditionContext(w);
  assert.equal(probability(d, {}, ctx), 0);
  assert.ok(Math.abs(probability(d, facts, ctx) - 0.6) < 1e-9);
  assert.equal(probability({ ...d, chancePerWeek: 1 }, facts, ctx), 0.8);
  assert.equal(probability({ chance: 0.05 }, facts, ctx), 0.05);
});

test("dated domain triggers index subject filters and ignore unrelated rows", () => {
  const w = londonFixture();
  const demo = {
    version: 1, category: "work", template: "demo", audience: "private", trigger: "demo.completed",
    subject: "projectId", requires: { verifiedDemo: true },
  };
  w.registry = createRegistry([
    { ...demo, id: "all" }, { ...demo, id: "specific", subjectId: "arm-01" },
    { ...demo, id: "other", subjectId: "arm-02" }, { ...demo, id: "unrelated", trigger: "elsewhere" },
    { ...demo, id: "missing", subject: "otherId" }, { ...demo, id: "impossible", chance: 0 },
  ]);
  const row = { trigger: demo.trigger, date: TO, projectId: "arm-01", facts: { verifiedDemo: true } };
  w.opportunities = [row, row, { ...row, projectId: "arm-02", date: FROM }, { ...row, date: "2016-02-31" }];
  assert.deepEqual(ids(run(w)), ["all", "specific"]);
  w.opportunities = [{ ...row, facts: {} }];
  assert.deepEqual(ids(run(w)), []);
});

test("the existing calendar handles leap-day opportunities and the BC boundary", () => {
  const s = londonFixture();
  s.definitions = [automatic];
  s.opportunities[0].eligibleFrom = "2016-02-22";
  assert.deepEqual(plan(s, "2016-02-28", "2016-03-01").occurrences.map(o => o.date), ["2016-02-29"]);
  s.opportunities[0].eligibleFrom = "-0001-12-25";
  assert.deepEqual(plan(s, "-0001-12-31", "0001-01-01").occurrences.map(o => o.date), ["0001-01-01"]);
});

test("parent edges, outcomes and option guards compile without mutating the authored data", () => {
  const cold = {
    id: "roboticist.coldStart", parent: sensorDrift.id, version: 1, audience: "private",
    category: "intelligence", template: "coldStart", trigger: "schedule.bookingCompleted", subject: "bookingId",
    requires: { bookingEffect: "scheduleCalibration", testResultRecorded: true },
    choices: [{ id: "noted", effect: "dismiss", requires: { result: "passed" } },
      { id: "retry", effect: "scheduleCalibration", requires: { result: "failed" } }],
    outcomes: ["dismiss", "scheduleCalibration"],
  };
  const registry = createRegistry(freeze([cold, structuredClone(sensorDrift)]));
  assert.deepEqual(registry.get(sensorDrift.id).followUps, [cold.id]);
  assert.ok(Object.isFrozen(registry.get(cold.id).choices[0].requires));
  for (const change of [
    { parent: "missing" }, { parent: cold.id }, { trigger: "unknown" }, { subject: "contactId" },
    { outcomes: ["dismiss", "dismiss"] }, { outcomes: ["inventMoney"] }, { chanceModifiers: {} },
    { choices: [{ id: "x", effect: "dismiss", requires: { result: "maybe" } }], outcomes: ["dismiss"] },
    { choices: [{ id: "x", effect: "dismiss", identity: "The Emperor" }], outcomes: ["dismiss"] },
  ]) assert.throws(() => createRegistry([sensorDrift, { ...cold, ...change }]));
  const w = londonFixture();
  w.registry = registry;
  const facts = { ...cold.requires, unrelated: "private", identity: "hidden" };
  w.opportunities = [{ trigger: cold.trigger, date: TO, bookingId: "b", facts }];
  for (const result of [undefined, "pending", "passed", "failed"]) {
    facts.result = result;
    const rows = run(w).occurrences;
    if (["passed", "failed"].includes(result)) assert.deepEqual(rows.map(o => o.facts), [{ result }]);
    else assert.deepEqual(rows, []);
  }
});

test("authored attention scales once per factor and requires two adults at the same venue", () => {
  const m = { looks: { 8: 1.5, 10: 3 }, magnetismFull: 2, socialGathering: 2, cap: 0.6 };
  const facts = { contactFree: true, contactAdult: true, playerAdult: true, sharedVenue: true };
  const d = { ...sensorDrift, id: "roboticist.familiarFace", trigger: "schedule.publicVenueAttended",
    subject: "contactId", requires: facts, chancePerWeek: 0.05, chanceModifiers: m };
  const compiled = createRegistry([d]).get(d.id);
  assert.throws(() => createRegistry([{ ...d, chanceModifiers: { ...m, cap: 1 } }]));
  m.looks[8] = 10;
  const w = londonFixture();
  const chance = extra => probability(compiled, { ...facts, ...extra }, conditionContext(w));
  for (const [looks, expected] of [[7, 0.05], [8, 0.075], [9, 0.075], [10, 0.15]]) {
    w.world.character.looks = looks;
    assert.ok(Math.abs(chance() - expected) < 1e-9);
  }
  w.world.character.powers.push({ name: "Magnetism", always: true, setting: "Full" });
  assert.ok(Math.abs(chance() - 0.3) < 1e-9);
  assert.equal(chance({ socialGathering: true }), 0.6);
  for (const key of Object.keys(facts)) assert.equal(chance({ [key]: false }), 0);
});

test("a settled discovery preserves earned weeks through completion without reopening the project", () => {
  const w = londonFixture();
  w.definitions = [automatic];
  const last = "2016-01-15";
  const end = "2016-02-01";
  const earlier = plan(w, FROM, last);
  assert.deepEqual(earlier.occurrences.map(o => o.date), ["2016-01-08", last]);
  const project = w.projects[0], interval = w.opportunities[0];
  Object.assign(project, { active: false, started: FROM, completedOn: last });
  interval.eligibleThrough = last;
  const settled = () => plan(w, FROM, end);
  assert.deepEqual(settled(), earlier);
  assert.deepEqual(plan(w, last, end).occurrences, []);
  assert.equal(project.active, false);
  interval.eligibleThrough = "2016-01-12";
  assert.deepEqual(settled().occurrences, earlier.occurrences.slice(0, 1));
  for (const through of [undefined, "2016-02-01", "bad"]) {
    interval.eligibleThrough = through;
    assert.deepEqual(settled().occurrences, []);
  }
  interval.eligibleThrough = last;
  for (const change of [{ completedOn: undefined }, { started: "2016-01-04" }, { started: undefined },
    { completedOn: "bad" }, { tag: "chemistry" }]) {
    const invalid = { ...w, projects: [{ ...project, ...change }] };
    assert.deepEqual(plan(invalid, FROM, end).occurrences, []);
  }
});
