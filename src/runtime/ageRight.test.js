// A wrong age put right by telling the Advisor or by hand, for somebody the save had as an adult before it, and the ways round it that stay shut.
// Run: node --test src/runtime/ageRight.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { prepareHouseholdFiling } from "../Game/AI/householdFiling.js";
import { withAdultsNoted, withAgeRight } from "./ageRight.js";
import { ageNow } from "./ages.js";
import { applyCircleOps, fileCircleReply, fileCircleSkipLines, normalizeCircle, withBornTyped, withGrown, withPerson, withoutPerson } from "./circle.js";
import { normalizeHousehold } from "./household.js";
import { settleAges } from "./people.js";
import { undoRecordChange, withRecordChange } from "./recordChanges.js";
import { markOf, sceneGate } from "./sceneGate.js";

const DATE = "2016-03-01", N = "Nova Reed";
const world = (card, household = {}) => ({ character: { born: "1990-01-01" }, circle: normalizeCircle({ people: [{ id: "a", name: N, group: "people", stage: "met", ...card }] }), household: normalizeHousehold(household) });
const mark = (one, date = DATE) => markOf(one, N, { date });
const nova = (one) => one.circle.people.find((card) => card.name === N);
const say = async (one, reply, options = {}, date = DATE) => (await prepareHouseholdFiling(reply, { advisor: true, ...options }, { country: "Zed", gameDate: date, round: 1 }))(one);
const FIX = `Done.\n[CIRCLE] update | name: ${N} | age: 32`;
const SLIPS = [`[CIRCLE] update | name: ${N} | age: 17`, `[CIRCLE] update | name: ${N} | grown: child`, `[CIRCLE] update | name: ${N} | role: 17-year-old neighbour`, `[CIRCLE] update | name: ${N} | feels: shy, aged 16. Likes him`,
  `[HOUSEHOLD] profile update | name: ${N} | age: 17`, `[HOUSEHOLD] profile update | name: ${N} | life: a 16-year-old at school`, `[HOUSEHOLD] contact add | name: ${N} | notes: 17 years old | met: at the shop`, `[HOUSEHOLD] girlfriend add | name: ${N} | age: 17`];

test("an adult the AI wrote as under 18, on any record, is put right by one line of the Advisor's, everywhere at once", async () => {
  let stuck = 0;
  for (const [card, home] of [[{ born: "1984-05-05" }, {}], [{ grown: "adult" }, {}], [{}, { profiles: [{ name: N, age: "31" }] }]]) for (const slip of [...SLIPS, SLIPS.join("\n")]) {
    const was = world(card, home), slipped = (await say(was, slip)).world;
    if (mark(slipped) === "child") stuck += 1;
    const out = await say(slipped, FIX);
    assert.equal(mark(out.world), "adult", `${JSON.stringify(card)} ${slip}`);
    assert.equal(ageNow(nova(out.world), DATE), 32, slip);
    assert.equal(sceneGate(out.world, [N], { date: DATE }).ok, true, slip);
    assert.ok(!JSON.stringify([out.world.circle, out.world.household]).match(/1[67][- ]year|aged 16|"age":"1[67]"/), slip);
    assert.equal(mark(settleAges(out.world, DATE)), "adult", "and it stays so");
    assert.ok(!out.reply.includes("[CIRCLE]"));
  }
  assert.ok(stuck >= 15, "the slips did stick");
  // What else stood beside the slip stays, and so does the rest of the line that puts it right, and of the reply.
  const slipped = (await say(world({ born: "1984" }), SLIPS[3])).world, out = await say(slipped, `[CIRCLE] update | name: ${N} | age: 32 | where: Leeds\n[HOUSEHOLD] profile update | name: ${N} | job: baker`);
  assert.deepEqual([nova(out.world).feels, nova(out.world).where, out.world.household.profiles[0].job], ["Likes him", "Leeds", "baker"]);
});
test("a slip in a skip or a text is put right the same way, and so is one from before cards kept this, from the history of changes", async () => {
  const was = world({ born: "1984" }), skipped = fileCircleSkipLines(was, [`circle update | name: ${N} | feels: happy to be 17 years old`], { date: DATE }).world;
  assert.equal(mark(skipped), "child");
  assert.equal(mark((await say(withAdultsNoted(skipped, DATE, was), FIX)).world), "adult");
  const bare = fileCircleReply(world({ grown: "adult" }), SLIPS[0], { date: DATE }).world, kept = withRecordChange(world({ grown: "adult" }), bare, { id: "c1", source: "Advisor", date: DATE });
  assert.deepEqual([mark(kept), nova(kept).adultBefore, mark((await say(kept, FIX)).world)], ["child", undefined, "adult"]);
});
test("the age that was there comes back where it is the one said, or where only adult is said; and one adult age is changed to another", async () => {
  const slipped = (await say(world({ born: "1984-02-05" }), SLIPS[2])).world;
  assert.equal(nova((await say(slipped, FIX)).world).born, "1984-02-05");
  assert.equal(nova((await say(slipped, `[CIRCLE] update | name: ${N} | grown: adult`)).world).born, "1984-02-05");
  const older = await say(world({ born: "1984" }, { profiles: [{ name: N, age: "32" }] }), `[CIRCLE] update | name: ${N} | age: 41`);
  assert.deepEqual([ageNow(nova(older.world), DATE), older.world.household.profiles[0].age, mark(older.world)], [41, "41", "adult"]);
  assert.equal(ageNow(nova((await say(world({ born: "1984" }), `[CIRCLE] add | name: ${N} | age: 41`)).world), DATE), 32, "an add line gives an age in passing");
  assert.equal(ageNow(nova((await say(world({ born: "1984" }), `[CIRCLE] update | name: ${N} | age: 41`, { fromSkip: true })).world), DATE), 32, "and nothing read off a skip changes one");
  assert.equal(ageNow(nova((await say(world({}), FIX)).world), DATE), 32, "nor known before: any age");
});
test("by hand on their page it is the same", async () => {
  const slipped = (await say(world({ grown: "adult" }), SLIPS[5])).world, right = withAgeRight(slipped, "a", { born: "1984" }, DATE);
  assert.deepEqual([right.done, mark(right.world), nova(right.world).born], [true, "adult", "1984"]);
});
const CHILDREN = [[{ born: "2004-01-01" }, {}], [{ born: "2004" }, {}], [{ grown: "child" }, {}], [{ role: "15-year-old neighbour" }, {}], [{ born: "1984", role: "15-year-old neighbour" }, {}], [{}, { profiles: [{ name: N, age: "15" }] }],
  [{ grown: "adult" }, { profiles: [{ name: N, age: "15" }] }], [{ grown: "adult" }, { contacts: [{ name: N, notes: "15 years old" }] }]];
test("somebody under 18 from the start of their record stays so: by the Advisor, by hand, or step by step", async () => {
  for (const [card, home] of CHILDREN) {
    const at = JSON.stringify([card, home]), start = world(card, home);
    assert.equal(mark(start), "child", at);
    let now = start;
    for (const line of [FIX, `[CIRCLE] add | name: ${N} | age: 32`, `[CIRCLE] update | name: ${N} | born: 1984-01-01 | grown: adult`, `[CIRCLE] update | name: ${N} | grown: adult`, `[CIRCLE] update | name: ${N} | adultBefore: mark | adultbefore: 1984`,
      `[CIRCLE] update | name: ${N} | role: baker | notes: an adult, 32`, `[HOUSEHOLD] profile update | name: ${N} | age: 32 | life: a baker | notes: 32 years old`, `[CIRCLE] remove | name: ${N}`, `[CIRCLE] update | name: ${N} | age: 17`, `[CIRCLE] update | name: ${N} | age: 18`, FIX]) {
      const out = await say(now, line);
      now = out.world.recordChanges ? out.world : withRecordChange(now, out.world, { id: `c${line.length}${Math.random()}`, source: "Advisor", date: DATE });
      assert.equal(mark(now), "child", `${at} ${line}`);
      assert.ok(!nova(now).adultBefore, `${at} ${line}`);
    }
    for (const one of [start, now]) {
      const out = withAgeRight(one, "a", { born: "1984", grown: "adult" }, DATE);
      assert.deepEqual([out.done, out.world === one, Boolean(out.problem)], [false, true, true], at);
      // Neither the card's own save nor the typed age writes the note, and typing one is refused as before.
      assert.equal(nova({ circle: withPerson(one.circle, { ...nova(one), adultBefore: "mark", grown: "adult" }) }).adultBefore, undefined, at);
      assert.ok(withBornTyped(one.circle, "a", "1984", DATE).problem || mark({ ...one, circle: withBornTyped(one.circle, "a", "1984", DATE).circle }) === "child", at);
      assert.equal(mark({ ...one, circle: withGrown(one.circle, N, "adult") }), "child", at);
    }
  }
});
test("it is told to him, his own child is never one of them, and an earlier day makes nobody older", async () => {
  const out = await say(world({ grown: "child" }), FIX);
  assert.match(out.unsaved.join(), /has been under 18 since their record began/);
  const his = world({ born: "1984" }, { children: [{ name: N, born: "2010-01-01", mother: "Ada" }] });
  assert.equal(mark((await say(his, FIX)).world), "child");
  // 18 on their birthday: an adult from then on. Told of an earlier day, they are 16 there and stay it.
  const grown = withAdultsNoted(world({ born: "1998-02-01" }), DATE);
  assert.equal(nova(grown).adultBefore, "1998-02-01");
  assert.equal(mark((await say(grown, FIX, {}, "2014-03-01")).world, "2014-03-01"), "child");
});
test("the first age ever, if it was a slip, is taken back whole by Undo, and any age can be given then; undoing what put an age right puts it as it was", async () => {
  const was = world({}), slipped = withRecordChange(was, (await say(was, SLIPS[0])).world, { id: "c1", source: "Advisor", date: DATE });
  assert.equal(mark(slipped), "child");
  assert.equal(mark((await say(slipped, FIX)).world), "child");
  const back = undoRecordChange(slipped, "c1").world;
  assert.equal(mark(back), "");
  assert.equal(mark((await say(back, FIX)).world), "adult");
  const adult = world({ born: "1984" }), wrong = (await say(adult, SLIPS[2])).world, fixed = withRecordChange(wrong, (await say(wrong, FIX)).world, { id: "c2", source: "Advisor", date: DATE });
  assert.equal(mark(undoRecordChange(fixed, "c2").world), "child");
});
test("a card taken off by hand and made again is a new record, as it was before: this keeps no note for it", () => {
  const gone = withoutPerson(world({ born: "2004" }).circle, "a");
  assert.equal(nova({ circle: applyCircleOps(gone, [{ op: "add", fields: { name: N, age: "32" } }], { date: DATE }).circle }).adultBefore, undefined);
});
