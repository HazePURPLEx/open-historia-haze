/* Open Historia — regression cases for general continuity; see LICENSE. */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { newScene, withSceneBeat, sceneSnapshotMatches } from "./scene.js";
import { normalizeCharacter, settingsOf, withPowerSetting, powerAllowance, powerReadiness } from "./character.js";
import { powerEffectsOf, withPowerEffects } from "./powerEffects.js";
import { withRenamed } from "./people.js";
import { undoRecordChange, withRecordChange } from "./recordChanges.js";
import { claimSkipRecordCheck } from "../Game/AI/recordCheckState.js";

test("the saved session must still be the exact one read before a request", () => {
  const start = newScene({ with: ["Example Adult"], date: "2016-01-05" });
  const advanced = withSceneBeat(start, { text: "A recorded exchange." });
  assert.ok(sceneSnapshotMatches(start, JSON.parse(JSON.stringify(start))));
  assert.equal(sceneSnapshotMatches(start, advanced), false);
  assert.equal(sceneSnapshotMatches(start, { ...start, pace: "slow" }), false);
  assert.equal(sceneSnapshotMatches(start, null), false);
});
test("ordinary power settings retain their valid choice on a stale selection", () => {
  const c = normalizeCharacter({ powers: [{ id: "flight", name: "Flight", settings: "Off, Low, low, High", setting: "High" }] });
  assert.deepEqual(settingsOf(c.powers[0]), ["Off", "Low", "High"]);
  assert.equal(withPowerSetting(c, "flight", "invalid").powers[0].setting, "High");
  assert.equal(withPowerSetting(c, "flight", "LOW").powers[0].setting, "Low");
  assert.equal(withPowerSetting(c, "flight", "off").powers[0].setting, "Off");
  assert.equal(normalizeCharacter({ powers: [{ name: "Flight", settings: "Off, off", setting: "Off" }] }).powers[0].setting, "Off");
});
test("switching off an ordinary power disables its native effects", () => {
  const c = normalizeCharacter({ powers: [{ id: "study", name: "Study", settings: "Off, On", setting: "On", effects: "learning ×2; stress rises ×0.5" }] });
  assert.equal(powerEffectsOf(c).learning, 2);
  assert.equal(withPowerEffects(c, { key: "stress" }, 10), 5);
  const off = withPowerSetting(c, "study", "Off");
  assert.equal(powerEffectsOf(off).learning, 1);
  assert.equal(withPowerEffects(off, { key: "stress" }, 10), 10);
});
test("invalid dates and zero-duration limits are not counted as legitimate uses", () => {
  assert.equal(powerAllowance("every 0 days"), null);
  const power = { limits: "once a day", uses: [{ date: "nonsense" }, { date: "2016-01-06" }] };
  assert.equal(powerReadiness(power, "2016-01-05").ready, true);
  power.uses.push({ date: "2016-01-05" });
  assert.equal(powerReadiness(power, "2016-01-05").ready, false);
});
test("renaming a person keeps earlier memories and pending correspondence attached to them", () => {
  const world = {
    sceneNights: [
      { id: "mem1", with: ["Avery Reed", "Jordan"], date: "2016-01-05", summary: "An earlier meeting with Avery Reed.", next: [{ name: "Avery Reed", text: "Thank you." }, { name: "Jordan", text: "Hello." }] },
      { id: "mem2", with: ["Unrelated"], summary: "Another conversation." },
      { id: "mem3", with: ["Avery Reed", "Avery Stone"], summary: "Two distinct participants." },
    ],
  };
  const renamed = withRenamed(world, "Avery Reed", "Avery Stone");
  assert.deepEqual(renamed.sceneNights[0].with, ["Avery Stone", "Jordan"]);
  assert.equal(renamed.sceneNights[0].next[0].name, "Avery Stone");
  assert.equal(renamed.sceneNights[0].summary, world.sceneNights[0].summary);
  assert.equal(renamed.sceneNights[1], world.sceneNights[1]);
  assert.equal(renamed.sceneNights[2], world.sceneNights[2], "do not merge distinct participants");
  assert.equal(world.sceneNights[0].with[0], "Avery Reed");
});
test("only one background check can hold a turn's provider lease", () => {
  const release = claimSkipRecordCheck("campaign:test-1");
  assert.equal(typeof release, "function");
  assert.equal(claimSkipRecordCheck("campaign:test-1"), null);
  const other = claimSkipRecordCheck("campaign:test-2");
  assert.equal(typeof other, "function");
  release();
  const next = claimSkipRecordCheck("campaign:test-1");
  assert.equal(typeof next, "function");
  release(); // stale release cannot unlock its replacement
  assert.equal(claimSkipRecordCheck("campaign:test-1"), null);
  next(true); other();
  assert.equal(claimSkipRecordCheck("campaign:test-1"), null, "completed turn does not make another identical request this session");
});
test("undo removes an undelivered summary belonging to its journal, not an unrelated summary", () => {
  const before = {};
  const after = { sceneNights: [{ id: "m1", with: ["Example Adult"], summary: "A conversation." }], pendingSceneCompletion: { id: "summary", recordChangeId: "entry1" } };
  const journalled = withRecordChange(before, after, { id: "entry1", source: "Scene" });
  const undone = undoRecordChange(journalled, "entry1");
  assert.equal(undone.blocked, "");
  assert.equal(undone.world.pendingSceneCompletion, null);
  assert.deepEqual(undone.world.sceneNights, []);
  const unrelated = { ...journalled, pendingSceneCompletion: { id: "other", recordChangeId: "entry2" } };
  assert.equal(undoRecordChange(unrelated, "entry1").world.pendingSceneCompletion.id, "other");
});
test("generation commits only from the same actor and snapshot and failed delivery offers a no-model retry", () => {
  const gameplay = readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  const block = gameplay.slice(gameplay.indexOf("export const playSceneBeat"), gameplay.indexOf("export const cancelScene"));
  assert.match(block, /assertActorStamp\(scope, liveGame\)/);
  assert.match(block, /sceneSnapshotMatches\(stored, latest.scene\)/);
  assert.match(block, /if \(!committed \|\| !saved\) throw/);
  const advisor = readFileSync(new URL("../Game/GameUI/advisor.jsx", import.meta.url), "utf8");
  assert.match(advisor, /A saved scene summary is awaiting delivery/);
  assert.match(advisor, /await flushSceneCompletion\(pendingSceneCompletion\)/);
  const main = readFileSync(new URL("../Game/AI/main.jsx", import.meta.url), "utf8");
  assert.match(main, /release = claimSkipRecordCheck\(JSON.stringify\(\[campaign, basis.scope\]\)\)/);
  assert.match(main, /finally \{\s*release\?\.\(completed\);/);
});
