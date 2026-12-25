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
import { fileReply, normalizeHousehold } from "./household.js";
import { withRenamed } from "./people.js";
import { textAskLines } from "./phoneReplies.js";
import { personNamed, robotNamed, robotTexting, withRobotTexts } from "./robotPeople.js";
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
  const twice = syncPeople(withSkipTexts(skip, ["text | from: Bolt Mark 1 | text: And the tap."], { date: day, round: 2 }).world, { date: day });
  assert.deepEqual(twice.phone.threads.map((thread) => [thread.author, thread.messages.length]), [["Bolt", 2]], "by its Mark, it's the same conversation");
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

const list = (value) => (Array.isArray(value) ? value : []);
// A reply's lines filed as the game files them (Game/AI/householdFiling.js).
const said = (world, lines) => {
  const robot = (name) => Boolean(robotNamed(world, name)), home = fileReply(world.household, lines, { date: day, reports: true, robot });
  return syncPeople(fileCircleReply({ ...world, household: home.household }, home.reply, { date: day, robot }).world, { date: day });
};
const nightsOf = (world, name) => list(world.household.log.nights).filter((night) => night.name === name).length;
test("no line, card or scene makes a girlfriend, a wife, a contact or a night of a robot, however its name is written", () => {
  const world = talking();
  for (const name of ["Bolt", "bolt", "Bolt.", "**Bolt**", "Bólt", "Bolt (robot)", "Bolt Mark 1"]) for (const kind of ["girlfriend", "bride", "lover", "contact", "profile"]) assert.deepEqual(said(world, `[HOUSEHOLD] ${kind} add | name: ${name} | age: 25`).circle.people, [], `${kind} ${name}`);
  for (const lines of ["- [HOUSEHOLD] girlfriend add | name: Bolt", "[HOUSEHOLD] night add | name: Bolt | date: 2016-02-20", "[HOUSEHOLD] arrangement add | with: Bolt | every: daily", "[CIRCLE] add | name: Bolt | group: people | stage: girlfriend", "[PROFILE: Bolt]\n- Age: 25\n- Job: robot"]) {
    const after = said(world, lines);
    assert.ok(!personNamed(after, "Bolt") && !after.household.arrangements.length, lines);
  }
  const both = said(world, "[HOUSEHOLD] night add | name: Imogen Thursfield and Bolt | date: 2016-02-20");
  assert.deepEqual(both.household.log.nights.map((night) => [night.name, list(night.with)]), [["Imogen Thursfield", []]], "her night is hers");
  assert.equal(sceneGate(world, ["Bolt"], { date: day }).problem, "Bolt is a robot, so the game has no age for it.");
  assert.equal(withContact(world, { name: "Bolt" }).robot, "Bolt");
  // One the size of a robot that he never said is one is no person either.
  const old = { ...world, character: normalizeCharacter({ builds: [{ name: "Ava", size: "robot", status: "ready" }, { name: "Rose", size: "gadget", status: "ready" }] }) };
  assert.deepEqual([robotNamed(old, "Ava")?.name, robotNamed(old, "Rose")], ["Ava", null]);
});

test("nothing of a real person's is ever taken away, whoever has the name", () => {
  const her = "Sara Lindgren", world = said(talking(), `[HOUSEHOLD] girlfriend add | name: ${her} | age: 27\n[HOUSEHOLD] night add | name: ${her} | date: 2016-02-10\n[HOUSEHOLD] night add | name: ${her} | date: 2016-02-12`);
  assert.equal(nightsOf(world, her), 2);
  // Given a robot's name, by a line or on her page, she keeps everything, and is no robot.
  const line = said(world, `[HOUSEHOLD] girlfriend update | name: ${her} | new name: Bolt`), moved = withRenamed(world, her, "Bolt"), page = syncPeople({ ...moved, circle: { ...moved.circle, people: moved.circle.people.map((card) => ({ ...card, name: "Bolt" })) } }, { date: day });
  for (const after of [line, page]) assert.deepEqual([after.household.girlfriends.some((row) => row.name === "Bolt"), nightsOf(after, "Bolt"), robotNamed(after, "Bolt")], [true, 2, null]);
  assert.deepEqual(page.circle.people.map((card) => [card.name, card.stage]), [["Bolt", "girlfriend"]]);
  // A robot with her first name, or the whole of it.
  const named = (name) => ({ ...world, character: normalizeCharacter(file(world.character, `build add | name: ${name} | does: gardens | size: robot | ready: yes`).character) });
  const more = said(named("Sara"), "[HOUSEHOLD] night add | name: Sara | date: 2016-02-20\n[CIRCLE] update | name: Sara | feels: happy");
  assert.deepEqual([nightsOf(more, her), nightsOf(more, "Sara")], [3, 0]);
  assert.deepEqual([robotNamed(named(her), her), nightsOf(syncPeople(named(her), { date: day }), her)], [null, 2]);
  // One he only had nights with, and her card long gone.
  const once = said(talking(), "[HOUSEHOLD] night add | name: Daisy | date: 2016-02-10"), daisy = { ...once, circle: { people: [] }, character: named("Daisy").character };
  assert.deepEqual([nightsOf(syncPeople(daisy, { date: day }), "Daisy"), robotNamed(daisy, "Daisy")], [1, null]);
  // A child, a cult and one of its own can have a robot's name.
  const leo = said(named("Leo"), `[HOUSEHOLD] child add | mother: ${her} | name: Leo | born: 2016-02-20\n[HOUSEHOLD] cult add | name: Leo | head: Imogen Thursfield`);
  assert.deepEqual([leo.household.children.map((row) => row.name), leo.household.cults.map((row) => row.name)], [["Leo"], ["Leo"]]);
  assert.equal(robotNamed(leo, "Leo"), null);
});

test("a conversation from before there was a robot of that name is a person's", () => {
  const texts = (date) => ({ circle: { people: [], synced: {} }, household: normalizeHousehold({}), phone: withText(normalizePhone({}), { author: "Daisy", role: "florist" }, { from: "them", text: "see you at 8", date, round: 1 }) });
  const robot = file(bolt(), ["build add | name: Daisy | does: gardens | size: robot | ready: yes", "worker voice | name: Daisy | how: soft"]).character;
  const hers = { ...texts("2016-01-10"), character: robot };
  assert.deepEqual([withRobotTexts(hers), robotTexting(hers, "Daisy")], [hers, false]);
  assert.equal(withRobotTexts({ ...texts(later), character: robot }).phone.threads[0].robot, one(robot, "Daisy").id);
  // And a robot whose name is a person's now steps aside, its conversation kept.
  const began = texted(talking()), taken = withRobotTexts({ ...began, circle: { people: [{ id: "p1", name: "Bolt", group: "people", status: "active" }] } });
  assert.equal(taken.phone.threads[0].author, "Bolt (robot)");
  assert.equal(withRobotTexts({ ...taken, circle: { people: [] } }).phone.threads[0].author, "Bolt");
});

test("a robot built after one is gone is never taken for it", () => {
  let c = normalizeCharacter(file(bolt(), "build add | name: Titan | does: digs | size: robot | ready: yes").character);
  const gone = one(c, "Titan").id;
  c = normalizeCharacter(file(c, "worker lose | name: Titan | quantity: all").character);
  c = normalizeCharacter(file(c, "build add | name: Rex | does: guards | size: robot | ready: yes").character);
  assert.notEqual(one(c, "Rex").id, gone);
});

test("an AI of his is never lost or made a lesser one by being a robot's mind", () => {
  const own = { ...bolt(), ais: [{ id: "ai-1", name: "Bolt", tier: "core", count: 500, specialty: "management" }] }, c = file(own, "worker brain | name: Bolt | ai: Bolt").character;
  for (const line of ["worker brain | name: Bolt | tier: none", "build remove | name: Bolt"]) assert.deepEqual(aisOf(normalizeCharacter(file(c, line).character)).map((ai) => [ai.name, ai.tier, ai.count, ai.on]), [["Bolt", "core", 500, ""]], line);
  assert.deepEqual(aisOf(normalizeCharacter({ builds: [], ais: [{ id: "a", name: "Jarvis", on: "Jarvis", tier: "medium" }] })).map((ai) => [ai.name, ai.on]), [["Jarvis", ""]]);
  const vega = file(withAi(withNewAi(bolt(), { name: "Vega" }), "ai-1", { tier: "advanced" }), "worker brain | name: Bolt | ai: Vega").character, less = file(vega, "worker brain | name: Bolt | tier: minor");
  assert.match(less.notes.join(), /a minor mind, and Vega is back among your AIs/);
  assert.deepEqual(aisOf(less.character).map((ai) => [ai.name, ai.tier, ai.on]), [["Vega", "advanced", ""], ["Bolt", "minor", "Bolt"]]);
});

test("a real person who had the name first is a person, and nothing of the robot's falls on her", () => {
  const world = talking({ circle: { people: [{ id: "p1", name: "Bolt", group: "people", role: "a barmaid", status: "active" }] } });
  assert.deepEqual([robotNamed(world, "Bolt"), robotTexting(world, "Bolt")], [null, false]);
  assert.equal(texted(world).phone.threads[0].robot, undefined);
  assert.equal(said(world, "[HOUSEHOLD] contact add | name: Bolt").household.contacts.length, 1);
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
