// Run the tests: node --test src/runtime/saidDay.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { fileCharacterReply, normalizeCharacter } from "./character.js";
import { applyDealOps, normalizeDeals, readDealLines } from "./deals.js";
import { applyScienceOps, readScienceLines } from "./science.js";
import { applyInvestorOps, readInvestorLines } from "./investors.js";
import { saidDay } from "./saidDay.js";
import { applyVentureOps, readVentureLines } from "./ventures.js";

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
