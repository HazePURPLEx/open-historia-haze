// Which sessions of training count for his body (R-1, step 4; schedule.js trainingKept).
import test from "node:test";
import assert from "node:assert/strict";
import { settleSchedule, trainingKept } from "./schedule.js";

const FROM = "2016-02-01", TO = "2016-02-15"; // two weeks from a Monday
const world = (schedule, character = {}) => ({ character, person: { stats: [{ key: "fitness", label: "Fitness", value: 50 }] }, schedule: { settings: { home: "London" }, entries: [], plans: [], ...schedule } });
const plan = (id, date, what, more = {}) => ({ id, date, what, kind: "training", part: "morning", status: "planned", ...more });
const count = (w, { from = FROM, to = TO, lines = [] } = {}) => trainingKept(w, settleSchedule(w, from, to, { lines }), from, to);
const GYM = { id: "gym", kind: "routine", what: "The gym", every: "Mon, Wed, Fri", builds: "fitness +2" };

test("a routine that builds Fitness counts by its days; one that builds something else doesn't", () => {
  assert.equal(count(world({ entries: [GYM] })), 6);
  assert.equal(count(world({ entries: [{ ...GYM, what: "Spanish lessons", builds: "languages +2" }] })), 0);
  assert.equal(count(world({ entries: [GYM], away: [{ id: "a", date: "2016-02-03", until: "2016-02-05", where: "Paris" }] })), 4);
});
test("planned training counts once it's kept, and once only", () => {
  const plans = [plan("p1", "2016-02-02", "Boxing"), plan("p2", "2016-02-04", "Boxing"), plan("p3", TO, "Boxing"), plan("p4", "2016-02-06", "Dinner", { kind: "social" })], w = world({ plans });
  assert.equal(count(w), 2);
  assert.equal(count(w, { lines: ["plan | date: 2016-02-04 | what: Boxing | status: missed"] }), 1);
  const next = settleSchedule(w, FROM, TO).world;
  assert.equal(count(next, { from: TO, to: "2016-02-22" }), 1);
});
test("training a power is not training his body, and a plan for the gym on a gym day is one session", () => {
  assert.equal(count(world({ plans: [plan("p1", "2016-02-02", "Train Magnetism")] }, { powers: [{ name: "Magnetism" }] })), 0);
  assert.equal(count(world({ entries: [GYM], plans: [plan("p1", "2016-02-03", "The gym"), plan("p2", "2016-02-04", "The gym")] })), 7);
});
test("a planned session made weekly counts for his body each time, and a plan for it on its own day no more", () => {
  const weekly = { id: "w", kind: "routine", what: "Gym session", every: "Tue", trains: "training" };
  assert.equal(count(world({ entries: [weekly] })), 2);
  assert.equal(count(world({ entries: [weekly], plans: [plan("p1", "2016-02-02", "Gym session"), plan("p2", "2016-02-04", "Gym session")] })), 3);
  assert.equal(count(world({ entries: [{ ...weekly, trains: "study", what: "Study on my own" }, { ...weekly, id: "m", what: "Train Magnetism" }] }, { powers: [{ name: "Magnetism" }] })), 0);
});
test("no days passed, nothing counted", () => {
  const w = settleSchedule(world({ entries: [GYM] }), FROM, TO).world;
  assert.equal(count(w, { from: TO, to: TO }), 0);
});
test("the same session put in his week twice in one morning is one; asked for in words, it counts as written (B-173)", () => {
  const twice = (more, other = {}) => [plan("p1", "2016-02-02", "Boxing", more), plan("p2", "2016-02-02", "Boxing", { ...more, ...other })];
  assert.equal(count(world({ plans: twice({ source: "you" }) })), 1);
  // Another part of the day, another day or another session is another.
  assert.equal(count(world({ plans: twice({ source: "you" }, { part: "evening" }) })), 2);
  assert.equal(count(world({ plans: twice({ source: "you" }, { date: "2016-02-03" }) })), 2);
  assert.equal(count(world({ plans: twice({ source: "you" }, { what: "Weights" }) })), 2);
  // Not put there by his own hand in the planner: every one of them counts. Beside one of those, the planner's is the same session.
  assert.equal(count(world({ plans: twice({ source: "Advisor" }) })), 2);
  assert.equal(count(world({ plans: twice({ source: "you" }, { source: "Advisor" }) })), 1);
});
