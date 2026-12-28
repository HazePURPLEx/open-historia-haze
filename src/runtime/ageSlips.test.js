/*! Open Historia — tests of an AI's slip about somebody's age © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { fixSaid, recordedAdult, withAgesPutBack, withoutAgeSlips } from "./ageSlips.js";
import { fileCircleReply, fileCircleSkipLines, normalizeCircle } from "./circle.js";
import { fileReply, normalizeHousehold } from "./household.js";
import { settleAges } from "./people.js";
import { prepareHouseholdFiling } from "../Game/AI/householdFiling.js";
import { undoRecordChange, withRecordChange } from "./recordChanges.js";
import { markOf } from "./sceneGate.js";

const DATE = "2016-03-01";
const world = (card, household = {}) => ({ circle: normalizeCircle({ people: [{ id: "a", name: "Nova Reed", group: "people", stage: "met", ...card }] }), household: normalizeHousehold(household) });
// As a reply is filed (householdFiling.js), by a model that keeps to no rule.
const reply = (was, text) => {
  const home = fileReply(was.household, text, { date: DATE, reports: true }), people = fileCircleReply({ ...was, household: home.household }, home.reply, { date: DATE });
  const kept = withoutAgeSlips(was, people.world, DATE);
  return { world: settleAges(kept.world, DATE), notes: kept.notes };
};
const mark = (one, name = "Nova Reed") => markOf(one, name, { date: DATE });
const SLIPS = ["[CIRCLE] update | name: Nova Reed | age: 17", "[CIRCLE] update | name: Nova Reed | born: 2005-01-01 | grown: child", "[CIRCLE] update | name: Nova Reed | role: 17-year-old neighbour",
  "[CIRCLE] update | name: Nova Reed | feels: shy, aged 16", "[CIRCLE] add | name: Nova Reed | grown: child | notes: she is 15 years old", "[HOUSEHOLD] profile update | name: Nova Reed | age: 17",
  "[HOUSEHOLD] profile update | name: Nova Reed | life: a 16-year-old at school", "[HOUSEHOLD] contact add | name: Nova Reed | notes: 17 years old | met: at the shop", "[HOUSEHOLD] girlfriend add | name: Nova Reed | age: 17",
  "[HOUSEHOLD] bride add | name: Nova Reed | age: 16", "[PROFILE: Nova Reed]\n- Age: 17\n- Job: baker"];

test("no slip on any record makes a child of somebody whose records have them as an adult, and the rest of the line stands", () => {
  for (const [card, home] of [[{ born: "1991-02-03" }, {}], [{}, { profiles: [{ name: "Nova Reed", age: "24" }] }], [{ born: "1990", role: "baker" }, { girlfriends: [{ name: "Nova Reed", age: "26" }] }]]) {
    const was = settleAges(world(card, home), DATE);
    assert.equal(recordedAdult(was, "Nova Reed", DATE), true);
    for (const slip of [...SLIPS, SLIPS.join("\n")]) {
      const { world: now } = reply(was, slip);
      assert.equal(mark(now), "adult", slip);
      assert.equal(now.circle.people[0].born, was.circle.people[0].born, slip);
    }
  }
  const told = reply(world({ born: "1991-02-03", role: "baker" }), "[CIRCLE] update | name: Nova Reed | role: 17-year-old neighbour | where: at the shop");
  assert.deepEqual([told.world.circle.people[0].role, told.world.circle.people[0].where, told.notes.length], ["baker", "at the shop", 1]);
  const skipped = world({ born: "1991-02-03" }), lines = fileCircleSkipLines(skipped, ["circle update | name: Nova Reed | feels: happy to be 17 years old | where: Leeds"], { date: DATE });
  assert.equal(mark(withoutAgeSlips(skipped, lines.world, DATE).world), "adult");
});
test("whoever was never recorded as an adult and is said to be under 18 is a child, and no later line, word or FIX > lifts it", () => {
  for (const card of [{}, { grown: "adult" }]) for (const slip of ["[CIRCLE] update | name: Nova Reed | role: 17-year-old neighbour", "[HOUSEHOLD] profile update | name: Nova Reed | age: 17"]) {
    const was = world(card), { world: now, notes } = reply(was, slip);
    assert.equal(mark(now), "child", slip); assert.deepEqual(notes, []);
    const filed = withRecordChange(was, now, { id: "c1", source: "Advisor", date: DATE });
    const back = withAgesPutBack(filed, "FIX > Nova Reed is 25, not 17", DATE);
    assert.deepEqual([mark(back.world), back.fixed, back.left], ["child", [], ["Nova Reed"]]);
    assert.equal(mark(reply(filed, "[CIRCLE] update | name: Nova Reed | age: 25 | grown: adult | role: baker").world), "child");
  }
  const child = world({ born: "2005-01-01" });
  assert.equal(mark(reply(child, "[CIRCLE] update | name: Nova Reed | age: 25").world), "child");
  assert.equal(mark(reply(world({}), "[CIRCLE] add | name: Kit Reed | group: people | age: 11").world, "Kit Reed"), "child");
  const his = world({ born: "1991-02-03" }), after = { ...his, household: normalizeHousehold({ children: [{ name: "Nova Reed", born: "2010-01-01" }] }) };
  assert.equal(withoutAgeSlips(his, after, DATE).world, after, "a child of his is no slip");
});
test("FIX > puts back the adult record that stood before a line changed it, and only that", () => {
  const was = world({ born: "1991-02-03", role: "baker" }, { profiles: [{ name: "Nova Reed", age: "25" }] });
  const slipped = { ...was, circle: normalizeCircle({ people: [{ ...was.circle.people[0], born: "", role: "17-year-old baker" }] }), household: normalizeHousehold({ profiles: [{ name: "Nova Reed", age: "17" }] }) };
  const filed = withRecordChange(was, slipped, { id: "c1", source: "Advisor", date: DATE });
  assert.equal(mark(filed), "child");
  const later = withRecordChange(filed, { ...filed, circle: normalizeCircle({ ...filed.circle, people: [{ ...filed.circle.people[0], where: "Leeds" }] }) }, { id: "c2", source: "Advisor", date: DATE });
  const back = withAgesPutBack(later, "Hello\nfix > Nova Reed is 40", DATE), card = back.world.circle.people[0];
  assert.deepEqual([mark(back.world), back.fixed, card.born, card.role, card.where], ["adult", ["Nova Reed"], "1991-02-03", "baker", "Leeds"], "what was recorded, not the age he typed");
  for (const said of ["please fix Nova Reed", "FIX > Kit Reed"]) assert.equal(withAgesPutBack(later, said, DATE).world, later);
  assert.equal(fixSaid("I fix > nothing"), "");
  const own = withRecordChange(was, slipped, { id: "c1", source: "You (People)", date: DATE });
  assert.deepEqual(withAgesPutBack(own, "FIX > Nova Reed", DATE).fixed, [], "what he set himself is no slip");
});
test("Undo takes back an age, a Child mark or words a reply wrote, on somebody new and on somebody there", () => {
  for (const line of ["age: 17", "grown: child", "role: 17-year-old neighbour"]) {
    const was = settleAges(world({}), DATE), now = withRecordChange(was, reply(was, `[CIRCLE] update | name: Nova Reed | ${line}\n[CIRCLE] add | name: Kit Reed | group: people | ${line}`).world, { id: "c1", source: "Advisor", date: DATE });
    assert.equal(mark(now), "child", line);
    const back = undoRecordChange(now, "c1").world;
    assert.deepEqual([mark(back), back.circle.people.length, back.circle.people[0].born, back.circle.people[0].grown], ["", 1, "", undefined], line);
  }
});
test("a whole reply filed as the game files it: the slip is left out and said, and what he types himself is his word", async () => {
  const was = world({ born: "1991-02-03" }), game = { country: "P1", gameDate: DATE, round: 1 };
  const said = "She laughs. She's only 17!\n[CIRCLE] update | name: Nova Reed | age: 17 | grown: child | role: 17-year-old baker\n[HOUSEHOLD] profile update | name: Nova Reed | age: 17 | job: baker";
  const done = (await prepareHouseholdFiling(said, { advisor: true }, game))(was);
  assert.equal(mark(done.world), "adult");
  assert.ok(done.unsaved.some((note) => /Nova Reed is an adult on their records/.test(note)));
  const typed = (await prepareHouseholdFiling("[CIRCLE] update | name: Nova Reed | role: 17-year-old baker", { advisor: true, his: true }, game))(was);
  assert.equal(mark(typed.world), "child");
});
