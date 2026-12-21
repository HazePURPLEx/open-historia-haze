/*! Open Historia — his powers, his workshop and going back: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/powersInPlay.test.js

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { advisorCharacterBlock, fileCharacterReply, normalizeCharacter, skipCharacterBlock, withBuildsDone } from "./character.js";
import { speakerCircleBlock, skipCircleBlock } from "./circle.js";
import { applyPowerUse, powerReactionsText, powersDue, powersLastBlock, powersSkipText, presenceText, readPowerUse } from "./powersInPlay.js";
import { MOMENTS_MOST, backTo, momentsToday, rewindNote, withMoment } from "./rewind.js";
import { dayPlan } from "./schedule.js";
import { beginBuild, productOf } from "./workshopRecords.js";

const TODAY = "2016-02-06";
const powers = [
  { name: "Teleportation", does: "moves him", act: "go", when: "distance is in the way", secret: true },
  { name: "Shield", does: "stops harm", secret: true },
  { name: "Shield Wall", does: "a bigger one" },
  { name: "Mend", does: "heals by touch", act: "heal" },
  { name: "New Face", does: "another man's face", act: "face" },
  { name: "Rewind", does: "goes back", act: "back" },
  { name: "Regeneration", does: "heals him", always: true, every: 4, when: "he is hurt", effects: "healing ×20", secret: true },
];
const worldWith = (extra = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune" }], values: { fortune: 3000 } },
  schedule: { settings: { home: "London" } },
  character: normalizeCharacter({ powers, identities: [{ name: "The Creamer" }], health: { injuries: [{ what: "cracked rib" }] }, ...extra }),
  circle: { people: [{ id: "p", name: "Clemency Ashworth", group: "people", status: "wounded", talent: "she will run a paper one day" }] },
});
const use = (world, text) => applyPowerUse(world, readPowerUse(text, world.character), { date: TODAY });

test("a power he uses is read by its whole name, and nothing else is one", () => {
  const { character } = worldWith();
  assert.deepEqual([readPowerUse("POWER > Teleportation: to Paris", character).power.name, readPowerUse("power > teleportation: to Paris", character).words], ["Teleportation", "to Paris"]);
  assert.equal(readPowerUse("POWER > Shield Wall: hold the door", character).power.name, "Shield Wall");
  assert.equal(readPowerUse("POWER > Shield", character).power.name, "Shield");
  assert.equal(readPowerUse("POWER > Shielding the door", character), null);
  assert.equal(readPowerUse("I teleport to Paris", character), null);
});

test("the game does its part before a word is written: he is there, healed, or someone else", () => {
  const there = use(worldWith(), "POWER > Teleportation: to Paris");
  assert.equal(dayPlan(there.world, TODAY).where, "Paris");
  assert.match(there.did[0], /at Paris now/);
  assert.equal(there.world.character.powers[0].lastUsed, TODAY);
  const home = use(there.world, "POWER > Teleportation: home");
  assert.equal(dayPlan(home.world, TODAY).where, "London");
  assert.equal(use(worldWith(), "POWER > Mend").world.character.health.injuries.length, 0);
  const her = use(worldWith(), "POWER > Mend: Clemency Ashworth");
  assert.equal(her.world.circle.people[0].status, "active");
  assert.equal(her.world.character.health.injuries.length, 1, "her, not him");
  const as = use(worldWith(), "POWER > New Face: The Creamer");
  assert.ok(as.world.character.wearing);
  assert.equal(use(as.world, "POWER > New Face: myself").world.character.wearing, "");
});

test("the Advisor reads them last, with when each matters, those unseen lately and the one he is using, and not in the middle too", () => {
  const { character } = worldWith();
  const told = powersLastBlock(character, { date: TODAY, question: "POWER > Teleportation: to Paris" });
  assert.match(told, /Always at work, without his asking:\n- Regeneration: heals him; when: he is hurt/);
  assert.match(told, /have not plainly mattered lately: Regeneration\./);
  assert.match(told, /one of the choices uses it/);
  assert.match(told, /He uses Teleportation: to Paris\. It works, at once and in full/);
  assert.doesNotMatch(advisorCharacterBlock(character, {}), /Teleportation: moves him/);
  assert.doesNotMatch(skipCharacterBlock(character, {}), /Teleportation/);
  assert.match(powersSkipText(character, { player: "Zandar", date: TODAY }), /Teleportation: moves him[\s\S]*known to him alone/);
  const others = normalizeCharacter({ powers: [{ name: "Aegis", does: "a", always: true }, { name: "Echo", does: "b", scene: true }] });
  assert.deepEqual(powersDue(others, TODAY), [], "one with no number is never pressed on the story");
  assert.doesNotMatch(powersLastBlock(others, { date: TODAY }).split("For sex only")[0], /Echo/, "one only for a scene is never among those at work");
  // A sheet from before, with nothing to say when, is told as it was.
  const old = normalizeCharacter({ powers: [{ name: "Heart Sight", does: "reads what a person wants" }] });
  assert.equal(powersLastBlock(old, {}), "");
  assert.match(advisorCharacterBlock(old, {}), /Heart Sight: reads/);
  const main = readFileSync(new URL("../Game/AI/main.jsx", import.meta.url), "utf8");
  assert.match(main, /rulesNow, todayLast, unfinishedLast, filingLast, powersLast, dealsDirective, settledLast, voicesLast\]/);
});

test("one that mattered is not asked for again until its days are up, and who saw one is kept", () => {
  const world = { ...worldWith() };
  const filed = fileCharacterReply(world, "[CHARACTER] power use | name: Regeneration | note: the cut closed | seen by: Nell Draycott", { player: "Zandar", date: TODAY }).world.character;
  assert.deepEqual(powersDue(filed, "2016-02-08"), []);
  assert.equal(powersDue(filed, "2016-02-10").length, 1);
  assert.match(powersLastBlock(filed, { date: TODAY }), /Who has seen them: Nell Draycott \(Regeneration\)/);
});

test("a healing power brings the day an injury is gone forward", () => {
  const hurt = fileCharacterReply(worldWith(), "[CHARACTER] injury add | what: broken arm | heals: 2016-04-06", { player: "Zandar", date: TODAY }).world.character;
  assert.equal(hurt.health.injuries.at(-1).heals, "2016-02-09");
});

test("what he sees in someone is his, never on their own card", () => {
  const { circle } = worldWith();
  assert.match(skipCircleBlock(circle, {}), /what he alone sees in them: she will run a paper/);
  assert.doesNotMatch(speakerCircleBlock(circle, "Clemency Ashworth"), /run a paper/);
});

test("a build is paid for, takes its days, joins his things, and its next mark takes the place of the last", () => {
  const file = (world, line, date) => fileCharacterReply(world, line, { player: "Zandar", date });
  const begun = file(worldWith(), "[CHARACTER] build add | name: Pip | does: carries plates in a small café | size: robot", TODAY).world;
  assert.deepEqual([begun.character.builds[0].status, begun.character.builds[0].ready], ["building", "2016-02-08"]);
  assert.equal(begun.person.values.fortune, 2550);
  assert.equal(beginBuild(begun.character.builds, { name: "Pip" }, TODAY), null, "still on the bench");
  const done = { ...begun, character: withBuildsDone(begun.character, "2016-02-08") };
  assert.equal(done.character.possessions.at(-1).name, "Pip");
  const next = file(done, "[CHARACTER] build improve | name: Pip | does: takes orders too", "2016-02-08").world;
  assert.equal(next.character.builds[0].mark, 2);
  assert.match(next.character.builds[0].does, /carries plates in a small café; takes orders too/);
  const second = withBuildsDone(next.character, "2016-02-09");
  assert.equal(second.possessions.filter((item) => item.name === "Pip").length, 1);
  assert.match(second.possessions.at(-1).notes, /Mark 2/);
  assert.deepEqual([productOf(second.builds[0]).stage, productOf(second.builds[0]).quality], ["building", 74]);
  const gadget = file(worldWith(), "[CHARACTER] build add | name: Bug | does: listens | size: gadget", TODAY).world.character;
  assert.equal(gadget.builds[0].status, "ready", "a gadget is done the same evening");
});

test("going back puts his records as they stood, keeps what is before it, and only today's can be gone back to", () => {
  let world = worldWith();
  const said = (text, change) => { world = change(withMoment(world, { id: text, text, date: TODAY, actions: ["a"] })); };
  said("one", (w) => ({ ...w, person: { ...w.person, values: { fortune: 2000 } } }));
  said("two", (w) => ({ ...w, circle: { people: [] }, phone: { threads: [] } }));
  said("three", (w) => ({ ...w, person: { ...w.person, values: { fortune: 5 } } }));
  assert.deepEqual(Object.keys(world.moments[0].sections), ["person"], "only what changed is kept");
  const back = backTo(world, "two");
  assert.equal(back.world.person.values.fortune, 2000);
  assert.equal(back.world.circle.people.length, 1);
  assert.equal(back.world.phone, undefined);
  assert.deepEqual(back.world.moments.map((moment) => moment.id), ["one"]);
  assert.match(back.world.character.powers.find((power) => power.act === "back").uses[0].note, /back to before "two"/);
  // And back again from there, to the first.
  assert.equal(backTo(back.world, "one").world.person.values.fortune, 3000);
  assert.deepEqual(momentsToday(world, "2016-02-07"), []);
  assert.deepEqual(momentsToday({ ...world, scene: {} }, TODAY), []);
  for (let i = 0; i < 20; i += 1) world = withMoment(world, { id: `m${i}`, text: "x", date: TODAY });
  assert.equal(world.moments.length, MOMENTS_MOST);
  assert.equal(withMoment(world, { id: "n", text: "x", date: "2016-02-07" }).moments.length, 1, "a new day keeps none of yesterday's");
  const plain = { character: {} };
  assert.equal(withMoment(plain, { id: "x" }), plain, "nothing is kept for one who cannot go back");
  const note = rewindNote({ text: "Ask her out" }, [{ role: "user", text: "Ask her out" }, { role: "advisor", text: "**[6 February]**\n\nShe laughs and says no.\n\n1. **Warlord** — go" }]);
  assert.match(note, /You: Ask her out[\s\S]*- She laughs and says no\.[\s\S]*as they were at that moment/);
  assert.doesNotMatch(note, /Warlord/);
});

// "After a year couldn't it just be a MASSIVE list of used powers?" (HazePURPLEx, 2026-12-17).
test("a year of powers leaves the last use of one he calls on, nothing said of one always at work, and everyone who saw", async () => {
  const { describeRecordChanges } = await import("./recordChanges.js");
  const { normalizeCharacter } = await import("./character.js");
  let character = normalizeCharacter({ powers: [{ name: "Teleportation" }, { name: "Absolute Mind", always: true, every: 2 }, { name: "Echo", limits: "twice a week" }] });
  const file = (line, date) => { const done = fileCharacterReply({ character }, line, { player: "Zandar", date }); const was = character; character = done.world.character; return describeRecordChanges({ character: was }, { character }).notes; };
  file("[CHARACTER] power use | name: Teleportation | note: first | seen by: Nell Draycott", "2016-01-01");
  for (let day = 1; day <= 28; day += 1) for (const month of ["02", "03"]) for (const name of ["Teleportation", "Absolute Mind", "Echo"]) file(`[CHARACTER] power use | name: ${name} | note: day ${day}`, `2016-${month}-${String(day).padStart(2, "0")}`);
  const [go, mind, echo] = character.powers;
  assert.deepEqual([go.uses.length, mind.uses.length], [1, 0]);
  assert.deepEqual([mind.lastUsed, go.seenBy], ["2016-03-28", ["Nell Draycott"]]);
  assert.ok(echo.uses.length > 1, "one with a limit is still counted");
  assert.deepEqual(file("[CHARACTER] power use | name: Absolute Mind | note: read it all", "2016-03-30"), [], "no message for one always at work");
  assert.deepEqual(file("[CHARACTER] power use | name: Teleportation | note: to Paris", "2016-03-30"), ["Power used: Teleportation (to Paris)"]);
  // Somebody saw the one he used with the button: no second use of it.
  assert.deepEqual(file("[CHARACTER] power seen | name: Teleportation | by: Luc Martin", "2016-03-30"), ["Power seen: Teleportation, by Luc Martin"]);
  assert.deepEqual([character.powers[0].uses[0].note, character.powers[0].seenBy], ["to Paris", ["Nell Draycott", "Luc Martin"]]);
  // A save from before: its lists shrink, and who saw is kept.
  const old = normalizeCharacter({ powers: [{ name: "A", always: true, uses: [{ date: "2016-01-01", note: "x", seen: "Mia" }, { date: "2016-01-02", note: "y" }] }] }).powers[0];
  assert.deepEqual([old.uses, old.lastUsed, old.seenBy], [[], "2016-01-02", ["Mia"]]);
});

// "The Grip power seems to get confused for a robotics power lol" (HazePURPLEx, 2026-12-17).
test("the Advisor and a time skip are told what a power only for a scene is, and it is not work to train", async () => {
  const { planSuggestions } = await import("./weekPlanner.js");
  const { readyPowersFor } = await import("./readyPowers.js");
  const character = { powers: [{ name: "Master Roboticist", does: "He builds robots.", when: "something could be built" }, { name: "The Grip", scene: true, secret: true, does: "First of it. The rest of it.", limits: "Its limits.", settings: "Off, Low", setting: "Low" }] };
  const meant = /For sex only\. These have nothing to do with his work, robots, machines[^\n]*\n- The Grip \(now: Low\): First of it\.\n/;
  assert.match(powersLastBlock(character, { question: "I fix the robot's gripper" }), meant);
  assert.match(powersSkipText(character), meant);
  assert.match(powersLastBlock(character, { question: "she feels the grip" }), /- The Grip: First of it\. The rest of it\.; limits: Its limits\./, "the one he names, in full");
  assert.doesNotMatch(powersLastBlock({ powers: character.powers.slice(0, 1) }), /For sex only/);
  const trained = JSON.stringify(planSuggestions({ character }));
  assert.ok(trained.includes("Train Master Roboticist") && !trained.includes("The Grip"));
  assert.equal(readyPowersFor([], { bedroom: true }).find(({ power }) => power.name === "The Grip").record.scene, true, "added with one press, it is for a scene too");
});

// "the magnitism and attractiness and even the genious are barely mentioned by the advisor during convos ... NO npcs
// even mention it" (HazePURPLEx, 2026-12-21).
test("the most overdue always-on power comes first, so each takes its turn", () => {
  const c = { looks: 10, powers: [
    { name: "Kinetic Engine", always: true, every: 7, does: "x" },
    { name: "Fortune Thread", always: true, every: 7, does: "x", lastUsed: "2016-01-01" },
    { name: "Absolute Mind", always: true, every: 2, does: "x", lastUsed: "2016-01-01" },
    { name: "Magnetism", always: true, every: 3, does: "x", lastUsed: "2016-01-02" },
  ] };
  // Never shown first; then by how far past its own days (Absolute Mind 9/2, Magnetism 8/3, Fortune 9/7).
  assert.deepEqual(powersDue(c, "2016-01-10").map((p) => p.name), ["Kinetic Engine", "Absolute Mind", "Magnetism", "Fortune Thread"]);
});

test("how people take him: last in the Advisor's prompt and in a skip, seen by everyone, both sides of it", () => {
  const c = { looks: 10, powers: [{ name: "Magnetism", always: true, every: 3, does: "People are drawn to him.", settings: ["Off", "Low", "Full"], setting: "Full", secret: true }, { name: "Absolute Mind", always: true, every: 2, does: "IQ 175.", secret: true }] };
  const last = powersLastBlock(c, { date: "2016-01-10" });
  assert.ok(last.includes(presenceText(c)) && last.trimEnd().endsWith(powerReactionsText(c)), "last of all, then how people take his powers");
  assert.match(last, /\[How People Take Him: Every Reply\]/);
  assert.match(last, /the most beautiful man most of them will ever see \(10 out of 10\)/);
  assert.match(last, /Magnetism \(now Full\), Absolute Mind|Absolute Mind.*Magnetism \(now Full\)/);
  assert.match(last, /shows at least one person reacting to him, and people say so in their own words/);
  assert.match(last, /That they are powers is his secret; what they do, everyone sees/);
  // Both sides, as for the most beautiful people in real life: the pull (interest, decisions swayed) and the cost.
  assert.match(last, /The pull, most of the time: it sways people's decisions without their knowing it/);
  assert.match(last, /Many want him and show it/);
  assert.match(last, /The cost, about one time in four: he is treated as a face, not a person/);
  assert.match(last, /It changes how people behave, never what he can do/);
  assert.match(last, /Their interest is their own: they truly want him, and what they do about it is their own choice\. Only adults/);
  assert.match(last, /feels: <how they are drawn to him>/);
  assert.match(powersSkipText(c, { player: "Rowan", date: "2016-01-10" }), /How people take him: To look at he is .*The pull.*The cost.*Each event this period that has people meeting him shows some of this/);
  assert.equal(presenceText({ powers: [{ name: "Teleportation", does: "x" }] }), "", "nothing to see: no block");
  assert.match(presenceText({ looks: 8, powers: [] }), /gorgeous \(8 out of 10\)/);
  assert.equal(presenceText({ looks: 8, powers: [{ name: "Magnetism", always: true, settings: ["Off", "Full"], setting: "Off" }] }).includes("Magnetism"), false, "a power switched off is not at work");
});

test("the Advisor and skips use the new reaction rules without a conflicting limit on the sheet", () => {
  for (const looks of [8, 9, 10]) {
    const c = { looks, powers: [{ name: "Magnetism", always: true }] };
    for (const [sheet, reactions] of [
      [advisorCharacterBlock(c), powersLastBlock(c)],
      [skipCharacterBlock(c), powersSkipText(c)],
    ]) {
      assert.ok(sheet.includes(`How good-looking he is: ${looks} out of 10`));
      assert.ok(!sheet.includes("It gets him noticed, and nothing more"));
      assert.ok(reactions.includes("it sways people's decisions"));
      assert.ok(reactions.includes("their own choice"));
    }
  }
});

test("high looks can still influence decisions on a sheet without a powers block", () => {
  const c = { looks: 10, powers: [] };
  for (const sheet of [advisorCharacterBlock(c), skipCharacterBlock(c)]) {
    assert.ok(sheet.includes("His looks can sway decisions"));
  }
  assert.ok(!advisorCharacterBlock({ looks: 5 }).includes("His looks can sway decisions"));
});

// "some women are attracted to the powerful guy with super powers, a few may be scared, some may see it a way to get
// revenge ... some may think who shit thats a god ... he should natrually attract women of power"; "don't create cults
// ... i want to control those ... they may text offering there selfs, as say a groupie would do" (HazePURPLEx, 2026-12-21).
test("how people take his powers: drawn in, awed, scared, scheming; groupies reach out; no cult forms on its own", () => {
  const c = { powers: [{ name: "Lightning", does: "Chain lightning." }, { name: "The Grip", scene: true, does: "x" }] };
  const block = powerReactionsText(c);
  assert.match(block, /^\[How People Take His Powers\]/);
  assert.match(block, /Drawn to it, the most common/);
  assert.match(block, /Some reach out as a groupie would, offering themselves: a text if they have his number/);
  assert.match(block, /Power draws power: women of power above all \(a chief executive, a minister, an heiress, a star, a crime boss\)/);
  assert.match(block, /to them he is a god/);
  assert.match(block, /No following or cult forms from it on its own: founding one is his alone to do\./);
  assert.match(block, /Scared, some/);
  assert.match(block, /Opportunists, now and then: they see a weapon, for revenge on an ex, a boss or a rival/);
  assert.match(block, /nobody is controlled, and everyone who wants him or offers themselves is an adult/);
  assert.doesNotMatch(block, /\[HOUSEHOLD\] cult add|member add/);
  assert.match(powersSkipText(c, { player: "Rowan", date: "2016-01-10" }) || "", /How people take his powers:|^$/);
  assert.equal(powerReactionsText({ powers: [{ name: "The Grip", scene: true }] }), "", "scene powers alone: nothing to see");
  assert.match(powerReactionsText(c, { skip: true }), /^How people take his powers: .*A reaction that lasts goes on their card/);
});
