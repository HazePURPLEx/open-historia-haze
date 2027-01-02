/*! Open Historia — tests of the jobs and courses he can take © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/workAndStudy.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { wagesFor, settleCharacterPeriod } from "./character.js";
import { addGameDays, addGameMonths } from "./gameDates.js";
import { grown } from "./growing.js";
import { COURSES, coursesGoing, howFar, JOBS, jobOf, jobsGoing, monthsAt, nextJobs, payLevel, withCourseStarted, withJobLeft, withJobTaken, workedMonths } from "./workAndStudy.js";
import { barValue, BARS, withYourStatsBegun, yourStatRows } from "./yourStats.js";

const DAY = "2016-01-15";
const lifeOf = (bars = {}, { bank = 3000, studies = [], home = "United Kingdom" } = {}) => {
  const world = withYourStatsBegun({ person: { home, stats: [{ key: "fortune", label: "Fortune", kind: "currency", prefix: "£" }, ...yourStatRows()], values: { fortune: bank }, yours: {} }, character: { settings: { fortuneStat: "fortune" }, studies }, schedule: { settings: { home: "London" } } });
  return { ...world, person: { ...world.person, values: { ...world.person.values, ...bars, fortune: bank } } };
};
const job = (world, key) => { for (let month = 1; month <= 12; month += 1) { const date = `2016-${String(month).padStart(2, "0")}-15`; if (jobsGoing(world, date).some((one) => one.key === key && one.fits)) return date; } return ""; };

test("every job and course builds a bar he has, and asks only for bars he has", () => {
  const bars = new Set(BARS.map((bar) => bar.key));
  for (const one of JOBS) { assert.ok(bars.has(one.builds), one.key); for (const stat of Object.keys(one.needs)) assert.ok(bars.has(stat), one.key); }
  for (const one of COURSES) assert.ok(bars.has(one.builds), one.key);
  assert.equal(new Set(JOBS.map((one) => one.key)).size, JOBS.length);
});

test("the list is the same all month, changes on the first, and always has something he can have", () => {
  const world = lifeOf({ fitness: 5, intellect: 5, charm: 5 });
  assert.deepEqual(jobsGoing(world, "2016-01-02"), jobsGoing(world, "2016-01-31"));
  assert.notDeepEqual(jobsGoing(world, "2016-01-31").map((one) => one.key + one.employer), jobsGoing(world, "2016-02-01").map((one) => one.key + one.employer));
  for (let year = 2016; year < 2020; year += 1) for (let month = 1; month <= 12; month += 1) { const all = jobsGoing(world, `${year}-${String(month).padStart(2, "0")}-01`); assert.equal(all.length, 12); assert.equal(all.filter((one) => one.space).length, 3); assert.ok(all.some((one) => one.space && one.fits)); assert.ok(all.filter((one) => one.fits && !one.part).length >= 2); assert.ok(all.filter((one) => one.fits && one.part).length >= 2); }
  assert.equal(nextJobs("2016-12-05"), "2017-01-01"); assert.equal(nextJobs("2016-01-31"), "2016-02-01");
});

test("what he lacks is said, and a job that asks more than he has isn't his", () => {
  const world = lifeOf({ intellect: 90 }), date = Array.from({ length: 24 }, (_, n) => `${2016 + Math.floor(n / 12)}-${String((n % 12) + 1).padStart(2, "0")}-10`).find((day) => jobsGoing(world, day).some((one) => one.key === "robots"));
  assert.ok(date); const robots = jobsGoing(world, date).find((one) => one.key === "robots");
  assert.deepEqual([robots.fits, robots.lacks.degree, robots.lacks.stats.length], [false, true, 0]);
  assert.ok(withJobTaken(world, "robots", date).problem);
});

test("a job taken pays its wages, builds its bar a month at a time, and one full-time job gives way to the next", () => {
  const world = lifeOf({ fitness: 30, charm: 30, leadership: 30 }), date = job(world, "warehouse"); assert.ok(date);
  const { world: hired, problem } = withJobTaken(world, "warehouse", date); assert.equal(problem, undefined);
  const mine = hired.character.jobs[0]; assert.equal(jobOf(mine).key, "warehouse"); assert.equal(mine.status, "working");
  assert.ok(wagesFor(hired.character, date, `${date.slice(0, 8)}22`).amount > 200);
  const end = nextJobs(nextJobs(date)), before = barValue(hired, "fitness"), after = grown(hired, hired, { from: date, to: end });
  assert.ok(after.grew.some((row) => row.stat === "fitness" && /A month at/.test(row.why)), "a month at work counts");
  assert.ok(barValue(after.world, "fitness") >= before + 2);
  // (The same in one skip as in many.)
  const count = (from, to) => workedMonths(hired, from, to).length; assert.equal(count(date, "2017-01-20"), count(date, "2016-11-03") + count("2016-11-03", "2017-01-20")); assert.equal(count(date, addGameDays(date, 27)), 0);
  const next = jobsGoing(hired, end).find((one) => one.fits && !one.part), moved = withJobTaken(hired, next.key, end);
  assert.equal(moved.left, mine.name); assert.deepEqual(moved.world.character.jobs.map((one) => one.status), ["left", "working"]);
  const beside = jobsGoing(moved.world, end).find((one) => one.fits && one.part), both = withJobTaken(moved.world, beside.key, end);
  assert.equal(both.left, ""); assert.equal(both.world.character.jobs.filter((one) => one.status === "working").length, 2);
  assert.equal(withJobLeft(hired, mine.id).world.character.jobs[0].status, "left");
});

test("a course costs its fee, ends on its day and builds its bar once", () => {
  const world = lifeOf({ charm: 25 }), { world: on, paid } = withCourseStarted(world, "", "speaking", DAY);
  assert.equal(paid, 180); assert.equal(on.person.values.fortune, 2820);
  const study = on.character.studies[0]; assert.equal(study.ends, "2016-02-26");
  assert.ok(withCourseStarted(on, "", "boxing", DAY).problem, "one at a time");
  assert.deepEqual(howFar(study, "2016-02-05"), { part: 0.5, left: 21 });
  const done = settleCharacterPeriod(on, "", DAY, "2016-03-01").world; assert.equal(done.character.studies[0].status, "finished");
  const after = grown(on, done, { from: DAY, to: "2016-03-01" }); assert.ok(after.grew.some((row) => row.stat === "charm" && row.by >= 5)); assert.ok(!after.grew.some((row) => row.stat === "intellect"));
  assert.ok(!coursesGoing(done, "2016-03-01").some((one) => one.key === "speaking"));
  assert.ok(withCourseStarted(lifeOf({}, { bank: 20 }), "", "speaking", DAY).problem);
});

test("pay goes by where he lives", () => {
  assert.equal(payLevel("United Kingdom"), 1); assert.ok(payLevel("Switzerland") > 1.3); assert.ok(payLevel("India") < 0.2); assert.equal(payLevel("Nowhere"), 1);
});

test("months in one job open the next without the points it asks of others, also after that job has ended", () => {
  const world = lifeOf({ fitness: 5 }), date = job(world, "warehouse"), hired = withJobTaken(world, "warehouse", date).world, id = hired.character.jobs[0].id, lead = (given, on) => { for (let n = 0; n < 24; n += 1) { const day = addGameMonths(on, n), one = jobsGoing(given, day).find((going) => going.key === "team"); if (one) return one; } return null; };
  assert.equal(lead(world, date).fits, false); assert.equal(monthsAt(hired, "warehouse", addGameDays(date, 20)), 0); assert.equal(monthsAt(hired, "warehouse", addGameMonths(date, 1)), 1);
  const left = withJobLeft(hired, id, addGameMonths(date, 1)).world, soon = withJobLeft(hired, id, addGameDays(date, 20)).world;
  assert.equal(lead(left, addGameMonths(date, 1)).fits, true); assert.equal(lead(soon, addGameMonths(date, 1)).fits, false);
  assert.deepEqual(lead(hired, date).ways.map((way) => way.key), ["warehouse", "courier"]);
  for (const one of JOBS) for (const next of one.leads) { assert.ok(JOBS.some((other) => other.key === next && other.pay > one.pay), `${one.key} to ${next}`); assert.ok(one.after > 0); }
});
