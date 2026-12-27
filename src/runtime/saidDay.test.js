// Run the tests: node --test src/runtime/saidDay.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { fileCharacterReply, normalizeCharacter } from "./character.js";
import { applyDealOps, normalizeDeals, readDealLines } from "./deals.js";
import { applyScienceOps, readScienceLines } from "./science.js";
import { applyInvestorOps, readInvestorLines } from "./investors.js";
import { saidDay, saidMonth, saidWhen } from "./saidDay.js";
import { fileScheduleReply } from "./schedule.js";
import { applyVentureOps, fileVentureReply, readVentureLines } from "./ventures.js";

const FRIDAY = "2016-01-01";

test("a day is read as it is written", () => {
  for (const [said, day] of [["2016-03-03", "2016-03-03"], ["3 March", "2016-03-03"], ["March 3, 2017", "2017-03-03"], ["today", FRIDAY], ["tomorrow", "2016-01-02"], ["next Friday", "2016-01-08"], ["Monday", "2016-01-04"], ["in two weeks", "2016-01-15"], ["in a month", "2016-02-01"], ["the spring", ""], ["for 3 days", ""], ["", ""]])
    assert.equal(saidDay(said, FRIDAY), day, said);
});

test("a release told for a day waits for it, and a launch in words has its day", () => {
  const start = { ventures: [{ id: "w", name: "Wave", kind: "app", stage: "growing" }, { id: "z", name: "Zed", kind: "app", stage: "building" }] };
  const file = (line) => applyVentureOps(start, readVentureLines(line), { date: FRIDAY }).ventures.ventures;
  const release = (day) => { const { date, status } = file(`[VENTURE] release | name: Wave | what: v2 | date: ${day}`)[0].releases[0]; return [status, date]; };
  assert.deepEqual(release("3 March"), ["planned", "2016-03-03"]);
  assert.deepEqual(release("tomorrow"), ["planned", "2016-01-02"]);
  assert.equal(release("the spring")[0], "planned");
  assert.deepEqual(release("today"), ["out", FRIDAY]);
  assert.deepEqual(release("now"), ["out", FRIDAY]);
  const launch = (said) => file(`[VENTURE] update | name: Zed | launch: ${said}`)[1].launch;
  assert.equal(launch("3 March"), "2016-03-03");
  assert.equal(launch("hold until 3 March"), "hold");
});

test("regular money begins and ends on the days told, on a line of its own too", () => {
  const start = { character: { regular: [{ name: "Paper", kind: "cost", amount: 7, every: "week" }] } };
  const file = (line, date = FRIDAY) => normalizeCharacter(fileCharacterReply(start, `[CHARACTER] ${line}`, { player: "Rowan Marsh", date }).world.character).regular.at(-1);
  assert.equal(file("regular add | name: Rent | amount: 500 | every: month | from: 1 February").from, "2016-02-01");
  assert.equal(file("regular add | name: Rent | amount: 500 | every: month | from: 1 January", "2016-01-09").from, "2016-01-01");
  assert.equal(file("regular update | name: Paper | until: 2016-06-01").until, "2016-06-01");
  assert.equal(file("regular update | name: Paper | until: 1 June").until, "2016-06-01");
  assert.equal(file("regular update | name: Paper | amount: 9").until, "");
});

test("a deal's days are kept, and a line that shortens their name is about the deal he has", () => {
  const file = (record, line) => applyDealOps(record, readDealLines(line), { date: FRIDAY }).deals;
  const start = file(normalizeDeals({}), "[DEAL] add | with: Northgate Media | about: a film | starts: 1 February");
  assert.equal(start.deals[0].starts, "2016-02-01");
  const offered = file(start, "[DEAL] offer | with: Northgate | from: them | once: 5000");
  assert.deepEqual(offered.deals.map((deal) => [deal.with, deal.offers.theirs?.once]), [["Northgate Media", 5000]]);
  // Another party, a new deal, and a name that could be two: never guessed.
  assert.equal(file(start, "[DEAL] offer | with: Northern Rail | from: them | once: 5").deals.length, 2);
  assert.equal(file(start, "[DEAL] add | with: Northgate | about: a book").deals.length, 2);
  const two = file(start, "[DEAL] add | with: Northgate Foods | about: a van");
  assert.equal(file(two, "[DEAL] offer | with: Northgate | from: them | once: 5").deals.length, 3);
});

test("a lab's and a scientist's marks out of something are as much of the game's", () => {
  const start = { labs: [{ name: "Area 9", quality: 40 }] };
  const file = (line) => applyScienceOps(start, readScienceLines(line), { date: FRIDAY }).science;
  assert.equal(file("[SCIENCE] lab update | name: Area 9 | quality: 60/100").labs[0].quality, 30);
  assert.equal(file("[SCIENCE] lab update | name: Area 9 | quality: 45").labs[0].quality, 45);
  assert.equal(file("[SCIENCE] lab update | name: Area 9 | quality: excellent").labs[0].quality, 40);
  assert.equal(file("[SCIENCE] scientist add | name: Dr Roe | skill: 8 out of 10").scientists[0].skill, 20);
});

test("what an investor's line asks and cannot be done is told, and nothing moves", () => {
  const world = { character: { businesses: [{ name: "Nova Ltd", stake: 100, value: 1000 }] } };
  for (const line of ["[INVESTOR] float | company: Nova Ltd | percent: 20", "[INVESTOR] accept | who: Northgate Capital", "[INVESTOR] sell | company: Nova Ltd | percent: 10"]) {
    const done = applyInvestorOps(world, readInvestorLines(line), { date: FRIDAY, player: "Rowan Marsh" });
    assert.deepEqual([done.changed, done.notes.length, done.warnings.length], [false, 0, 1], line);
  }
});

test("a month or a week is a day to begin from, for a launch, a release, a job and a deal", () => {
  const today = "2016-01-09";
  for (const [said, day] of [["in March", "2016-03-01"], ["March 2017", "2017-03-01"], ["mid-March", "2016-03-15"], ["the end of February", "2016-02-29"], ["next month", "2016-02-01"], ["next week", "2016-01-11"], ["in January", "2016-01-31"], ["3 March", "2016-03-03"],
    ["after March", ""], ["March or April", ""], ["the spring", ""], ["soon", ""]]) assert.equal(saidWhen(said, today), day, said);
  assert.equal(saidMonth("December", today, { past: true }), "2015-12-01");
  assert.equal(saidMonth("March", "-0044-02-10"), "-0044-03-01");
  const start = { ventures: { ventures: [{ id: "w", name: "Wave", kind: "app", stage: "growing" }, { id: "z", name: "Zed", kind: "app", stage: "building" }] } };
  const file = (line) => fileVentureReply(start, line, { date: today });
  assert.equal(file("[VENTURE] update | name: Zed | launch: in March").world.ventures.ventures[1].launch, "2016-03-01");
  assert.equal(file("[VENTURE] release | name: Wave | what: v2 | date: next month").world.ventures.ventures[0].releases[0].date, "2016-02-01");
  const deal = applyDealOps(normalizeDeals({}), readDealLines("[DEAL] add | with: Northgate Media | about: a film | starts: March 2016"), { date: today }).deals.deals[0];
  assert.equal(deal.starts, "2016-03-01");
  const rent = (from) => normalizeCharacter(fileCharacterReply({ character: {} }, `[CHARACTER] regular add | name: Rent | amount: 500 | every: month | from: ${from}`, { player: "Rowan Marsh", date: today }).world.character).regular[0].from;
  assert.deepEqual([rent("January"), rent("March")], ["2016-01-01", "2016-03-01"]);
});

test("a launch or a release for a day that can't be read says so, and a month is no day for a plan", () => {
  const start = { ventures: { ventures: [{ id: "w", name: "Wave", kind: "app", stage: "growing" }, { id: "z", name: "Zed", kind: "app", stage: "building", launch: "2016-05-01" }] } };
  const file = (line) => fileVentureReply(start, line, { date: FRIDAY });
  const launch = file("[VENTURE] update | name: Zed | launch: when it feels right");
  assert.deepEqual([launch.world.ventures.ventures[1].launch, launch.warnings], ["2016-05-01", ['Zed: "when it feels right" is not a day the game can read, so its launch day is as it was']]);
  assert.deepEqual(file("[VENTURE] release | name: Wave | what: v2 | date: the spring").warnings, ['Wave: "the spring" is not a day the game can read, so "v2" has no day of its own']);
  assert.deepEqual(file("[VENTURE] release | name: Wave | what: v2 | date: now").warnings, []);
  assert.deepEqual(file("[VENTURE] update | name: Zed | launch: hold").warnings, []);
  const plan = fileScheduleReply({ schedule: {} }, "[SCHEDULE] plan add | date: in March | what: Dinner", { date: FRIDAY });
  assert.equal(plan.warnings.length, 1);
});
