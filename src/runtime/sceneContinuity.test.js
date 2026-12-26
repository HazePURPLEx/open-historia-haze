/* Open Historia — scene persistence regression tests; see LICENSE. */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { newScene, withSceneBeat, normalizeScene, sceneCounts, sceneNightReport, sceneTranscript } from "./scene.js";
import { fileReply, normalizeHousehold, nightsCount } from "./household.js";
import { undoRecordChange, withRecordChange } from "./recordChanges.js";
import { withoutEncounter } from "./sceneDrive.js";

const date = "2016-01-05";
const make = id => withSceneBeat({ ...newScene({ with: ["Test Adult"], place: "Test location", date }), id }, { text: "First recorded activity.", acts: ["activity"] });
const roundtrip = value => JSON.parse(JSON.stringify(value));
test("each source scene is counted once, even with identical reports on the same date", () => {
  const one = make("test-scene-1");
  const two = make("test-scene-2");
  let house = normalizeHousehold({});
  const report = sceneNightReport(one, house, { date, chronicle: "Recorded meeting." });
  const file = (scene, h) => fileReply(h, report, { date, reports: true, sceneId: scene.id, sceneParticipants: scene.with }).household;
  house = file(one, house);
  assert.equal(nightsCount(house), 1);
  house = file(one, normalizeHousehold(roundtrip(house)));
  assert.equal(nightsCount(house), 1);
  house = file(two, house);
  assert.equal(nightsCount(house), 2);
  assert.deepEqual(house.log.nights.map(row => row.sceneId), ["test-scene-1", "test-scene-2"]);
  assert.equal(house.log.rows[0].times, 2);
});
test("a long scene preserves the first recorded beat after save and reload", () => {
  let scene = make("test-long");
  for (let i = 0; i < 100; i++) scene = withSceneBeat(scene, { text: `Later beat ${i}.` });
  scene = normalizeScene(roundtrip(scene));
  assert.equal(scene.beats.length, 101);
  assert.equal(sceneCounts(scene).acts.find(row => row.name === "activity")?.count, 1);
  const context = sceneTranscript(scene, { most: 12 });
  assert.ok(!context.includes("First recorded activity."));
  assert.ok(context.includes("Later beat 99."));
});
test("scene filing rejects unrelated record sources and only uses trusted scene IDs", () => {
  const scene = make("trusted");
  const report = sceneNightReport(scene, {}, { date, chronicle: "Recorded meeting." });
  const options = { date, reports: true, sceneId: scene.id, sceneParticipants: [] };
  assert.equal(nightsCount(fileReply({}, report, options).household), 0);
});
test("completion is journalled in the world before the Advisor delivery is acknowledged", () => {
  const gameplay = readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  const advisor = readFileSync(new URL("../Game/GameUI/advisor.jsx", import.meta.url), "utf8");
  const journal = readFileSync(new URL("./recordChanges.js", import.meta.url), "utf8");
  // Journalled from the world before this night (its in-progress drive projection taken off), so an undo restores the
  // drive as it was before the meeting rather than keeping a copy of it.
  assert.match(gameplay, /beforeNight = latest\.sceneDrive \? withoutEncounter\(latest, scene\.id\) : latest;/);
  assert.match(gameplay, /withRecordChange\(beforeNight, next,[\s\S]*?pendingSceneCompletion: completion/);
  assert.match(gameplay, /if \(!saved \|\| !completion/);
  assert.match(advisor, /if \(!saved\) throw new Error\("The Advisor summary/);
  assert.match(advisor, /await postToChief\(message, \{ replaces: message.id, writeOptions \}\);[\s\S]*?pendingSceneCompletion: null/);
  assert.match(journal, /RECORD_SECTIONS = Object.freeze\(\[.*"schedule".*"sceneNights"/);
});

test("unreported or malformed numeric state remains unknown, distinct from a valid zero", () => {
  const scene = { ...newScene({ with: ["Test Adult"], date }), id: "test-number" };
  for (const value of [undefined, null, "", "   ", true, [], {}, "not a number"]) {
    const stored = normalizeScene(roundtrip(withSceneBeat(scene, { text: "Recorded exchange.", own: value })));
    assert.equal(stored.beats[0].own, null);
  }
  assert.equal(withSceneBeat(scene, { text: "Recorded exchange.", own: 0 }).beats[0].own, 0);
  assert.equal(withSceneBeat(scene, { text: "Recorded exchange.", own: "20" }).beats[0].own, 20);
});

test("undoing a finished scene restores the drive as it was before that night, not its in-progress copy", () => {
  const earlier = { scene: "earlier", with: ["Test Adult"], date: "2016-01-01", people: { "Test Adult": { desire: 60, stamina: 90, satisfaction: 70 } } };
  const tonight = { scene: "tonight", with: ["Test Adult"], date: "2016-01-05", people: { "Test Adult": { desire: 20, stamina: 40, satisfaction: 95 } } };
  const baseline = { "Test Adult": { libido: 80, by: "you" } };
  // As the accepted beats leave it: tonight's encounter is already projected while the scene runs.
  const latest = { household: { log: { rows: [], nights: [] } }, sceneDrive: { baseline, encounters: [earlier, tonight] } };
  const filed = { ...latest, household: { log: { rows: [], nights: [{ date: "2016-01-05", name: "Test Adult", sceneId: "tonight" }] } } };
  const beforeNight = latest.sceneDrive ? withoutEncounter(latest, "tonight") : latest;
  const journalled = withRecordChange(beforeNight, filed, { id: "scene-close", source: "Scene", date: "2016-01-05" });
  assert.deepEqual(journalled.sceneDrive.encounters.map((row) => row.scene), ["earlier", "tonight"]);
  const { world: undone, blocked } = undoRecordChange(journalled, "scene-close");
  assert.equal(blocked, "");
  assert.deepEqual(undone.sceneDrive.encounters.map((row) => row.scene), ["earlier"]);
  assert.deepEqual(undone.sceneDrive.baseline, baseline);
  assert.equal(undone.household.log.nights.length, 0);
  // Journalled from the in-progress world instead, the undone night would survive in the drive.
  const fromLatest = undoRecordChange(withRecordChange(latest, filed, { id: "scene-close", source: "Scene", date: "2016-01-05" }), "scene-close").world;
  assert.ok(!fromLatest.sceneDrive || fromLatest.sceneDrive.encounters.some((row) => row.scene === "tonight"));
});

test("whoever he typed in with an age is gone with a cancelled scene, and nobody he knows is (B-471)", async () => {
  const { withoutTypedIn } = await import("./sceneDrive.js"), { withSaidAge } = await import("./saidAge.js"), names = (world) => (world.household.profiles || []).map((one) => one.name);
  const start = { circle: { people: [] }, household: {} }, typed = withSaidAge(start, "Jo Hart", "41", "2016-01-01"); assert.deepEqual(names(typed), ["Jo Hart"]);
  assert.deepEqual(names(withoutTypedIn(typed, ["Jo Hart"])), []); assert.equal(withoutTypedIn(typed, ["Somebody Else"]), typed);
  const noted = { ...typed, household: { ...typed.household, profiles: typed.household.profiles.map((one) => ({ ...one, likes: "old cars" })) } }; assert.equal(withoutTypedIn(noted, ["Jo Hart"]), noted);
  // (Her card, that the game makes from it, goes with it; one with anything on it stays, and so does her age.)
  const card = { id: "jo", name: "Jo Hart", group: "people", status: "active", born: "1974-07-01", deeds: [], role: "" }, carded = { ...typed, circle: { people: [card] } }, gone = withoutTypedIn(carded, ["Jo Hart"]); assert.deepEqual([names(gone), gone.circle.people], [[], []]);
  const met = { ...typed, circle: { people: [{ ...card, role: "rower" }] } }; assert.equal(withoutTypedIn(met, ["Jo Hart"]), met); assert.equal(withoutTypedIn(carded, []), carded, "somebody he knew before it");
  const { newScene } = await import("./scene.js"); assert.deepEqual(newScene({ with: ["Jo Hart", "Ann Lee"], fresh: ["Jo Hart"] }).fresh, ["Jo Hart"]); assert.equal(newScene({ with: ["Ann Lee"] }).fresh, undefined);
});
