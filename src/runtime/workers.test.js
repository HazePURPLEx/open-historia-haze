// His robots: builds that hold a job, squads, and the little one (workers.js). Run with: node --test src/runtime/workers.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { advisorCharacterBlock, applyCharacterOps, characterSheetText, normalizeCharacter, readCharacterLines, skipCharacterBlock, withBuildsDone } from "./character.js";
import { splitHisLines } from "./hisActionLines.js";
import { COMPANION, companionOf, couldWork, headsOf, isWorker, withCompanionFound, withWorkerDeeds, workersOf, workersText } from "./workers.js";
import { keepBuilds, normalizeBuild } from "./workshopRecords.js";

const day = "2016-03-01", later = "2016-03-20";
const sheet = (more = {}) => normalizeCharacter({ powers: [{ name: "Robotic Master", act: "build" }], ...more });
const file = (character, lines, options = {}) => applyCharacterOps(character, readCharacterLines([lines].flat().map((line) => `[CHARACTER] ${line}`).join("\n")), { date: day, ...options });
const squad = (quantity = 40) => withBuildsDone(file(sheet(), `build add | name: Sentinels | does: carry and guard | size: robot | quantity: ${quantity}`).character, later);
const one = (character, name) => (character.builds || []).find((build) => build.name === name);
const item = (character, name) => character.possessions.find((entry) => entry.name === name);

test("forty robots cost forty lots of parts and take two days, and are one squad", () => {
  const begun = file(sheet(), "build add | name: Sentinels | does: carry and guard | size: robot | quantity: 40");
  assert.equal(begun.delta, -18000);
  assert.match(begun.notes.join(), /building 40× Sentinels, parts 18k, ready 2016-03-03/);
  const done = withBuildsDone(begun.character, "2016-03-03");
  assert.deepEqual([one(done, "Sentinels").count, one(done, "Sentinels").status, item(done, "Sentinels").quantity], [40, "ready", 40]);
  assert.equal(headsOf(done), 40);
  assert.equal(file(sheet(), "build add | name: Atlas | does: walks | size: robot").delta, -450, "one costs what it did");
});

test("more of one he has join it when they are done, and a better Mark is paid for each", () => {
  const more = file(squad(), "build add | name: Sentinels | quantity: 10", { date: later });
  assert.equal(more.delta, -4500);
  assert.equal(one(more.character, "Sentinels").count, 40, "still on the bench");
  assert.equal(one(more.character, "Sentinels").status, "ready", "and the forty go on working");
  const joined = withBuildsDone(more.character, "2016-03-22");
  assert.deepEqual([one(joined, "Sentinels").count, one(joined, "Sentinels").coming, item(joined, "Sentinels").quantity], [50, undefined, 50]);
  const better = file(squad(), "build improve | name: Sentinels | does: open doors", { date: later });
  assert.equal(better.delta, -9000);
  assert.equal(one(withBuildsDone(better.character, "2016-04-01"), "Sentinels").mark, 2);
});

test("a job in his words, kept until he changes it", () => {
  const set = file(squad(), "worker job | name: Sentinels | what: guard the warehouse at night | place: Rosehaven Dock").character;
  assert.deepEqual(one(set, "Sentinels").job, { what: "guard the warehouse at night", place: "Rosehaven Dock", with: "", since: day });
  const moved = file(set, "robot job | name: sentinels | place: the island", { date: later }).character;
  assert.deepEqual([one(moved, "Sentinels").job.what, one(moved, "Sentinels").job.place, one(moved, "Sentinels").job.since], ["guard the warehouse at night", "the island", later]);
  assert.equal(one(file(moved, "worker job | name: Sentinels | what: none").character, "Sentinels").job, undefined);
  assert.match(file(squad(), "worker job | name: Atlas | what: x").notes.join(), /built nothing called "Atlas"/);
});

test("some sent elsewhere are a squad of their own, and joined back into one; his belongings count the same", () => {
  const split = file(squad(), "worker split | name: Sentinels | quantity: 10 | called: Hospital crew | what: carry patients | place: Homerton Hospital").character;
  assert.deepEqual([one(split, "Sentinels").count, one(split, "Hospital crew").count, one(split, "Hospital crew").job.place], [30, 10, "Homerton Hospital"]);
  assert.deepEqual([item(split, "Sentinels").quantity, item(split, "Hospital crew").quantity], [30, 10]);
  assert.notEqual(one(split, "Sentinels").id, one(split, "Hospital crew").id);
  const back = file(split, "worker join | name: Hospital crew | into: Sentinels").character;
  assert.deepEqual([one(back, "Sentinels").count, one(back, "Hospital crew"), item(back, "Sentinels").quantity, item(back, "Hospital crew")], [40, undefined, 40, undefined]);
  const alone = file(squad(), "worker split | name: Sentinels | quantity: 1 | called: Atlas").character;
  assert.equal(one(alone, "Atlas").count, undefined);
  assert.ok(isWorker(one(alone, "Atlas")));
  const all = file(squad(), "worker split | name: Sentinels | quantity: 40 | what: dance").character;
  assert.deepEqual([all.builds.length, one(all, "Sentinels").job.what], [1, "dance"]);
});

test("a new name goes everywhere the old one stood", () => {
  const start = normalizeCharacter({ ...squad(1), ais: [{ name: "Scout", tier: "minor", on: "Sentinels" }], suits: [{ name: "Ghost", slots: { chest: "Sentinels" } }] });
  const named = file(start, "worker name | name: Sentinels | to: Atlas").character;
  assert.deepEqual([one(named, "Atlas").name, item(named, "Atlas").name, named.ais[0].on, named.suits[0].slots.chest, item(named, "Sentinels")], ["Atlas", "Atlas", "Atlas", "Atlas", undefined]);
  assert.match(file(file(squad(), "build add | name: Bolt | size: robot | ready: yes").character, "worker name | name: Bolt | to: Sentinels").notes.join(), /called Sentinels already/);
});

test("the little one: found broken, mended for nothing that evening, and named by him alone", () => {
  const found = withCompanionFound(sheet(), day);
  assert.deepEqual([companionOf(found).name, companionOf(found).status], [COMPANION.name, "broken"]);
  assert.equal(withCompanionFound(found, later), found);
  assert.match(file(found, `worker job | name: ${COMPANION.name} | what: guard`).notes.join(), /broken\. Mend it first/);
  const mended = file(found, "worker repair | name: Bolt");
  assert.equal(mended.delta, 0);
  assert.deepEqual([companionOf(mended.character).name, companionOf(mended.character).status, mended.character.possessions.length], ["Bolt", "ready", 0]);
  assert.equal(companionOf(file(sheet(), "worker repair | name: Bolt").character).name, "Bolt", "told to JAX before the box was opened");
  assert.equal(companionOf(file(found, "worker repair | name: the little guy").character).name, COMPANION.name, "no name of the game's making");
  assert.match(file(mended.character, "worker repair | name: Dot").notes.join(), /Bolt works already/);
});

test("a time skip only ever tells what one did; his Action does anything", () => {
  for (const line of ["worker lose | name: Sentinels | quantity: 5", "worker job | name: Sentinels | what: revolt", "worker count | name: Sentinels | quantity: 1", "build remove | name: Sentinels"]) {
    assert.deepEqual(workersOf(file(squad(), line, { public: true }).character), workersOf(squad()), line);
  }
  const told = file(squad(), "worker log | name: Sentinels | note: stopped a break-in", { public: true, date: later }).character;
  assert.deepEqual(one(told, "Sentinels").history.at(-1), { date: later, text: "stopped a break-in" });
  assert.equal(one(file(squad(), "worker lose | name: Sentinels | quantity: 5").character, "Sentinels").count, 35);
  const twice = file(squad(), "worker count | name: Sentinels | quantity: 80").character;
  assert.deepEqual([one(twice, "Sentinels").count, item(twice, "Sentinels").quantity], [80, 80]);
  const gone = file(squad(), "worker lose | name: Sentinels | quantity: all").character;
  assert.deepEqual([gone.builds, gone.possessions.length], [undefined, 0]);
  const { his } = splitHisLines(["worker lose | name: Sentinels | quantity: 5 | action: a1"], { orders: ["a1"], events: [{ date: later, impacts: { actionIds: ["a1"] } }] });
  assert.match(his[0].line, /^\[CHARACTER\] worker lose/);
});

test("one sold or given away is one fewer of them", () => {
  const sold = file(squad(), "item sell | name: Sentinels | quantity: 10 | price: 9000");
  assert.deepEqual([sold.delta, one(sold.character, "Sentinels").count, item(sold.character, "Sentinels").quantity], [9000, 30, 30]);
  assert.equal(one(file(squad(1), "item give | name: Sentinels | to: Clem").character, "Sentinels"), undefined);
});

test("the events a robot was in are its history, by its exact name among who was there", () => {
  const told = withWorkerDeeds(squad(), [{ date: later, title: "A break-in at the dock", knownBy: ["Clem", "sentinels"] }, { date: later, title: "Rain", knownBy: ["Sentinel"] }]);
  assert.deepEqual(one(told, "Sentinels").history.map((row) => row.text), ["A break-in at the dock"]);
  assert.deepEqual(withWorkerDeeds(told, [{ date: later, title: "A break-in at the dock", knownBy: ["Sentinels"] }]), told, "once");
});

test("a robot is told of among his robots and nowhere else; what he built before stays where it was until he gives it a job", () => {
  const c = normalizeCharacter({ ...file(squad(), "worker job | name: Sentinels | what: guard the dock").character, builds: undefined, ...{ builds: [...file(squad(), "worker job | name: Sentinels | what: guard the dock").character.builds, { name: "Ion Cannon", does: "fires from orbit", size: "machine", status: "ready", mark: 1 }] } });
  const text = characterSheetText(c, { secrets: true, date: later });
  assert.match(text, /\[His Robots\][^]*- Sentinels \(a squad of 40\): guard the dock\./);
  assert.match(text, /What he has built[^\n]*Ion Cannon, fires from orbit/);
  assert.doesNotMatch(text, /Gear:[^\n]*Sentinels/);
  assert.deepEqual(couldWork(c).map((build) => build.name), ["Ion Cannon"]);
  assert.match(skipCharacterBlock(c, { player: "Rowan", date: later }), /most weeks are quiet for them/);
  assert.match(advisorCharacterBlock(sheet(), { player: "Rowan" }), /worker repair/);
  const plain = normalizeCharacter({ possessions: [{ name: "Watch", category: "Gear" }] });
  assert.doesNotMatch(advisorCharacterBlock(plain, {}), /worker job/, "and a man who builds nothing is told none of it");
  const off = file(c, "worker mark | name: Sentinels | robot: no").character;
  assert.equal(workersOf(off).length, 0);
});

test("fifty robots are a few lines, and the eighty-first build drops no robot", () => {
  const many = normalizeCharacter({ builds: Array.from({ length: 60 }, (_, at) => ({ name: `Unit ${at}`, size: "robot", status: "ready", worker: true, does: "walks", ...(at < 20 ? { job: { what: `post ${at}` } } : {}) })) });
  assert.ok(workersText(many).length < 1700, String(workersText(many).length));
  const builds = [normalizeBuild({ name: "Atlas", size: "robot", status: "ready", worker: true }), ...Array.from({ length: 90 }, (_, at) => normalizeBuild({ name: `Gadget ${at}`, size: "gadget", status: "ready" }))];
  const kept = keepBuilds(builds);
  assert.deepEqual([kept.length, kept[0].name, kept[1].name], [80, "Atlas", "Gadget 11"]);
  assert.equal(normalizeCharacter({ builds: Array.from({ length: 200 }, (_, at) => ({ name: `Unit ${at}`, size: "robot", status: "ready", worker: true })) }).builds.length, 200);
});

test("the history of changes says what became of a robot, in words", async () => {
  const { describeRecordChanges } = await import("./recordChanges.js");
  const told = (before, after) => describeRecordChanges({ character: before }, { character: after }).notes;
  const at = squad();
  assert.deepEqual(told(at, file(at, "worker job | name: Sentinels | what: guard the dock").character), ["Sentinels: guard the dock"]);
  assert.ok(told(at, file(at, "worker split | name: Sentinels | quantity: 10 | called: Crew | what: dance").character).includes("Sentinels: 40 → 30"));
  assert.deepEqual(told(withCompanionFound(sheet(), day), file(withCompanionFound(sheet(), day), "worker repair | name: Bolt").character), [`${COMPANION.name} is called Bolt now`, "Bolt: mended"]);
});
