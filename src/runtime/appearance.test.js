import assert from "node:assert/strict";
import test from "node:test";
import { appearanceOf, appearanceText, applyLookLine, isBuilt, normalizeAppearance, putBack, withAppearance, withTraining } from "./appearance.js";
import { advisorCharacterBlock, fileCharacterReply, normalizeCharacter, skipCharacterBlock } from "./character.js";
import { presenceText } from "./powersInPlay.js";
import { strengthsOf } from "./sceneDrive.js";

const date = "2016-02-01", man = () => normalizeCharacter({ body: "Broad, with a crooked smile.", looks: 9, appearance: { height: "188 cm", build: "Lean", defined: "very", eyes: "green", hair: "swept", hairColour: "raven", beard: "stubble", dress: "dark suits", marks: [{ what: "a scar", where: "left brow" }] } });

test("nothing set is nothing kept and nothing said", () => {
  assert.equal(normalizeAppearance({}), null); assert.equal(appearanceText({}), ""); assert.equal("appearance" in normalizeCharacter({ body: "Tall." }), false);
  assert.doesNotMatch(skipCharacterBlock({ body: "Tall." }), /look set|How he looks/);
});
test("what he sets is kept with his own text and his mark, and told to the Advisor and a skip", () => {
  const c = man();
  assert.equal(c.body, "Broad, with a crooked smile."); assert.equal(c.looks, 9); assert.equal(c.appearance.height, 188);
  for (const told of [advisorCharacterBlock(c, { date }), skipCharacterBlock(c, { date })]) { assert.match(told, /How he looks: 188 cm, lean, very defined, raven hair, swept back, green eyes, stubble\. Marks: a scar \(left brow\)\. Dresses: dark suits\./); assert.match(told, /Body: Broad/); }
  assert.equal(appearanceText(withAppearance(c, { height: "", marks: [] })).includes("188"), false);
  assert.ok(appearanceText(c, { brief: true }).length < 80);
});
test("the story changes his hair, beard, clothes and marks, never his height, build or mark; each can be put back", () => {
  const c = man(), { character, notes } = applyLookLine(c, { hair: "Shaved", mark: "a burn, right hand", height: "150", build: "big", looks: "2" }, { date, story: true });
  assert.deepEqual(notes, ["Hair: Shaved", "New: a burn, right hand"]);
  const now = normalizeCharacter(character);
  assert.deepEqual([now.appearance.height, now.appearance.build, now.looks, now.appearance.hair, now.appearance.marks.length], [188, "lean", 9, "none", 2]);
  const { log: _log, ...back } = appearanceOf(putBack(now, "look-1")), { log: _none, ...was } = appearanceOf(c);
  assert.deepEqual(back, was);
  assert.equal(applyLookLine(c, { hair: "swept" }, { date }).notes.length, 0);
});
test("a line of a skip's or the Advisor's is filed", () => {
  const sheet = fileCharacterReply({ character: man() }, "[CHARACTER] look set | hair colour: Platinum | unmark: a scar", { player: "p", date, public: true }).world.character;
  assert.equal(sheet.appearance.hairColour, "platinum"); assert.equal(sheet.appearance.marks, undefined);
  const tall = fileCharacterReply({ character: man() }, "[CHARACTER] look set | height: 192 | looks: 3", { player: "p", date }).world.character;
  assert.deepEqual([tall.appearance.height, tall.looks], [192, 9]);
});
test("no price for being good-looking, and nothing found out by a word in his text", () => {
  assert.doesNotMatch(presenceText({ looks: 10 }), /The cost|turns hostile|not a person/);
  assert.equal(isBuilt({ body: "athletic and muscular" }), false); assert.equal(isBuilt(man()), true);
  assert.equal(strengthsOf({ character: { powers: [{ name: "Small Talk", does: "Endless charm." }] } }).appeal, 0);
  assert.equal(strengthsOf({ character: { powers: [{ name: "Magnetism", does: "x" }] } }).appeal, 1);
});

test("training kept goes up a step at a time, waits where he hasn't said, stops at the top and can be put back", () => {
  const start = { appearance: { build: "lean", defined: "some" } }, one = withTraining(start, 11).character;
  assert.deepEqual([one.appearance.defined, one.appearance.training], ["some", { defined: 11, build: 11 }]);
  const two = withTraining(one, 1, { date: "2016-05-01" });
  assert.deepEqual([two.character.appearance.defined, two.character.appearance.build, two.character.appearance.training, two.notes.length], ["defined", "lean", { build: 12 }, 1]);
  assert.equal(putBack(two.character, two.character.appearance.log[0].id).appearance.defined, "some");
  const far = withTraining(start, 400).character.appearance;
  assert.deepEqual([far.defined, far.build, far.training], ["very", "big", undefined]);
  const off = withTraining({ appearance: { build: "lean", defined: "soft", training: { noBuild: true } } }, 80).character.appearance;
  assert.deepEqual([off.defined, off.build, off.training], ["very", "lean", { noBuild: true }]);
  const waiting = withTraining({}, 30).character;
  assert.equal(appearanceText(waiting), "");
  assert.equal(withTraining({ appearance: { ...waiting.appearance, defined: "soft" } }, 1).character.appearance.defined, "defined");
  assert.equal(withTraining(start, 0).character, start);
});
test("hair with no colour picked reads as a style, not as a second thing", () => {
  assert.equal(appearanceText({ appearance: { height: 185, hair: "crop" } }), "185 cm, hair: textured crop.");
  assert.equal(appearanceText({ appearance: { height: 185, hair: "crop", hairColour: "black" } }), "185 cm, black hair, textured crop.");
});
