/*! Open Historia — his robots' voices and minds: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run with: node --test src/runtime/workerMinds.test.js (workers.js, ais.js, people.js; docs/integration/robots/plan.md, step 2)
import test from "node:test";
import assert from "node:assert/strict";
import { aisAtWork, aisOf, aisText, withAi, withNewAi } from "./ais.js";
import { applyCharacterOps, normalizeCharacter, readCharacterLines, withBuildsDone } from "./character.js";
import { syncPeople } from "./people.js";
import { normalizePhone, peopleOfHisLife, textThreadWith, withSkipTexts, withText } from "./phoneTexts.js";
import { describeRecordChanges } from "./recordChanges.js";
import { brainOf, COMPANION, talkerNamed, talkersOf, talkerText, withCompanionFound, withTalkerJob, withWorkerDeeds, workersOf, workersText } from "./workers.js";
import { withContact } from "./contacts.js";
import { applyOps, normalizeHousehold, readHouseholdLines } from "./household.js";
import { textAskLines } from "./phoneReplies.js";
import { personNamed, robotLinesOut, robotNamed, robotTexting, withoutRobotPeople, withRobotTexts } from "./robotPeople.js";
import { sceneGate } from "./sceneGate.js";
import { fileCircleReply } from "./circle.js";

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
  assert.equal(aisOf(without).length, 0, "one made for it goes with it");
  const nova = file(withNewAi(squad(), { name: "Nova", good: "tactics" }), "worker brain | name: Sentinels | ai: Nova").character;
  assert.equal(brainOf(nova, one(nova, "Sentinels")).name, "Nova");
  assert.match(workersText(nova), /Nova, advanced, is its mind\./);
  assert.deepEqual(aisOf(file(nova, "worker brain | name: Sentinels | tier: none").character).map((ai) => [ai.name, ai.on]), [["Nova", ""]], "one of his goes back among his AIs");
  const moved = file(nova, ["build add | name: Other | does: walks | size: robot | ready: yes", "worker brain | name: Other | ai: Nova"]);
  assert.match(moved.notes.join(), /Nova is its mind, and Sentinels has none now/);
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

test("one mind a body: a swarm put in one robot is still run by those above it", () => {
  let c = withNewAi(bolt(), { name: "Swarm" }); c = withAi(c, aisOf(c)[0].id, { tier: "minor", count: 100000, job: { kind: "trading" } });
  assert.equal(aisAtWork(c)[aisOf(c)[0].id], 0);
  assert.equal(aisAtWork(file(c, "worker brain | name: Bolt | ai: Swarm").character)[aisOf(c)[0].id], 1);
});

test("a mind goes when its robot does, and one of his with its own work keeps it", () => {
  const smart = file(squad(), "worker brain | name: Sentinels | tier: minor").character;
  for (const line of ["worker lose | name: Sentinels | quantity: all", "build remove | name: Sentinels", "worker mark | name: Sentinels | robot: no"]) assert.equal(aisOf(normalizeCharacter(file(smart, line).character)).length, 0, line);
  const old = normalizeCharacter({ builds: [{ name: "Warden", size: "robot", status: "ready", worker: true }], ais: [{ id: "a", name: "Warden", on: "Warden", tier: "medium", job: { kind: "other", what: "runs the prison in Leeds day and night" } }, { id: "b", name: "Rack", on: "Server room", tier: "core", job: { kind: "everything" } }] });
  assert.match(aisText(old), /runs the prison in Leeds/);
  assert.deepEqual(aisOf(old).map((ai) => [ai.name, ai.on]), [["Warden", "Warden"], ["Rack", ""]]);
  let full = smart; while (aisOf(full).length < 30) full = withNewAi(full, { name: `AI ${aisOf(full).length}` });
  assert.match(file(full, "worker split | name: Sentinels | quantity: 5 | called: Watch").notes.join(), /No mind of their own/);
});

// --- Never a person (robotPeople.js) --------------------------------------------------------------------------------------------
const talking = (more = {}) => ({ character: file(bolt(), "worker voice | name: Bolt | how: cheeky").character, circle: { people: [] }, household: normalizeHousehold({}), phone: normalizePhone({}), ...more });
const texted = (world, message = { from: "player", text: "Alright?" }) => syncPeople({ ...world, phone: withText(world.phone, { author: "Bolt", role: "a robot he built" }, { date: day, round: 1, ...message }) }, { date: day });
const id = (world, name) => world.character.builds.find((build) => build.name === name).id;

test("texting a robot, or being texted by one, never makes a person of it", () => {
  const after = texted(talking());
  assert.deepEqual([after.circle.people, peopleOfHisLife(after), after.phone.threads[0].robot], [[], [], id(after, "Bolt")]);
  const skip = syncPeople(withSkipTexts(talking(), ["text | from: Bolt | how: he built it | role: a robot he built | text: The bridge is up."], { date: day, round: 1 }).world, { date: day });
  assert.deepEqual([skip.circle.people, skip.phone.threads[0].robot], [[], id(skip, "Bolt")]);
  const anybody = talking(), hers = syncPeople({ ...anybody, phone: withText(anybody.phone, { author: "Molly", role: "a barmaid" }, { from: "player", text: "Hi", date: day, round: 1 }) }, { date: day });
  assert.deepEqual(hers.circle.people.map((person) => person.name), ["Molly"], "anybody else he texts gets a card, as before");
});

test("its conversation goes by the name it has: renamed, split, put back, and gone", () => {
  const began = texted(talking()), as = (character) => withRobotTexts({ ...began, character }).phone.threads[0].author;
  assert.equal(as(file(began.character, "worker name | name: Bolt | to: Sparks").character), "Sparks");
  const both = file(file(began.character, "worker count | name: Bolt | quantity: 5").character, ["worker name | name: Bolt | to: Sparks", "worker split | name: Sparks | quantity: 2 | called: Watch"]).character;
  assert.equal(as(both), "Sparks", "and not the ones sent away");
  const renamed = withRobotTexts({ ...began, character: file(began.character, "worker name | name: Bolt | to: Sparks").character });
  assert.equal(withRobotTexts({ ...renamed, character: began.character }).phone.threads[0].author, "Bolt", "an Undo of the name");
  const gone = withRobotTexts({ ...began, character: { ...began.character, builds: [] } });
  assert.equal(gone.phone.threads[0].author, "Bolt (gone)");
  assert.equal(withRobotTexts(gone), gone);
  assert.equal(withRobotTexts({ ...gone, character: began.character }).phone.threads[0].author, "Bolt");
});

test("no line, date or scene makes a girlfriend, a wife, a contact or a night of a robot", () => {
  const world = talking();
  for (const line of ["[HOUSEHOLD] girlfriend add | name: Bolt", "[HOUSEHOLD] bride add | name: Bolt", "[HOUSEHOLD] contact add | name: bolt", "[HOUSEHOLD] night add | name: Bolt | date: 2016-02-20"]) {
    const out = robotLinesOut(world, `Done.\n${line}\nAnything else?`);
    assert.equal(out.text, "Done.\nAnything else?", line);
    assert.match(out.notes.join(), /Bolt is a robot you built/);
    const slipped = { ...world, household: applyOps(world.household, readHouseholdLines(line), { date: day }).household }, kept = syncPeople(withoutRobotPeople(world, slipped), { date: day });
    assert.ok(!personNamed(kept, "Bolt") && !kept.household.log.rows.some((row) => row.name === "Bolt") && !list(kept.household.log.nights).some((row) => row.name === "Bolt"), line);
  }
  const card = fileCircleReply(world, "[CIRCLE] add | name: Bolt | group: people | stage: girlfriend", { date: day }).world;
  assert.ok(personNamed(card, "Bolt") && !personNamed(withoutRobotPeople(world, card), "Bolt"));
  assert.equal(sceneGate(world, ["Bolt"], { date: day }).problem, "Bolt is a robot.");
  assert.equal(withContact(world, { name: "Bolt" }).robot, "Bolt");
  const other = robotLinesOut(world, "[HOUSEHOLD] girlfriend add | name: Imogen Thursfield");
  assert.deepEqual([other.text, other.notes], ["[HOUSEHOLD] girlfriend add | name: Imogen Thursfield", []]);
});
const list = (value) => (Array.isArray(value) ? value : []);

test("a real person who had the name first is a person, and nothing of the robot's falls on her", () => {
  const world = talking({ circle: { people: [{ id: "p1", name: "Bolt", group: "people", role: "a barmaid", status: "active" }] } });
  assert.deepEqual([robotNamed(world, "Bolt"), robotTexting(world, "Bolt")], [null, false]);
  assert.equal(withoutRobotPeople(world, { ...world, circle: { people: [...world.circle.people] } }).circle.people.length, 1);
  assert.equal(texted(world).phone.threads[0].robot, undefined);
  assert.equal(robotLinesOut(world, "[HOUSEHOLD] contact add | name: Bolt").notes.length, 0);
  const deeds = withWorkerDeeds(world.character, [{ date: later, title: "Bolt the barmaid closes early", knownBy: ["Bolt"] }], (name) => personNamed(world, name));
  assert.ok(!one(deeds, "Bolt").history.some((row) => /barmaid/.test(row.text)));
});

test("a robot is asked for none of what a person is", () => {
  const world = texted(talking()), asked = textAskLines(world, "Bolt", { date: day, robot: true }), person = textAskLines(world, "Molly", { date: day });
  for (const word of ["PLANS", "FEELINGS", "PHOTOS"]) assert.ok(!asked.includes(word) && person.includes(word), word);
  assert.equal(robotTexting({ ...world, character: file(world.character, "worker voice | name: Bolt | how: none").character }, "Bolt"), false);
  assert.equal(workersOf(world.character).length, 1);
});

test("renamed, its mind goes with it; some sent away have a mind as good", () => {
  const c = file(file(bolt(), "worker brain | name: Bolt | tier: medium").character, "worker name | name: Bolt | to: Sparks").character;
  assert.deepEqual(aisOf(c).map((ai) => [ai.name, ai.on]), [["Sparks", "Sparks"]]);
  const split = file(file(squad(), "worker brain | name: Sentinels | tier: minor").character, "worker split | name: Sentinels | quantity: 10 | called: Watch | place: Leeds").character;
  assert.deepEqual([brainOf(split, one(split, "Watch"))?.tier, brainOf(split, one(split, "Sentinels"))?.tier], ["minor", "minor"]);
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
