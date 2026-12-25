/*! Open Historia — what the AI is told of his bars, and what it may say of them: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/yourStatsTold.test.js
import assert from "node:assert/strict";
import { test } from "node:test";
import { advisorPersonBlock, readPersonLines, skipPersonBlock } from "./person.js";
import { barDoesNow, barValue, herDoes, withYourStatsBegun, yourStatRows } from "./yourStats.js";

const DAY = "2016-01-10", player = "Nat Bryce", values = { fortune: 100, partners: 1, fitness: 31, intellect: 88, charm: 44, publicProfile: 22, connections: 12, reputation: 50, business: 38, leadership: 19, politicalInfluence: 6, underworld: 27, warlord: 30, architect: 24, paragon: 20, ringControl: 14 };
const rows = [{ key: "fortune", label: "Fortune", kind: "currency", prefix: "£" }, { key: "partners", label: "Partners", kind: "number" }, ...yourStatRows()];
const plain = { person: { home: "United Kingdom", stats: rows, values }, household: { settings: { partnersStat: "partners" } }, character: { settings: { fortuneStat: "fortune" }, powers: [{ name: "Mend" }] } };
const world = withYourStatsBegun(plain);
const say = (text, tagged = true, from = world) => readPersonLines(from, text, { date: DAY, tagged, player });

test("told as he approved it: each bar, its level in words, how near the next, his form, his lives and his powers", () => {
  const told = advisorPersonBlock(world, { player, date: DAY });
  for (const line of ["- Fitness 31, level 2: fair", "- Intellect 88, level 5: one of the best", "- Charm 44, level 3: good", "- Business 38, level 2, 2 from the next: fair", "- Leadership 19, level 1, 1 from the next: just starting", "- Street name 27, level 2: fair", "Form: ordinary. Three lives: Warlord 30, Architect 24, Paragon 20. Power control 14."]) assert.ok(told.includes(line), line);
  assert.match(told, /A low one never stops him, and nothing he orders is made smaller by it/); assert.match(told, /\[YOU\] <which> \| set <number>/);
  assert.match(told, /- Fortune \(fortune\)/); assert.doesNotMatch(told, /\[STATS\]|- Fitness \(fitness\)/, "nothing else is his to move by a number");
  assert.match(advisorPersonBlock({ ...world, person: { ...world.person, stats: [...rows, { key: "faith", label: "Faith", kind: "index" }] } }, { player }), /\[STATS\]/);
  assert.doesNotMatch(advisorPersonBlock({ ...world, character: { ...world.character, powers: [] } }, { player }), /Power control/);
});
test("a skip is told the same with its own line, and an older game what it always was", () => {
  const told = skipPersonBlock(world, { player, date: DAY });
  assert.match(told, /characterUpdates line you \| <which of the ten>/); assert.match(told, /\[Nat Bryce's Home and Personal Stats\]/); assert.doesNotMatch(told, /"stat \|/);
  assert.match(skipPersonBlock(plain, { player }), /"stat \| <stat>/); assert.doesNotMatch(skipPersonBlock(plain, { player }), /What He Is Like/);
  assert.match(advisorPersonBlock(plain, { player }), /\[STATS\]/);
  assert.ok(told.length < 2700, String(told.length)); assert.ok(advisorPersonBlock(world, { player }).length < 2900);
});
test("a word for its size counts, with the reason; a life by a choice; a number only where he set it", () => {
  const { world: now, reply, notes, changed } = say("He steps down.\n[YOU] Charm | large | the speech landed\n**[YOU] Warlord | chose | he took it by force**\nThe room is quiet.");
  assert.equal(changed, true); assert.equal(reply, "He steps down.\nThe room is quiet."); assert.equal(barValue(now, "charm"), 52); assert.equal(barValue(now, "warlord"), 31);
  assert.deepEqual(now.person.yours.log.map((row) => [row.stat, row.why, row.by]), [["charm", "the speech landed", 8], ["warlord", "he took it by force", 1]]); assert.match(notes[0], /Charm 44 → 52 \(the speech landed\)/);
  assert.equal(barValue(say("[YOU] Fitness | set 80").world, "fitness"), 80); assert.equal(barValue(say("you | Fitness | set 95 | He becomes the fittest man in London", false).world, "fitness"), 95);
  assert.equal(barValue(say("you | Trust | medium | he kept his word", false).world, "reputation"), 54);
});
test("what it can't be, or a man speaking, moves nothing", () => {
  assert.equal(say("[YOU] Charm | +40 | why").world, world); assert.equal(say("[YOU] Charm | chose | why").world, world, "that is for a life"); assert.equal(say("[YOU] Fortune | huge | why").world, world);
  const spoken = "[You] Where are you?\nYou walk in | and stop."; assert.equal(say(spoken).reply, spoken); assert.equal(say("you walk in, and she smiles", false).changed, false);
  assert.equal(barValue(say("[STATS] Charm | +3 | the party").world, "charm"), 47, "a line of the old kind is still read");
  assert.equal(say("[YOU] Charm | large | x", true, plain).world, plain);
});
test("his screen says what the woman of a life brings, and a life doubled once he is the Emperor in full", () => {
  const with3 = (level, back = true) => ({ ...world, person: { ...world.person, values: { ...world.person.values, warlord: level, architect: level, paragon: level } }, household: { mirrors: [["Seraphina Gaskell", "warlord"], ["Valeria Thorne", "architect"], ["Sophie Sterling", "paragon"]].map(([name, form]) => ({ name, form, back, knows: "yes" })) } });
  assert.equal(herDoes(with3(30, false), "warlord"), ""); assert.equal(herDoes(world, "paragon"), "");
  assert.equal(herDoes(with3(30), "warlord"), "Seraphina brings 10 men to your street fights"); assert.match(herDoes(with3(30), "architect"), /10% more for what Valeria/); assert.match(herDoes(with3(30), "paragon"), /With Sophie your movements grow 10% faster/);
  assert.match(barDoesNow(with3(100), "warlord"), /30% better/); assert.match(barDoesNow(with3(100, false), "warlord"), /15% better/); assert.match(barDoesNow(with3(100), "charm"), /48% of those/);
});
