// What somebody is, where an age used to be asked: ageless, adult, child, or not said (ages.js, sceneGate.js markOf). Both ways: who gets through, and who never does.
// Run: node --test src/runtime/marks.test.js
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { ageNow, atLeast } from "./ages.js";
import { MARKS_ASKED, advisorCircleBlock, ageRule, applyCircleOps, circleText, fileCircleReply, fileCircleSkipLines, findPerson, knowsAge, normalizeCircle, normalizePerson, skipAgeField, skipCircleBlock, withBornTyped, withGrown, withPerson, withoutPerson } from "./circle.js";
import { canEditLook, notInScenes } from "./lookAlone.js";
import { MARK_LABEL, ageSeen, markLabel, markShown } from "./marks.js";
import { settleAges, syncPeople } from "./people.js";
import { herBedroomBlock, herRecordBlock } from "./household.js";
import { birthdaysAhead } from "./phoneLife.js";
import { withSaidAge } from "./saidAge.js";
import { agesIn } from "./sceneMoves.js";
import { ageSaid, markOf, saidUnderAge, sceneGate } from "./sceneGate.js";
import { agelessIn, agesAsked } from "./settingUp.js";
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

// --- Everybody else: Adult or Child --------------------------------------------------------------------------------------
const people = (...cards) => ({ character: { born: "1990-01-01" }, circle: { people: cards.map((one) => ({ group: "people", ...one })) }, household: {} });
const line = (world, said, skip = false) => (skip ? fileCircleSkipLines(world, [`circle ${said}`], { date: DATE }) : fileCircleReply(world, `[CIRCLE] ${said}`, { date: DATE })).world;
const cardOf = (world, name) => findPerson(world.circle, name, { loose: false });

test("somebody marked an adult is one with no age typed, in how they look and in scenes; a child never is; nobody said is asked", () => {
  const world = people({ name: "Mara Finch", grown: "adult" }, { name: "Teddy Finch", grown: "child" }, { name: "Olu Bright" });
  assert.deepEqual(["Mara Finch", "Teddy Finch", "Olu Bright"].map((name) => [markLabel(world, name, DATE), passes(world, name)]), [["Adult", YES], ["Child", NO], ["", NO]]);
  assert.deepEqual(sceneGate(world, ["Olu Bright"], { date: DATE }).needsAge, ["Olu Bright"]); assert.deepEqual(sceneGate(world, ["Teddy Finch"], { date: DATE }).needsAge, [], "refused, never asked");
  assert.equal(sceneGate(world, ["Mara Finch", "Teddy Finch"], { date: DATE }).ok, false, "nor beside an adult");
});
test("an age under 18, written or described, beats an adult's mark", () => {
  for (const world of [people({ name: "Mara Finch", grown: "adult", born: "2000-06-01" }), ...[{ profiles: [{ name: "Mara Finch", age: "16" }] }, { contacts: [{ name: "Mara Finch", notes: "a 15-year-old" }] }].map((household) => ({ ...people({ name: "Mara Finch", grown: "adult" }), household }))]) {
    assert.equal(markOf(world, "Mara Finch", { date: DATE }), "child"); assert.deepEqual(passes(world, "Mara Finch"), NO);
  }
  assert.equal(markOf(people({ name: "Mara Finch", grown: "adult", born: "1998" }), "Mara Finch", { date: DATE }), "", "18 this year, and perhaps not yet: asked");
});
test("a child grows up on their 18th birthday by the date they were born, and not a day before", () => {
  const world = people({ name: "Teddy Finch", born: "1998-03-10" }), on = (date) => [markLabel(world, "Teddy Finch", date), sceneGate(world, ["Teddy Finch"], { date }).ok, canEditLook(world, "Teddy Finch", date).ready];
  assert.deepEqual(on("2016-03-09"), ["Child", false, false]); assert.deepEqual(on("2016-03-10"), ["Adult", true, true]);
});
test("what the story says of somebody new is a fact on their card, on the Advisor's line and a skip's", () => {
  for (const skip of [false, true]) {
    const world = line(line(line(people(), "add | name: Nova Reed | group: people | grown: adult", skip), "add | name: Kit Reed | group: people | grown: child", skip), "add | name: Sam Vale | group: people | role: a grown man", skip);
    assert.deepEqual(["Nova Reed", "Kit Reed", "Sam Vale"].map((name) => markLabel(world, name, DATE)), ["Adult", "Child", ""], "and no words but its own say it");
    assert.equal(markLabel(line(people(), "add | name: Nova Reed | group: people | age: 15 | grown: adult", skip), "Nova Reed", DATE), "Child", "their age comes first");
    assert.equal(markLabel(line(people(), "add | name: Nova Reed | group: people | grown: probably adult", skip), "Nova Reed", DATE), "");
  }
});
test("no child is made an adult by a line, by hand or by an age", () => {
  for (const child of [{ name: "Teddy Finch", grown: "child" }, { name: "Teddy Finch", born: "2005-02-03" }]) {
    const world = people(child), id = cardOf(world, "Teddy Finch").id;
    for (const said of ["grown: adult", "age: 25", "born: 1980-01-01", "age: 25 | grown: adult"]) for (const skip of [false, true]) assert.equal(markLabel(line(world, `update | name: Teddy Finch | ${said}`, skip), "Teddy Finch", DATE), "Child", said);
    assert.equal(markLabel(line(line(world, "remove | name: Teddy Finch"), "add | name: Teddy Finch | age: 25 | grown: adult"), "Teddy Finch", DATE), "Child", "nor off and on again");
    assert.equal(markOf({ circle: withGrown(world.circle, "Teddy Finch", "adult") }, "Teddy Finch", { date: DATE }), "child");
    for (const born of ["1980", "1998-01-01", "2115", ...(child.born ? [""] : [])]) { const typed = withBornTyped(world.circle, id, born, DATE); assert.ok(typed.problem, born); assert.deepEqual(typed.circle, normalizeCircle(world.circle)); }
    assert.equal(markLabel({ ...world, circle: withPerson(world.circle, { ...cardOf(world, "Teddy Finch"), grown: "adult" }) }, "Teddy Finch", DATE), "Child");
    assert.equal(markLabel(settleAges({ ...world, household: { profiles: [{ name: "Teddy Finch", age: "30" }] } }, DATE), "Teddy Finch", DATE), "Child");
  }
});
test("a child whose age is written after all grows up by it", () => {
  const world = people({ name: "Teddy Finch", grown: "child" }), id = cardOf(world, "Teddy Finch").id;
  for (const next of [line(world, "update | name: Teddy Finch | age: 16"), { ...world, circle: withBornTyped(world.circle, id, "2000", DATE).circle }, settleAges({ ...world, household: { profiles: [{ name: "Teddy Finch", age: "16" }] } }, DATE)]) {
    const card = cardOf(next, "Teddy Finch"); assert.deepEqual([card.born, card.grown], ["2000", undefined]);
    assert.deepEqual([markLabel(next, "Teddy Finch", DATE), markOf({ ...next, household: {} }, "Teddy Finch", { date: "2019-01-01" })], ["Child", "adult"]);
  }
});
test("an adult by their mark can be told to be a child, and an age is his to add", () => {
  const world = people({ name: "Mara Finch", grown: "adult" });
  assert.equal(markLabel(line(world, "update | name: Mara Finch | grown: child"), "Mara Finch", DATE), "Child");
  const aged = line(world, "update | name: Mara Finch | age: 34"); assert.deepEqual([markLabel(aged, "Mara Finch", DATE), atLeast(cardOf(aged, "Mara Finch"), DATE)], ["Adult", 34]);
  assert.equal(findPerson(withGrown(game({ grown: undefined }).circle, "JAX", "adult"), "JAX").grown, undefined, "nor does it finish what a scenario left out of somebody ageless");
});
test("how old somebody is, he sees once he knows them; till then their mark", () => {
  const seen = (more) => ageSeen(people({ name: "Mara Finch", born: "1991-02-03", ...more }), "Mara Finch", DATE);
  for (const more of [{}, { stage: "met" }, { stage: "known", standing: "cold" }, { standing: "warm" }]) assert.equal(seen(more), "Adult", JSON.stringify(more));
  for (const more of [{ stage: "talking" }, { stage: "friend" }, { stage: "family" }, { stage: "ex" }, { stage: "met", standing: "warm" }, { group: "secret" }]) assert.equal(seen(more), "24", JSON.stringify(more));
  assert.equal(ageSeen(game(), "JAX", DATE), "Ageless"); assert.equal(ageSeen(people({ name: "Mara Finch", grown: "adult", stage: "friend" }), "Mara Finch", DATE), "Adult");
  assert.deepEqual(birthdaysAhead(people({ name: "Mara Finch", born: "1991-02-03", stage: "met" }).circle, DATE, 60), []); assert.equal(knowsAge(null), false);
  assert.deepEqual(Object.keys(MARK_LABEL), ["adult", "child", "ageless"]);
});
test("a grown child of his is an adult on their name, and still nobody for a scene", () => {
  const world = (born) => ({ ...people({ name: "Rose Smith", born, stage: "family" }), household: { children: [{ name: "Rose Smith", born }] } });
  assert.equal(markShown(world("1990-04-01"), "Rose Smith", DATE), "adult"); assert.equal(markShown(world("2010-04-01"), "Rose Smith", DATE), "child");
  assert.deepEqual(passes(world("1990-04-01"), "Rose Smith"), NO);
});
test("the AI is asked for a mark where the years aren't clear, in the words the owner said yes to and no more", () => {
  assert.equal(MARKS_ASKED, true);
  const world = people({ name: "Olu Bright" });
  for (const said of [ageRule(), skipAgeField(), agesAsked(world), advisorCircleBlock(world.circle, { date: DATE }), skipCircleBlock(world.circle, { date: DATE })]) assert.match(said, /grown: /);
  for (const said of [ageRule(false), skipAgeField(false), agesAsked(world, false)]) assert.doesNotMatch(said, /grown:/);
  assert.deepEqual([ageRule, skipAgeField, (marks) => agesAsked(world, marks)].map((words) => words(true).length - words(false).length), [124, 58, 53]);
  assert.deepEqual(agelessIn(people({ name: "Mara Finch", grown: "adult" }, { name: "Olu Bright" }, { name: "Ivy Lane", grown: "adult", stage: "friend" })).sort(), ["Ivy Lane", "Olu Bright"], "an adult he hardly knows is no longer asked after");
});
test("what their own card says of them counts: an age under 18 there is a child's, whatever the mark, and isn't asked", () => {
  for (const said of [{ role: "15-year-old neighbour" }, { title: "Waitress, 17 years old" }, { notes: "Aged 16, and good at maths" }, { notes: "she is fifteen years old" }]) for (const more of [{}, { grown: "adult" }, FACTS]) {
    const world = people({ name: "Mia Hart", ...said, ...more }), id = cardOf(world, "Mia Hart").id;
    assert.equal(markOf(world, "Mia Hart", { date: DATE }), "child", JSON.stringify([said, more])); assert.deepEqual(passes(world, "Mia Hart"), NO);
    assert.deepEqual(sceneGate(world, ["Mia Hart"], { date: DATE }).needsAge, [], "refused, not asked"); assert.ok(!(atLeast(cardOf(world, "Mia Hart"), DATE) >= 18));
    assert.match(withBornTyped(world.circle, id, "1985", DATE).problem, /is a child on their card/, "nor typed away");
    assert.equal(cardOf(line(world, "update | name: Mia Hart | stage: dating"), "Mia Hart").stage, "", "and nothing romantic");
  }
  // Of a relative of theirs it says nothing of them.
  assert.equal(markOf(people({ name: "Mia Hart", grown: "adult", notes: "Has a 9-year-old son" }), "Mia Hart", { date: DATE }), "adult");
  assert.deepEqual(passes(people({ name: "Mia Hart", grown: "adult", role: "34 years old, runs a bakery" }), "Mia Hart"), YES);
});
test("words on a card that say under 18 are kept as its mark once read: no line, form or new words lift it (BUGS.md B-590)", () => {
  const world = people({ name: "Mia Holt", title: "15-year-old neighbour" }), id = cardOf(world, "Mia Holt").id;
  assert.equal(cardOf(world, "Mia Holt").grown, "child");
  const still = (next, why) => { assert.equal(markOf(next, "Mia Holt", { date: DATE }), "child", why); assert.deepEqual(passes(next, "Mia Holt"), NO, why); };
  for (const skip of [false, true]) {
    for (const said of ["age: 25", "born: 1990-01-01", "grown: adult", "title: neighbour", "title: neighbour | age: 25", "title: neighbour | grown: adult"]) {
      const once = line(world, `update | name: Mia Holt | ${said}`, skip); still(once, said);
      for (const then of ["age: 25", "grown: adult"]) still(line(once, `update | name: Mia Holt | ${then}`, skip), `${said}, then ${then}`);
    }
    still(line(people(), "add | name: Mia Holt | group: people | title: 15-year-old neighbour | age: 25", skip), "an age beside the words in one line");
    still(line(people(), "add | name: Mia Holt | group: people | title: 15-year-old neighbour | grown: adult", skip), "a mark beside the words in one line");
  }
  const rewritten = { ...world, circle: withPerson(world.circle, { ...cardOf(world, "Mia Holt"), title: "neighbour" }) };
  still(rewritten, "on the form"); assert.equal(cardOf(rewritten, "Mia Holt").title, "neighbour");
  assert.match(withBornTyped(rewritten.circle, id, "1990", DATE).problem, /is a child on their card/); still({ ...world, circle: withGrown(rewritten.circle, "Mia Holt", "adult") });
  // An age under 18 takes the mark's place, as with any child.
  assert.equal(cardOf(line(rewritten, "update | name: Mia Holt | age: 15"), "Mia Holt").grown, undefined); still(line(rewritten, "update | name: Mia Holt | age: 15"));
});
test("beside a birth date of an adult, words that say under 18 still count, and only his own hand takes them off (BUGS.md B-590)", () => {
  const world = people({ name: "Mia Holt", title: "15-year-old neighbour", notes: "Met at the park", born: "1990-02-03" }), id = cardOf(world, "Mia Holt").id;
  const NOT = "What is written on Mia Holt's card says they are under 18.";
  assert.equal(markOf(world, "Mia Holt", { date: DATE }), "child"); assert.equal(sceneGate(world, ["Mia Holt"], { date: DATE }).problem, NOT); assert.ok(!(atLeast(cardOf(world, "Mia Holt"), DATE) >= 18));
  assert.equal(markOf({ ...people({ name: "Mia Holt", title: "15-year-old neighbour" }), household: { contacts: [{ name: "Mia Holt", age: "25" }] } }, "Mia Holt", { date: DATE }), "child", "nor does an age on another record");
  for (const skip of [false, true]) for (const said of ["title: neighbour", "title: neighbour | grown: adult", "title: neighbour | born: 1985-01-01"]) {
    const next = line(world, `update | name: Mia Holt | ${said}`, skip);
    assert.equal(cardOf(next, "Mia Holt").title, "15-year-old neighbour", said); assert.equal(markOf(next, "Mia Holt", { date: DATE }), "child", said);
  }
  assert.match(withBornTyped(world.circle, id, "1985", DATE).problem, /change those words first/);
  const his = { ...world, circle: withPerson(world.circle, { ...cardOf(world, "Mia Holt"), title: "neighbour" }) };
  assert.equal(markOf(his, "Mia Holt", { date: DATE }), "adult", "he says they were not of her, and her birth date stands");
  // Nor do they go because her contact's notes are written over.
  const noted = syncPeople({ ...people({ name: "Mia Holt", born: "1990-02-03", notes: "She is 15 years old" }), household: { contacts: [{ name: "Mia Holt", notes: "She is 15 years old" }] } }, { date: DATE });
  const over = syncPeople({ ...noted, household: { ...noted.household, contacts: noted.household.contacts.map((one) => ({ ...one, notes: "Likes the park" })) } }, { date: DATE });
  assert.equal(cardOf(over, "Mia Holt").notes, "She is 15 years old"); assert.equal(markOf(over, "Mia Holt", { date: DATE }), "child");
});
test("a child's own chat has none of the Bedroom's rules, by the mark, the birth date or the words on their card; an adult's is as it was", () => {
  const cards = [{ name: "Kit Reed", grown: "child" }, { name: "Tom Reed", born: "2005-01-01" }, { name: "Mia Hart", role: "15-year-old neighbour" }, { name: "Nova Reed", grown: "adult" }];
  const world = { ...people(...cards), household: { contacts: cards.map(({ name }) => ({ name, met: "at the park" })), bedroom: { rules: "THE RULES" } } };
  for (const { name } of cards) {
    const adult = !saidUnderAge(world, name, DATE), options = { date: DATE, leader: "Zed", loose: true };
    assert.equal(adult, name === "Nova Reed", name);
    assert.equal(Boolean(herBedroomBlock(world.household, name, { ...options, adult })), adult); assert.equal(/Night Report/.test(herRecordBlock(world.household, name, { ...options, adult })), adult);
  }
  // Every chat that is given a record or the rules says which it is.
  for (const file of ["../Game/AI/main.jsx", "../Game/AI/gameplay.js"]) for (const call of fs.readFileSync(new URL(file, import.meta.url), "utf8").split("\n").filter((row) => /herRecordBlock\(/.test(row))) assert.match(call, /adult: !saidUnderAge\(/, file);
  assert.match(circleText(world.circle, { date: DATE }), /- Kit Reed; a child/, "and the story is told of a child by the mark, as it is of one by their age");
});
