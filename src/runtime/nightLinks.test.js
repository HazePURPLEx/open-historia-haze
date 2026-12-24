// What a night leaves, in the places that keep it: her partner's tie, a night's fill and an older woman's night in the log, Undo, a rename.
import test from "node:test";
import assert from "node:assert/strict";
import { applyOps, normalizeHousehold, partnerTieOf, stageOf, withNightsPutAway, withRecord } from "./household.js";
import { affairsBlock } from "./affairs.js";
import { undoRecordChange, withRecordChange } from "./recordChanges.js";
import { withRenamed } from "./people.js";
import { tallyOf } from "./sexRecords.js";
import { leftWith, leftWithText } from "./afterHim.js";
import { mayTextDirty } from "./dirtyTexts.js";

test("what she and her partner are: a field of its own, dating where nothing says, gone with him", () => {
  const h = normalizeHousehold({ lovers: [{ id: "l1", name: "Nadia Vale", cheatingOn: "Tom Vale", partnerRole: "her husband, a surgeon" }] });
  assert.equal(h.lovers[0].tie, undefined);
  assert.equal(partnerTieOf(h.lovers[0]), "dating");
  const wed = withRecord(h, "lovers", { id: "l1", tie: "married" });
  assert.equal(partnerTieOf(wed.lovers[0]), "married");
  const filed = applyOps(h, [{ kind: "lover", op: "update", fields: { name: "Nadia Vale", tie: "engaged" } }]).household;
  assert.equal(partnerTieOf(filed.lovers[0]), "engaged");
  assert.equal(partnerTieOf(withRecord(wed, "lovers", { id: "l1", cheatingOn: "" }).lovers[0]), "");
  assert.equal(withRecord(wed, "lovers", { id: "l1", cheatingOn: "" }).lovers[0].tie, undefined);
  assert.match(affairsBlock(wed, { date: "2016-02-01" }), /her husband Tom Vale/);
});

const night = (n, over = {}) => ({ name: "Nadia Vale", date: `2016-02-0${n}`, sceneId: `scene-${n}`, ...over });
test("a played night keeps how full she was, and one with an older woman is two towards his next stage", () => {
  const log = (nights) => ({ columns: [], rows: [{ name: "Nadia Vale", times: nights.length }], nights });
  assert.equal(normalizeHousehold({ log: log([night(1, { fill: 63.4 })]) }).log.nights[0].fill, 63);
  assert.equal(normalizeHousehold({ log: log([night(1, { fill: 0 })]) }).log.nights[0].fill, 0);
  assert.equal(Object.hasOwn(normalizeHousehold({ log: log([night(1)]) }).log.nights[0], "fill"), false);
  for (const settings of [{ tiersBy: "nights" }, { tiersBy: "scenes" }, { tiersBy: "times" }]) {
    assert.equal(stageOf({ settings, log: log([night(1), night(2)]) }).count, 2, settings.tiersBy);
    assert.equal(stageOf({ settings, log: log([night(1), night(2, { older: true })]) }).count, 3, settings.tiersBy);
  }
  assert.equal(stageOf({ settings: { tiersBy: "scenes", samePartner: 0.5 }, log: log([night(1, { older: true }), night(2, { older: true })]) }).count, 3);
  // (And as many once it is only counted.)
  const settings = { tiersBy: "nights" }, before = normalizeHousehold({ settings, log: log([night(1, { older: true }), night(2)]) });
  assert.equal(stageOf(withNightsPutAway(before, (row) => row.older)).count, 3);
});

test("a night's Undo puts back what the night before left, and nothing where there was none", () => {
  const world = { household: normalizeHousehold({}) }, one = { him: { load: 0, most: 105, date: "2016-02-01" }, women: { "Nadia Vale": { fill: 66, after: "glowing", known: {}, nights: 1, date: "2016-02-01" } } };
  const first = withRecordChange(world, { ...world, sceneKeeps: one }, { id: "scene-end:a", source: "Scene", date: "2016-02-01" });
  const two = { ...one, him: { load: 33, most: 105, date: "2016-02-02" } };
  const second = withRecordChange(first, { ...first, sceneKeeps: two }, { id: "scene-end:b", source: "Scene", date: "2016-02-02" });
  const back = undoRecordChange(second, "scene-end:b").world;
  assert.deepEqual(back.sceneKeeps, one);
  assert.equal(undoRecordChange(second, "scene-end:a").world.sceneKeeps, undefined);
});

test("renamed on her card, what a night left her with goes with her", () => {
  const world = { household: normalizeHousehold({}), sceneKeeps: { him: null, women: { "Nadia Vale": { fill: 40 } } },
    sceneDrive: { baseline: { Him: { libido: 60 }, "Nadia Vale": { libido: 75 } }, encounters: [{ scene: "a", with: ["Nadia Vale"], people: { Him: { desire: 1 }, "Nadia Vale": { desire: 2 } } }] } };
  const next = withRenamed(world, "Nadia Vale", "Nadia Cross");
  assert.deepEqual(next.sceneKeeps.women, { "Nadia Cross": { fill: 40 } });
  assert.deepEqual(Object.keys(next.sceneDrive.baseline), ["Him", "Nadia Cross"]);
  assert.deepEqual(next.sceneDrive.encounters[0], { scene: "a", with: ["Nadia Cross"], people: { Him: { desire: 1 }, "Nadia Cross": { desire: 2 } } });
  assert.equal(withRenamed({ household: normalizeHousehold({}) }, "Nadia Vale", "Nadia Cross").sceneDrive, undefined);
});

test("held back is counted by the beat's own word of it, once a beat", () => {
  const scene = { with: ["Nadia Vale"], beats: [{ asked: "Hold back (pace: steady)", how: { held: true } }, { asked: "Not yet", how: { held: true } }, { asked: "Hold back" }, { asked: "Kiss her" }] };
  assert.equal(tallyOf(scene).held.count, 3);
});

test("how the last night left her reaches her texts, and only while it is their last", () => {
  const world = { circle: { people: [{ id: "p1", name: "Nadia Vale", stage: "dating", born: "1984-03-01", status: "active" }, { id: "p2", name: "Rosa Lind", stage: "dating", born: "1985-03-01", status: "active" }] },
    character: { born: "1980-01-01" }, person: { born: "1980-01-01" },
    household: normalizeHousehold({ log: { columns: [], rows: [{ name: "Rosa Lind", times: 1, lastNight: "2016-02-01" }, { name: "Nadia Vale", times: 1, lastNight: "2016-02-01" }], nights: [] } }),
    sceneKeeps: { him: null, women: { "Nadia Vale": { fill: 40, after: "hooked", date: "2016-02-01" } } } };
  assert.deepEqual(leftWith(world, "nadia vale", "2016-02-03"), { after: "hooked", days: 2 });
  assert.match(leftWithText(world, "Nadia Vale", "2016-02-02"), /yesterday, left you: you can't stop thinking about him/);
  assert.equal(leftWithText(world, "Rosa Lind", "2016-02-02"), "");
  assert.equal(leftWithText({}, "Nadia Vale", "2016-02-02"), "");
  // A night with her that a time skip told since has taken its place.
  const later = { ...world, household: { ...world.household, log: { ...world.household.log, rows: world.household.log.rows.map((row) => ({ ...row, lastNight: "2016-02-10" })) } } };
  assert.equal(leftWith(later, "Nadia Vale", "2016-02-12"), null);
  assert.match(mayTextDirty(world, "2016-02-02"), /: Nadia Vale \(can't stop thinking about their last night\), Rosa Lind\./);
});
