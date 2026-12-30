/*! Open Historia — what he does builds him: people, learning and his lives: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/growingLife.test.js
import assert from "node:assert/strict";
import { test } from "node:test";
import { addGameDays } from "./gameDates.js";
import { grown } from "./growing.js";
import { standsBehind } from "./growingLife.js";
import { movePersonStat, readPersonLines } from "./person.js";
import { advisorScheduleBlock, periodPlan, settleRoutines, skipScheduleBlock, whereaboutsBlock, withPlanAsRoutine } from "./schedule.js";
import { BARS, barValue, formOf, LIVES, POWER_CONTROL, withUnpaid, withYourStatsBegun, yourStatRows } from "./yourStats.js";

const KEYS = [...BARS, ...LIVES, POWER_CONTROL].map((one) => one.key), DAY = "2016-01-10", TO = "2016-01-20", player = "Me";
const world = (more = {}, values = {}) => withYourStatsBegun({ person: { home: "United Kingdom", stats: yourStatRows(), values: { ...Object.fromEntries(KEYS.map((key) => [key, 0])), ...values } }, character: { cash: 0, turf: [], rivals: [], powers: [{ name: "Mend" }] }, ...more });
const built = (now) => Object.fromEntries(KEYS.map((key) => [key, barValue(now, key)]).filter(([, value]) => value));
const between = (before, change) => grown(before, { ...before, ...change }, { to: TO, player }).world;
const circle = (...people) => ({ circle: { people: people.map((one) => ({ id: one.name, group: "people", status: "active", ...one })) } });

test("somebody met, somebody who matters, somebody grown close, a favour owed: each once", () => {
  const start = world({ ...circle({ name: "Ann Lee" }), politicalActors: { byPolity: { Borduria: { leader: { name: "Olaf Berg" } } } } }), met = between(start, circle({ name: "Ann Lee", met: "at the gym" }));
  assert.deepEqual(built(met), { charm: 1 });
  assert.deepEqual(built(between(met, circle({ name: "Ann Lee", met: "at the gym", standing: "close" }))), { charm: 5 });
  assert.deepEqual(built(between(start, circle({ name: "Ann Lee" }, { name: "Olaf Berg", met: "in Borduria" }))), { charm: 1, connections: 4 });
  assert.deepEqual(built(between(start, circle({ name: "Ann Lee" }, { name: "Bo Tate", met: "x", role: "the richest banker in London" }))), { charm: 1 }, "never by what a card says they do");
  const owes = between(start, circle({ name: "Ann Lee", owes: "a favour" }));
  assert.deepEqual(built(owes), { connections: 2, architect: 2 });
  assert.deepEqual(built(between(owes, circle({ name: "Ann Lee", owes: "a bigger favour" }))), built(owes));
});
test("a date or a plan kept with somebody; one alone, or missed, is nothing to Charm", () => {
  const plan = (more) => ({ schedule: { plans: [{ id: "p", date: DAY, what: "Dinner", with: "Ann Lee", status: "planned", ...more }] } }), start = world(plan({}));
  const kept = between(start, plan({ status: "done" }));
  assert.deepEqual(built(kept), { charm: 1.5 }); assert.equal(kept.person.yours.log[0].on, DAY);
  assert.deepEqual(built(between(start, plan({ status: "missed" }))), {}); assert.deepEqual(built(between(world(plan({ with: "" })), plan({ with: "", status: "done" }))), {});
});
test("a gym, a study and a powers' session he planned himself count as a routine's do, once each (B-542)", () => {
  const entries = [{ id: "r", kind: "routine", what: "Boxing", every: "daily", builds: "fitness +4", active: true }, { id: "q", kind: "routine", what: "Piano", every: "Monday", builds: "", active: true }];
  const plans = (status, ...some) => ({ schedule: { entries, plans: some.map(([what, kind, part = "", more = {}], at) => ({ id: `p${at}`, date: DAY, what, kind, part, status, ...more })) } });
  const after = (...some) => built(between(world(plans("planned", ...some)), plans("done", ...some)));
  assert.deepEqual(after(["Gym session", "training"]), { fitness: 1.3 });
  assert.deepEqual(after(["Study on my own", "study"]), { intellect: 1.3 });
  assert.deepEqual(after(["Train Mend", "training"]), { ringControl: 1.3 });
  assert.deepEqual(after(["Gym session", "training", "morning", { source: "you" }], ["Gym session", "training", "morning", { source: "you" }], ["Gym session", "training", "evening", { source: "you" }]), { fitness: 2.6 }, "the same morning twice is one");
  assert.deepEqual(after(["Boxing", "training"]), {}, "his routine counts that day already");
  assert.deepEqual(after(["Piano", "training"]), {}, "a routine that builds nothing");
  assert.deepEqual(built(between(world(plans("planned", ["Gym session", "training"])), plans("missed", ["Gym session", "training"]))), {});
});
test("a course finished, research found, something built by its size", () => {
  const start = world({ character: { powers: [], studies: [{ id: "s", name: "Law", status: "attending" }], builds: [{ id: "b", name: "Titan", size: "machine", mark: 1, status: "building", ready: DAY }] } });
  assert.deepEqual(built(between(start, { character: { ...start.character, studies: [{ id: "s", name: "Law", status: "finished", ends: DAY }] } })), { intellect: 5 });
  assert.deepEqual(built(between(start, { science: { discoveries: [{ name: "Robotics", date: DAY }, { name: "Basics", known: true }] } })), { intellect: 5 });
  const done = (size) => ({ character: { ...start.character, builds: [{ ...start.character.builds[0], size, status: "ready" }] } });
  assert.deepEqual(["gadget", "robot", "machine", "colossus"].map((size) => built(between(start, done(size))).intellect), [2, 4, 8, 8]);
});
test("a planned session made weekly counts each time as it did once, once a day, and the AI is told nothing more", () => {
  const plans = [["Gym session", "training"], ["Study on my own", "study"], ["Train Mend", "training"], ["Rest day", "rest"]].map(([what, kind], at) => ({ id: `p${at}`, date: DAY, part: "morning", what, kind, status: "planned" }));
  const start = world({ schedule: { plans } }), weekly = { ...start, schedule: plans.reduce((s, plan) => withPlanAsRoutine(s, plan.id, DAY), start.schedule) };
  const run = (now, from, to) => settleRoutines(now, periodPlan(now, from, to), { player }).world, four = addGameDays(DAY, 28), whole = run(weekly, addGameDays(DAY, -1), addGameDays(four, -1));
  assert.deepEqual(built(whole), { fitness: 5.2, intellect: 5.2, ringControl: 5.2 });
  assert.deepEqual(built(Array.from({ length: 28 }, (_, at) => addGameDays(DAY, at - 1)).reduce((now, day) => run(now, day, addGameDays(day, 1)), weekly)), built(whole), "the same however the days are cut");
  assert.deepEqual(["fitness", "intellect", "ringControl", "charm"].map((key) => standsBehind(weekly, key)), [true, true, true, false], "and nothing eases while it is kept up");
  // The same session planned again on the routine's own day is the routine's; on another day it counts.
  const again = (date, status) => ({ schedule: { ...weekly.schedule, plans: plans.slice(0, 3).map((plan) => ({ ...plan, id: `again-${plan.id}`, date, status })) } });
  assert.deepEqual(built(between({ ...weekly, ...again(DAY, "planned") }, again(DAY, "done"))), {});
  assert.deepEqual(built(between({ ...weekly, ...again("2016-01-12", "planned") }, again("2016-01-12", "done"))), { fitness: 1.3, intellect: 1.3, ringControl: 1.3 });
  // One to train a power that was weekly before routines kept their kind (or that he wrote so himself) counts too.
  const before = { ...weekly, schedule: { ...weekly.schedule, entries: weekly.schedule.entries.map(({ trains, ...entry }) => entry) } };
  assert.deepEqual(built(run(before, addGameDays(DAY, -1), addGameDays(four, -1))), { ringControl: 5.2 });
  assert.ok(weekly.schedule.entries.some((entry) => entry.trains)); for (const told of [(one) => advisorScheduleBlock(one, DAY), (one) => whereaboutsBlock(one, DAY), (one) => skipScheduleBlock(one, DAY, TO)]) assert.equal(told(weekly), told(before));
});
test("each session of a routine counts by the one figure for it, on its day, and the same however the days are cut", () => {
  const start = world({ schedule: { entries: [{ id: "g", kind: "routine", what: "The gym", every: "Mon, Wed and Fri", builds: "Fitness +9, Charm +2", active: true }, { id: "r", kind: "routine", what: "The ring", every: "daily", builds: "Power control +1", active: true }] } }, { fitness: 10 });
  const run = (now, from, to) => settleRoutines(now, periodPlan(now, from, to), { player }), whole = run(start, "2016-01-01", "2016-01-29"), days = Array.from({ length: 28 }, (_, at) => addGameDays("2016-01-01", at));
  assert.equal(barValue(whole.world, "fitness"), Math.round((10 + 12 * 1.3) * 10) / 10); assert.ok(Math.abs(barValue(whole.world, "charm") - 2) < 0.05); assert.equal(barValue(whole.world, "ringControl"), Math.round(28 * 1.3 * 10) / 10);
  assert.deepEqual(whole.gains.map((one) => one.stat), ["Fitness", "Charm", "Power control"]);
  const cut = days.reduce((now, day) => run(now, day, addGameDays(day, 1)).world, start);
  for (const key of ["fitness", "charm", "ringControl"]) assert.equal(barValue(cut, key), barValue(whole.world, key), key);
  assert.deepEqual(whole.world.schedule.built, {}, "nothing of it fades by the old way");
});
test("a routine that only names a bar its sessions train builds it, and what it was kept is never more than it was due (B-473, B-474)", () => {
  const start = world({ schedule: { entries: [{ id: "g", kind: "routine", what: "Gym", every: "mon, wed, fri", builds: "Fitness", active: true }, { id: "p", kind: "routine", what: "Papers", every: "tue", builds: "his mood", active: true }] } }, { fitness: 10 });
  const done = settleRoutines(start, periodPlan(start, "2016-01-31", "2016-02-29"), { player });
  assert.equal(barValue(done.world, "fitness"), Math.round((10 + 13 * 1.3) * 10) / 10);
  assert.deepEqual(done.kept, [{ what: "Gym", sessions: 13, of: 13 }]);
  const old = { ...start, person: { ...start.person, yours: undefined } };
  assert.deepEqual(settleRoutines(old, periodPlan(old, "2016-01-31", "2016-02-29"), { player }).kept, []);
});
test("the Warlord takes, the Architect arranges, the Paragon is loved and hides the rest", () => {
  const start = world({ household: {} }), home = (household) => between(start, { household }), sheet = (more) => between(start, { character: { ...start.character, ...more } });
  assert.deepEqual(built(sheet({ rivals: [{ name: "Kelvin", status: "broken" }] })), { warlord: 5 });
  assert.deepEqual(built(sheet({ gifts: [{ id: "g", name: "Clean water", status: "released" }] })), { paragon: 6 }); assert.deepEqual(built(sheet({ gifts: [{ id: "g", name: "Clean water", status: "made" }] })), {});
  assert.deepEqual(built(home({ brides: [{ id: "b", name: "Ann Lee", since: DAY }] })), { paragon: 5 });
  assert.deepEqual(built(home({ lovers: [{ id: "l", name: "Ann Lee", status: "ongoing", voice: "architect", cheatingOn: "Bo", reach: ["money", "police"] }] })), { architect: 15, paragon: 3 });
  assert.deepEqual(built(home({ lovers: [{ id: "l", name: "Ann Lee", status: "ongoing", cheatingOn: "Bo", partnerKnows: "knows" }] })), {});
  assert.deepEqual(built(home({ children: [{ id: "k", name: "Tom", mother: "Ann Lee", born: DAY }] })), { warlord: 5 });
  assert.deepEqual(built(home({ children: [{ id: "k", name: "Tom", mother: "Ann Lee", born: DAY, raisedBy: "Bo", secret: true }] })), { architect: 6, paragon: 3 });
  assert.deepEqual(built(home({ brides: [{ id: "b", name: "Ann Lee" }], children: [{ id: "k", name: "Tom", mother: "Ann Lee", born: DAY }] })), { paragon: 11 });
  const cult = home({ cults: [{ id: "c", name: "The Quiet", secret: true }] }); assert.deepEqual(built(cult), { paragon: 3 });
  assert.deepEqual(built(between(between(cult, { household: {} }), { household: { cults: [{ id: "c", name: "The Quiet", secret: true }] } })), { paragon: 3 }, "once");
});
test("left alone for 35 days, with nothing of his behind it, a bar eases a point a week, never under where he began", () => {
  const start = world({}, { fitness: 20 }), up = grown(start, { ...start, person: { ...start.person, values: { ...start.person.values, fitness: 30 }, yours: { ...start.person.yours, last: { fitness: "2016-01-01" } } } }, { to: "2016-01-01", player }).world;
  const skip = (now, from, to) => grown(now, now, { from, to, player }).world, at = (now) => barValue(now, "fitness");
  assert.equal(at(skip(up, "2016-01-01", "2016-02-11")), 30); assert.equal(at(skip(up, "2016-01-01", "2016-02-12")), 29); assert.equal(at(skip(up, "2016-01-01", "2016-03-04")), 26);
  assert.equal(at(skip(up, "2016-01-01", "2017-01-01")), 20, "where he began");
  const days = Array.from({ length: 63 }, (_, n) => addGameDays("2016-01-01", n)), cut = days.reduce((now, day) => skip(now, day, addGameDays(day, 1)), up);
  assert.equal(at(cut), at(skip(up, "2016-01-01", "2016-03-04")));
  assert.match(skip(up, "2016-01-01", "2016-03-04").person.yours.log.at(-1).why, /Left alone/);
  const home = grown(up, up, { from: "2016-01-01", to: "2020-01-01", player, away: true }).world;
  assert.equal(at(home), 30, "years in space with the Earth stopped leave nothing alone"); assert.equal(at(skip(home, "2020-01-01", "2020-01-30")), 30);
  const gym = { ...up, schedule: { entries: [{ id: "g", kind: "routine", what: "The gym", every: "daily", builds: "Fitness +9", active: true }] } };
  assert.equal(at(skip(gym, "2016-01-01", "2016-06-01")), 30, "a routine keeps it up");
  assert.equal(at(skip(skip(gym, "2016-01-01", "2016-06-01"), "2016-06-01", "2016-06-30")), 30);
});
test("what he still has keeps each bar up", () => {
  const high = (more) => { const start = world(more, {}); return { ...start, person: { ...start.person, values: Object.fromEntries(KEYS.map((key) => [key, 50])), yours: { ...start.person.yours, last: Object.fromEntries(KEYS.map((key) => [key, "2016-01-01"])) } } }; };
  const after = (more) => { const now = high(more), end = grown(now, now, { from: "2016-01-01", to: "2016-06-01", player }).world; return KEYS.filter((key) => barValue(end, key) >= 50); };
  assert.deepEqual(after({}), ["reputation"], "his bills are paid");
  assert.deepEqual(after(circle({ name: "Ann Lee", standing: "close", met: "x", owes: "a favour" })), ["charm", "connections", "reputation"]);
  const sheet = { cash: 0, rivals: [], powers: [{ name: "Mend" }] };
  assert.deepEqual(after({ character: { ...sheet, turf: [{ id: "t", name: "Sutton", area: "sutton", kind: "streets", status: "held", stages: [] }] } }), ["reputation", "leadership", "underworld", "warlord"]);
  assert.deepEqual(after({ ventures: { ventures: [{ id: "v", name: "Pocket", stage: "growing", staff: 2 }] } }), ["reputation", "business", "leadership"]);
  assert.deepEqual(after({ character: { ...sheet, turf: [], movements: [{ name: "Fair Rents" }] } }), ["reputation", "politicalInfluence", "paragon"]);
  assert.deepEqual(after({ character: { ...sheet, turf: [], businesses: [{ name: "Pocket Ltd", directors: [{ name: "Ann", posts: ["him"] }] }] } }), ["publicProfile", "reputation"]);
  const behind = withUnpaid(high({}), "2016-05-20"); assert.ok(barValue(grown(behind, behind, { from: "2016-01-01", to: "2016-06-01", player }).world, "reputation") < 50);
});
test("a paid month, time with his family and days away put him on form", () => {
  const start = world({ ...circle({ name: "Nan", stage: "family" }), schedule: { plans: [{ id: "p", date: "2016-01-30", what: "Tea", with: "Nan", status: "planned" }], entries: [{ id: "w", kind: "work", what: "Work", every: "weekdays", active: true }], diary: [] } });
  const done = { ...start, schedule: { ...start.schedule, plans: [{ ...start.schedule.plans[0], status: "done" }], diary: [{ date: "2016-01-31", items: [], nights: [], status: "away" }, { date: "2016-01-29", items: [], nights: [], status: "done" }, { date: "2016-02-01", items: ["Work"], nights: [], status: "done" }] } };
  const at = (bills, change) => formOf(grown(start, change, { from: "2016-01-02", to: "2016-02-01", player, bills }).world, "2016-02-01");
  assert.equal(at(false, start), 0); assert.equal(at(true, start), 30); assert.ok(at(true, done) > 40);
});
test("press, research and a line of the story keep their day and their reason too", () => {
  const start = world({}, { publicProfile: 10 }), told = readPersonLines(start, "stat | Fame | +4 | the rescue was on every screen", { date: DAY, tagged: false, player }).world;
  assert.deepEqual(told.person.yours.log, [{ on: DAY, stat: "publicProfile", why: "the rescue was on every screen", by: 4, times: 1 }]); assert.equal(told.person.yours.last.publicProfile, DAY);
  assert.equal(movePersonStat(start, "Public profile", 2).after, 12, "by its old name");
});

test("a year left alone is no month's fall: what came about over longer shows a month's share", async () => {
  const { lastMonth, lately } = await import("./yourStats.js");
  const { withEased } = await import("./growingLife.js");
  const { yourStatRows } = await import("./yourStats.js");
  const person = { name: "Rowan Marsh", stats: yourStatRows(), values: { fitness: 60 }, yours: { began: { fitness: 20 }, last: { fitness: "2016-01-01" }, log: [] } };
  const after = withEased({ person }, { from: "2016-01-01", to: "2017-01-01" });
  const [row] = lately(after, "fitness"), shown = lastMonth(after, "fitness", "2017-01-01");
  assert.ok(row.by < -10 && row.over === 366, JSON.stringify(row));
  assert.ok(shown.by < 0 && Math.abs(shown.by - (row.by * 30) / 366) < 0.02, JSON.stringify(shown));
  const week = withEased({ person: { ...person, yours: { ...person.yours, last: { fitness: "2015-11-01" } } } }, { from: "2016-01-01", to: "2016-01-15" });
  assert.equal(lastMonth(week, "fitness", "2016-01-15").by, lately(week, "fitness")[0].by);
});

test("a name already in what he planned isn't said twice", async () => {
  const { lifeGrown } = await import("./growingLife.js");
  const world = (status) => ({ person: null, schedule: { plans: [{ id: "p", date: "2016-01-03", what: "See Harriet Penrose", with: "Harriet Penrose", status }, { id: "q", date: "2016-01-04", what: "Lunch", with: "Kane Okoro", status }] } });
  assert.deepEqual(lifeGrown(world("planned"), world("done")).filter((fact) => fact.what === "dateKept").map((fact) => fact.why), ["See Harriet Penrose", "Lunch with Kane Okoro"]);
});
