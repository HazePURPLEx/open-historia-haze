/*! Open Historia — the design of his ships, as it is kept © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { undoRecordChange, withRecordChange } from "../../recordChanges.js";
import { designOf, ENGINES, engineOf, FIRST_DESIGN, withDesign } from "./design.js";
import { soldiersEach } from "./fleets.js";
import { ageOf } from "./record.js";
import { monthOfAge } from "./money.js";
import { settleAge } from "./settle.js";

const when = { date: "2031-03-04", round: 3 }, HIS = { hull: "splinter", gun: "missile", engine: "burner", main: "graphite", second: "orange", light: "red" };
const saved = (world) => JSON.parse(JSON.stringify(world));

test("none till he makes one; then it is in the save as it is, and the next one takes its place", () => {
  assert.equal(designOf({}), null);
  const first = withDesign({}, HIS, when); assert.equal(first.problem, ""); assert.deepEqual(designOf(saved(first.world)), HIS);
  const next = withDesign(first.world, FIRST_DESIGN, when); assert.deepEqual(designOf(saved(next.world)), FIRST_DESIGN);
  assert.equal(withDesign(next.world, { ...FIRST_DESIGN }, when).world, next.world, "the same again is no change");
});
test("only what the lists have can be chosen, and nothing else is kept with it", () => {
  for (const wrong of [null, {}, { ...HIS, hull: "bell" }, { ...HIS, main: "purple" }, { ...HIS, gun: undefined }, { ...HIS, light: "toString" }]) { const world = {}, tried = withDesign(world, wrong, when); assert.equal(tried.world, world); assert.ok(tried.problem); }
  assert.deepEqual(designOf(withDesign({}, { ...HIS, more: 1 }, when).world), HIS);
});
test("it is one line in the history of changes, and Undo puts back exactly what was there", () => {
  const start = withDesign({ hisSpace: { age: { fleets: [{ id: "fleet-1", name: "One", ships: { cruiser: 3 }, at: "earth" }] } } }, FIRST_DESIGN, when).world, made = withDesign(start, HIS, when).world;
  const said = withRecordChange(start, made, { source: "You (Space)", ...when, player: "Britain" }), row = said.recordChanges.at(-1);
  assert.deepEqual(row.notes, ["Your ships' design: Splinter, missiles, long burner, graphite and orange, red engines"]);
  const back = undoRecordChange(said, row.id); assert.equal(back.blocked || "", ""); assert.deepEqual(ageOf(back.world), ageOf(start));
  const none = { hisSpace: { age: { fleets: start.hisSpace.age.fleets } } }, one = withRecordChange(none, withDesign(none, HIS, when).world, { source: "You (Space)", ...when, player: "Britain" });
  assert.equal(designOf(undoRecordChange(one, one.recordChanges.at(-1).id).world), null);
});
test("nothing the game works out goes by it: what a Cruiser counts for and what a fleet costs stay as they were", () => {
  const plain = { hisSpace: { age: { fleets: [{ id: "fleet-1", name: "One", ships: { cruiser: 3 }, at: "earth" }] } } }, his = withDesign(plain, HIS, when).world;
  assert.equal(soldiersEach(his, when.date), soldiersEach(plain, when.date)); assert.deepEqual(monthOfAge(his, when.date), monthOfAge(plain, when.date));
  const after = (world) => ageOf(settleAge(world, "Britain", when.date, "2032-03-04").world); assert.deepEqual(after(his), { ...after(plain), design: HIS }, "a year later too");
});
test("each engine is better at one thing by the number on the Rules & AI page, and the others say nothing of it", () => {
  assert.deepEqual(Object.keys(ENGINES).map((key) => engineOf({}, key)), [{ speed: 1, turn: 1, starts: 2, what: "Up to speed in half the time" }, { speed: 1, turn: 1.2, starts: 1, what: "Turns a fifth quicker" }, { speed: 1.2, turn: 1, starts: 1, what: "Flies a fifth faster" }]);
  const world = { builtInRules: { "n-ship-speed": "50", "n-ship-turn": "", "n-ship-starts": "25" } };
  assert.equal(engineOf(world, "burner").speed, 1.5); assert.equal(engineOf(world, "burner").what, "Flies 50% faster"); assert.deepEqual(engineOf(world, "cluster"), { speed: 1, turn: 1, starts: 1, what: "" }); assert.equal(engineOf(world, "drive").starts, 4);
});
