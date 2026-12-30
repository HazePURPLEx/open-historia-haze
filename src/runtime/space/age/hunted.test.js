/*! Open Historia — a ship somebody pays to have brought down: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { spaceHolds } from "./credits.js";
import { settleSpace } from "../program.js";
import { huntOf, withHunted } from "./hunted.js";
import { jobBy, jobsOf, vesselBy, withJobTaken } from "./jobs.js";
import { ageOf } from "./record.js";
import { pricesOn } from "./wanted.js";

const ME = "Zed Smith", NOW = "2060-02-01", holds = (id, name, place, people) => ({ id, name, place, since: "2050-01-01", people });
const world = (rules = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 1e6 } }, character: { settings: { fortuneStat: "fortune" } }, builtInRules: rules,
  science: { discoveries: ["Rocketry", "Reusable Rockets", "Life Support", "Living off the Land", "Nuclear Engine", "Fusion Engine"].map((name) => ({ name, date: "2020-01-01" })) },
  hisSpace: { on: "2060-01-01", bases: [], age: { credits: 1e6 / 1000, on: "2060-01-01", tree: { found: ["Orbital Dock", "Antimatter Engine", "Warp One"].map((name) => ({ name, on: "2050-01-01" })) }, pilot: { ships: [{ id: "own-1", kind: "kestrel", on: "2060-01-01" }], flies: "own-1" },
    others: { carriers: { kind: "firm", name: "The Ring Company", holds: [holds("h1", "Tethys Yard", "saturn", 4000), holds("h2", "Redwater", "mars", 90000)] }, crows: { kind: "band", name: "The Crows", holds: [holds("h3", "Low Harbour", "jupiter", 300)] } } } },
});
// Two hunts hang there after a month: the company pays for a ship of the Crows, and they for one of the company's.
const taken = (party, rules) => { const now = settleSpace(world(rules), ME, "2060-01-01", NOW).world, job = jobsOf(now).find((one) => one.kind === "hunt" && vesselBy(now, one.goal.target).party === party); return { job, now: withJobTaken(now, job.id, { date: NOW, at: "" }).world }; };
const ended = (fight, { won = true, downed = fight.sides[1].ships, his = {} } = {}) => ({ won: won ? "you" : fight.sides[1].party, how: won ? "won" : "beaten", seconds: 60, his: 1, hit: { hard: 0, where: [] }, sides: [{ party: "you", name: "", ships: {}, downed: his, fled: 0 }, { ...fight.sides[1], downed, fled: 0 }] });
const fought = (now, job, fight, result) => withHunted(now, ME, { job, fight, result, ship: "own-1" }, NOW);

test("the ship of a job comes with a few small ones, of whoever it belongs to", () => {
  const { now, job } = taken("other:crows"), fight = huntOf(now, job, NOW); assert.deepEqual(fight.sides[1].ships, { gunboat: 1, raider: 2 }); assert.equal(fight.sides[1].lead, "gunboat"); assert.equal(fight.sides[1].name, "The Crows"); assert.deepEqual(fight.sides[0].ships, {}); assert.equal(fight.place, vesselBy(now, job.goal.target).at);
  const other = taken("other:carriers"); assert.deepEqual(huntOf(other.now, other.job, NOW).sides[1].ships, { gunboat: 1, fighter: 2 });
  const alone = taken("other:crows", { "b-hunted": 0 }); assert.deepEqual(huntOf(alone.now, alone.job, NOW).sides[1].ships, { gunboat: 1 });
  const rescue = jobsOf(now).find(({ kind }) => kind === "deliver"); assert.equal(huntOf(now, rescue, NOW), null);
});
test("once it is down the job is paid, by itself and once", () => {
  const { now, job } = taken("other:crows"), fight = huntOf(now, job, NOW), came = fought(now, job, fight, ended(fight)), row = ageOf(came.world).battles.at(-1);
  assert.deepEqual(row.downed.filter(({ vessel }) => vessel), [{ party: "other:crows", ship: "gunboat", many: 1, vessel: job.goal.target }]); assert.equal(came.pay, job.pays.money); assert.equal(jobBy(came.world, job.id).state, "done"); assert.ok(came.won);
  assert.equal(spaceHolds(came.world, ME) - spaceHolds(now, ME), came.pay + came.battle.money); assert.equal(ageOf(came.world).told.filter(({ what, id }) => what === "job" && id === job.id).length, 1);
  const later = settleSpace(came.world, ME, NOW, "2060-02-10").world; assert.equal(ageOf(later).told.filter(({ what, id }) => what === "job" && id === job.id).length, 1);
});
test("beaten, he wakes somewhere else and the job is still his; with it down before he was, it is paid all the same", () => {
  const { now, job } = taken("other:crows"), fight = huntOf(now, job, NOW), lost = fought(now, job, fight, ended(fight, { won: false, downed: { raider: 1 } }));
  assert.equal(jobBy(lost.world, job.id).state, "taken"); assert.equal(lost.pay, 0); assert.ok(lost.wakes.name); assert.ok(!lost.won); assert.ok(huntOf(lost.world, job, NOW)); assert.match(lost.row.says, /still yours/);
  const both = fought(now, job, fight, ended(fight, { won: false, downed: { gunboat: 1 } })); assert.equal(both.pay, job.pays.money); assert.ok(both.wakes);
});
test("beaten with the loads of another job aboard, that job is lost with them", () => {
  const { now, job } = taken("other:crows"), other = jobsOf(now).find(({ kind }) => kind === "deliver"), both = withJobTaken(now, other.id, { date: NOW, at: other.at }).world, fight = huntOf(both, job, NOW); assert.ok(ageOf(both).pilot.hold.length);
  const lost = fought(both, job, fight, ended(fight, { won: false, downed: {} })); assert.equal(ageOf(lost.world).pilot.hold, undefined); assert.equal(jobBy(lost.world, other.id).state, "failed"); assert.equal(jobBy(lost.world, job.id).state, "taken"); assert.ok(lost.wakes.lost);
  assert.equal(jobBy(fought(both, job, fight, ended(fight)).world, other.id).state, "taken");
});
test("a price is on his head once he brings down a ship against its owner's law", () => {
  const { now, job } = taken("other:carriers"), fight = huntOf(now, job, NOW), { world: done } = fought(now, job, fight, ended(fight)); assert.equal(job.law, "other:carriers"); assert.deepEqual(pricesOn(done, NOW).map(({ from }) => from), ["other:carriers"]); assert.deepEqual(pricesOn(fought(now, job, fight, ended(fight, { won: false, downed: {} })).world, NOW), []);
});
