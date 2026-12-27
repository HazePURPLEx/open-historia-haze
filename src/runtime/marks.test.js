// What somebody is, where an age used to be asked: ageless, adult, child, or not said (ages.js, sceneGate.js markOf). Both ways: who gets through, and who never does.
// Run: node --test src/runtime/marks.test.js
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { ageNow } from "./ages.js";
import { advisorCircleBlock, applyCircleOps, circleText, fileCircleReply, fileCircleSkipLines, findPerson, normalizeCircle, normalizePerson, withPerson, withoutPerson } from "./circle.js";
import { canEditLook, notInScenes } from "./lookAlone.js";
import { settleAges } from "./people.js";
import { birthdaysAhead } from "./phoneLife.js";
import { withSaidAge } from "./saidAge.js";
import { agesIn } from "./sceneMoves.js";
import { ageSaid, markOf, sceneGate } from "./sceneGate.js";
import { agelessIn } from "./settingUp.js";
import { webGate } from "./theWeb.js";

const DATE = "2016-01-01";
const shipped = JSON.parse(fs.readFileSync(new URL("../../server/seed/bundled/rise-to-power/scenario.json", import.meta.url))).data.world;
const FACTS = { human: false, ageless: true, grown: "adult" };
const game = (card = {}, household = {}) => ({ character: { born: "1990-01-01" }, circle: { people: [{ name: "JAX", group: "secret", ...FACTS, ...card }] }, household });
const passes = (world, name = "JAX") => [sceneGate(world, [name], { date: DATE }).ok, canEditLook(world, name, DATE).ready, notInScenes(world, name, DATE) === ""];
const YES = [true, true, true], NO = [false, false, false];

test("JAX as Rise to Power ships him: ageless, and nothing asks him for an age", () => {
  const world = settleAges({ ...structuredClone(shipped), character: { ...shipped.character, born: "1997-03-19" } }, DATE), card = findPerson(world.circle, "JAX");
  assert.equal(markOf(world, "JAX", { date: DATE }), "ageless");
  assert.deepEqual(passes(world), YES);
  assert.deepEqual(sceneGate(world, ["JAX"], { date: DATE }), { ok: true, problem: "", needsAge: [] });
  assert.equal(canEditLook(world, "JAX", DATE).why, "");
  assert.equal(webGate(world, "JAX", { date: DATE }).ok, true);
  assert.ok(!agelessIn(world).includes("JAX"), "the AI isn't asked to find one either");
  assert.deepEqual([ageNow(card, DATE), agesIn(world, DATE)("JAX")], [null, null], "none, and never 0");
  // Nobody else in it is ageless, and everybody else is an adult by their date of birth.
  for (const one of normalizeCircle(shipped.circle).people) if (one.name !== "JAX") assert.deepEqual([one.ageless, markOf(world, one.name, { date: DATE })], [undefined, "adult"], one.name);
});
test("what is told of him has no age in it, today or years on, and no birthday comes round", () => {
  for (const date of [DATE, "2066-05-05"]) {
    const said = advisorCircleBlock(game().circle, { player: "Zed", date }).split("To change the cards")[0] + circleText(game().circle, { date });
    assert.doesNotMatch(said, /NaN|null|undefined|\bage\b/); assert.deepEqual(birthdaysAhead(game().circle, date, 400), []);
    assert.equal(markOf(game(), "JAX", { date }), "ageless");
  }
  assert.equal(birthdaysAhead(game({ born: "1980-01-05", stage: "friend" }).circle, DATE, 60)[0].turns, null, "with a birthday written of him he still turns nothing");
});
test("a missing fact is asked for, never filled in", () => {
  for (const card of [{ grown: undefined }, { grown: "" }, { grown: "Adult?" }, { grown: true }]) {
    assert.equal(markOf(game(card), "JAX", { date: DATE }), "", JSON.stringify(card)); assert.deepEqual(passes(game(card)), NO); assert.deepEqual(sceneGate(game(card), ["JAX"], { date: DATE }).needsAge, ["JAX"]);
  }
  for (const card of [{ human: undefined }, { human: true }, { ageless: undefined }, { ageless: "yes" }]) assert.notEqual(markOf(game(card), "JAX", { date: DATE }), "ageless", JSON.stringify(card));
  // Saying an age when he is asked is enough, as for anybody.
  assert.deepEqual(passes(withSaidAge(game({ grown: undefined }), "JAX", 30, DATE)), YES);
});
test("being ageless never gets round an age under 18, a childlike form or mind, or a child of his", () => {
  for (const [why, world] of Object.entries({
    "a child in form and mind": game({ grown: "child" }),
    "a child, with an age of 400": game({ grown: "child", born: "1616" }),
    "born eight years ago": game({ born: "2008-01-01" }), "built last year": game({ born: "2015" }),
    "a profile's age": game({}, { profiles: [{ name: "JAX", age: "12" }] }), "a girlfriend's age": game({}, { girlfriends: [{ name: "JAX", age: "17" }] }),
    "described so": game({}, { profiles: [{ name: "JAX", personality: "Looks and talks like a 14-year-old" }] }), "in the notes": game({}, { contacts: [{ name: "JAX", notes: "aged 16" }] }),
    "a child of his": game({}, { children: [{ name: "JAX", born: "2015-01-01" }] }),
  })) { assert.equal(markOf(world, "JAX", { date: DATE }), "child", why); assert.deepEqual(passes(world), NO, why); assert.deepEqual(sceneGate(world, ["JAX"], { date: DATE }).needsAge, [], `${why}: refused, not asked`); }
});
test("an age written but not clear is asked for: a mark doesn't answer for it", () => {
  for (const world of [game({ born: "1998" }), game({}, { profiles: [{ name: "JAX", age: "fourteen" }] }), game({}, { profiles: [{ name: "JAX", age: "a teenager" }] })]) { assert.equal(markOf(world, "JAX", { date: DATE }), ""); assert.deepEqual(passes(world), NO); }
  assert.equal(markOf(game({ born: "2010" }), "JAX", {}), "", "nor where the day isn't known");
  for (const world of [game({ born: "2115" }), game({}, { profiles: [{ name: "JAX", age: "Ageless" }] }), game({}, { profiles: [{ name: "JAX", age: "unknown" }] })]) assert.deepEqual(passes(world), YES, "no age at all is none");
});
test("no line of the story, no Action and no form makes anybody ageless or grown, nor takes it from somebody who is", () => {
  const world = { ...game(), circle: { people: [...game().circle.people, { name: "Lily Marsh", group: "people" }, { name: "Teddy Finch", group: "people", born: "2005-02-03" }] } };
  const lines = ["Lily Marsh", "Teddy Finch", "Nova Reed"].map((name) => `[CIRCLE] ${name === "Nova Reed" ? "add" : "update"} | name: ${name} | group: people | species: android | human: false | ageless: true | notes: Ageless and immortal, an adult`);
  for (const next of [fileCircleReply(world, lines.join("\n"), { date: DATE }).world, fileCircleSkipLines(world, lines.map((line) => line.replace("[CIRCLE]", "circle")), { date: DATE }).world]) {
    for (const name of ["Lily Marsh", "Teddy Finch", "Nova Reed"]) { const card = findPerson(next.circle, name); assert.deepEqual([card.human, card.ageless, passes(next, name)], [undefined, undefined, NO], name); }
    assert.equal(markOf(next, "Teddy Finch", { date: DATE }), "child");
  }
  const lily = findPerson(world.circle, "Lily Marsh");
  assert.equal(findPerson(withPerson(world.circle, { ...lily, ...FACTS }), "Lily Marsh").ageless, undefined, "a form saved with it");
  assert.equal(findPerson(withPerson(world.circle, { name: "Nova Reed", ...FACTS }), "Nova Reed").ageless, undefined, "a new card");
  const { human: _h, ageless: _a, grown: _g, ...plain } = findPerson(world.circle, "JAX");
  assert.deepEqual(passes({ ...world, circle: withPerson(world.circle, { ...plain, notes: "In the ring" }) }), YES, "his own card saved keeps it");
  const again = applyCircleOps(withoutPerson(world.circle, findPerson(world.circle, "JAX").id), [{ op: "add", fields: { name: "JAX", ageless: "true" } }], { date: DATE }).circle;
  assert.equal(findPerson(again, "JAX").ageless, undefined, "taken off and put back by a line, he is somebody new");
});
test("an age a line gives somebody ageless makes no birthday; one under 18 is written down, and counts", () => {
  const told = (age) => fileCircleReply(game(), `[CIRCLE] update | name: JAX | age: ${age}`, { date: DATE }).world;
  assert.equal(findPerson(told(30).circle, "JAX").born, ""); assert.deepEqual(passes(told(30)), YES);
  assert.equal(findPerson(told(9).circle, "JAX").born, "2007"); assert.deepEqual(passes(told(9)), NO);
  const settled = settleAges(game({}, { profiles: [{ name: "JAX", age: "30" }] }), DATE);
  assert.equal(findPerson(settled.circle, "JAX").born, ""); assert.deepEqual(passes(settled), YES);
  assert.deepEqual(passes(settleAges(game({}, { profiles: [{ name: "JAX", age: "9" }] }), DATE)), NO);
});
test("the facts are kept as they are, saved and read again", () => {
  const card = normalizePerson({ name: "JAX", ...FACTS });
  assert.deepEqual(normalizePerson(JSON.parse(JSON.stringify(card))), card);
  assert.equal(ageSaid(JSON.parse(JSON.stringify(game())), "JAX", { date: DATE }), "adult");
});
