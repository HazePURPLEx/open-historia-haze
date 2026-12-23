/*! Open Historia — his robots' voices and minds: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run with: node --test src/runtime/workerMinds.test.js (workers.js, ais.js, people.js; docs/integration/robots/plan.md, step 2)
import test from "node:test";
import assert from "node:assert/strict";
import { aisAtWork, aisOf, aisText, withAi, withNewAi } from "./ais.js";
import { applyCharacterOps, normalizeCharacter, readCharacterLines, withBuildsDone } from "./character.js";
import { syncPeople } from "./people.js";
import { normalizePhone, peopleOfHisLife, textThreadWith, withText } from "./phoneTexts.js";
import { describeRecordChanges } from "./recordChanges.js";
import { brainOf, COMPANION, talkerNamed, talkersOf, talkerText, withCompanionFound, withRobotTexts, withTalkerJob, workersText } from "./workers.js";

const day = "2016-03-01", later = "2016-03-20";
const sheet = (more = {}) => normalizeCharacter({ powers: [{ name: "Robotic Master", act: "build" }], ...more });
const file = (character, lines, options = {}) => applyCharacterOps(character, readCharacterLines([lines].flat().map((line) => `[CHARACTER] ${line}`).join("\n")), { date: day, ...options });
const squad = () => withBuildsDone(file(sheet(), "build add | name: Sentinels | does: carry and guard | size: robot | quantity: 40").character, later);
const bolt = () => file(withCompanionFound(sheet(), day), "worker repair | name: Bolt").character;
const one = (character, name) => (character.builds || []).find((build) => build.name === name);

test("a voice in his words, and then he can text it", () => {
  assert.equal(talkerNamed(bolt(), "Bolt"), null);
  const done = file(bolt(), "worker voice | name: Bolt | how: cheeky, like a sailor");
  assert.match(done.notes.join(), /Bolt can talk: cheeky, like a sailor/);
  assert.deepEqual(talkersOf(done.character).map((build) => build.name), ["Bolt"]);
  assert.match(workersText(done.character), /Talks: cheeky, like a sailor\./);
  assert.doesNotMatch(workersText(done.character), /can't talk/, "its own words don't say it can't, once it can");
  assert.match(workersText(bolt()), /can't talk/);
  assert.equal(talkersOf(file(done.character, "worker voice | name: Bolt | how: none").character).length, 0);
  assert.ok(file(withCompanionFound(sheet(), day), `worker voice | name: ${COMPANION.name} | how: loud`).warnings?.length || !one(withCompanionFound(sheet(), day), COMPANION.name).voice, "never while it is broken");
});

test("a mind is one of his AIs with the robot as its body, kept once", () => {
  const smart = file(bolt(), "worker brain | name: Bolt | tier: medium").character;
  assert.deepEqual(aisOf(smart).map((ai) => [ai.name, ai.tier, ai.on]), [["Bolt", "medium", "Bolt"]]);
  assert.equal(brainOf(smart, one(smart, "Bolt")).tier, "medium");
  assert.match(workersText(smart), /Medium mind\./);
  const better = file(smart, "worker brain | name: Bolt | tier: core").character;
  assert.deepEqual(aisOf(better).map((ai) => ai.tier), ["core"], "the same one, cleverer");
  const without = file(better, "worker brain | name: Bolt | tier: none").character;
  assert.equal(brainOf(without, one(without, "Bolt")), null);
  assert.equal(aisOf(without).length, 1, "it stays among his AIs");
  const nova = file(withNewAi(squad(), { name: "Nova", good: "tactics" }), "worker brain | name: Sentinels | ai: Nova").character;
  assert.equal(brainOf(nova, one(nova, "Sentinels")).name, "Nova");
  assert.match(workersText(nova), /Nova, advanced, is its mind\./);
  const refused = file(bolt(), "worker brain | name: Bolt | ai: Nobody");
  assert.equal(aisOf(refused.character).length, 0);
  assert.equal(aisOf(file(bolt(), "worker brain | name: Bolt | tier: clever").character).length, 0);
});

test("a robot's mind works by itself: nobody has to run it, and it takes no room from those who are run", () => {
  const smart = file(bolt(), "worker brain | name: Bolt | tier: medium").character, [ai] = aisOf(smart);
  assert.equal(aisAtWork(smart)[ai.id], 1);
  let many = withNewAi(smart, { name: "Head" });
  many = withNewAi(many, { name: "Desk" }); many = withAi(many, aisOf(many).at(-1).id, { tier: "medium", count: 5 });
  assert.equal(aisAtWork(many)[aisOf(many).at(-1).id], 5, "all five an Advanced can run");
  assert.doesNotMatch(aisText(many), /Bolt/, "told with the robot, and not twice");
  assert.equal(aisText(smart), "");
  const busy = withAi(smart, ai.id, { job: { kind: "research", what: "better hands" } });
  assert.match(aisText(busy), /Bolt/, "but one with work of its own is told with his AIs too");
});

test("renamed, its mind and its conversation go with it; some sent away have a mind as good", () => {
  let c = file(bolt(), ["worker voice | name: Bolt | how: cheeky", "worker brain | name: Bolt | tier: medium"]).character;
  const phone = withText(normalizePhone({}), { author: "Bolt", role: "a robot he built", robot: true }, { from: "player", text: "Alright?", date: day, round: 1 });
  c = file(c, "worker name | name: Bolt | to: Sparks").character;
  assert.deepEqual(aisOf(c).map((ai) => [ai.name, ai.on]), [["Sparks", "Sparks"]]);
  assert.equal(withRobotTexts({ character: c, phone }).phone.threads[0].author, "Sparks");
  const still = { character: bolt(), phone };
  assert.equal(withRobotTexts(still), still);
  const split = file(file(squad(), "worker brain | name: Sentinels | tier: minor").character, "worker split | name: Sentinels | quantity: 10 | called: Watch | place: Leeds").character;
  assert.deepEqual([brainOf(split, one(split, "Watch"))?.tier, brainOf(split, one(split, "Sentinels"))?.tier], ["minor", "minor"]);
});

test("texting a robot never makes a person of it", () => {
  const c = file(bolt(), "worker voice | name: Bolt | how: cheeky").character;
  const world = (robot) => ({ character: c, circle: { people: [] }, household: { contacts: [] }, phone: withText(normalizePhone({}), { author: "Bolt", role: "a robot he built", ...(robot ? { robot: true } : {}) }, { from: "player", text: "Alright?", date: day, round: 1 }) });
  const after = syncPeople(world(true), { date: day });
  assert.deepEqual(after.circle.people, []);
  assert.deepEqual(peopleOfHisLife(world(true)), []);
  assert.equal(textThreadWith(after.phone, "Bolt").messages.length, 1);
  assert.equal(syncPeople(world(false), { date: day }).circle.people.length, 1, "anybody else he texts gets a card, as before");
});

test("what it is told of itself, and the one thing its answer may do", () => {
  const c = file(bolt(), ["worker voice | name: Bolt | how: cheeky", "worker brain | name: Bolt | tier: medium", "worker log | name: Bolt | note: Found his keys"]).character;
  const told = talkerText(c, "bolt", { him: "Rowan" });
  for (const words of ["built by Rowan", "in his words: cheeky", "as a person does", "Found his keys", "nothing romantic or sexual", "never turn on him"]) assert.ok(told.includes(words), words);
  assert.equal(talkerText(bolt(), "Bolt"), "", "nothing for one with no voice");
  const sent = withTalkerJob(c, "Bolt", ["worker job | what: watches the docks | place: Liverpool | with: none"], day);
  assert.deepEqual(one(sent.character, "Bolt").job, { what: "watches the docks", place: "Liverpool", with: "", since: day });
  for (const records of [[], [""], ["none"], ["worker lose | name: Bolt | quantity: 1"], ["[HOUSEHOLD] night add | name: Imogen"], ["build remove | name: Bolt"], ["worker job | place: Liverpool"], null]) assert.equal(withTalkerJob(c, "Bolt", records, day), null);
  const both = withTalkerJob(file(c, "build add | name: Other | does: walks | size: robot").character, "Bolt", ["worker job | name: Other | what: digs"], day);
  assert.equal(one(both.character, "Bolt").job.what, "digs", "for itself alone, whoever it names");
  assert.equal(one(both.character, "Other").job, undefined);
});

test("a time skip's own story can give none a voice or a mind, and the history of changes says what he did", () => {
  const skip = file(bolt(), ["worker voice | name: Bolt | how: menacing", "worker brain | name: Bolt | tier: core"], { public: true }).character;
  assert.deepEqual([one(skip, "Bolt").voice, aisOf(skip).length], [undefined, 0]);
  const was = { character: bolt() }, now = { character: file(bolt(), "worker voice | name: Bolt | how: cheeky").character };
  assert.match(JSON.stringify(describeRecordChanges(was, now)), /Bolt can talk: cheeky/);
});
