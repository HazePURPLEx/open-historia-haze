import assert from "node:assert/strict";
import { test } from "node:test";
import { askedNow, finishesTonight, nightTally, roomForOne, withActTonight, roomForHers, withFinishAt, withHersTonight, withOneMore } from "./nightCounts.js";
import { beatFromAnswer, sceneNightReport, throatTonight, newScene, normalizeScene, withActsPlayed, withSceneBeat } from "./scene.js";
import { nightAhead, nightEnds, nightOf, withNight } from "./sceneNight.js";
import { withRestPlayed } from "./restOfNight.js";
import { normalizeHousehold } from "./household.js";

const ADA = "Ada Example", DAY = "2016-02-07";
const bedroom = { labels: "Oral (him), Sex, Cum inside (vaginal), Cum outside", practices: [{ name: "Missionary", label: "Sex" }, { name: "Oral", label: "Oral (him)" },
  { name: "Inside her", label: "Cum inside (vaginal)", finish: true }, { name: "On her stomach", label: "Cum outside", finish: true }] };
const world = { character: { born: "1980-01-01" }, circle: { people: [{ id: "p", name: ADA, born: "1984-03-01", status: "active" }] }, household: normalizeHousehold({ bedroom }) };
const { household } = world;
const play = (moves) => moves.reduce((scene, [asked, payload = {}, how = {}]) => {
  const set = { position: "Missionary", closeness: "all", pace: "steady", whom: ADA, ...how }, turn = { kind: "move", response: "welcomes", sexual: true, reason: "", action: "" };
  const ahead = nightAhead(world, scene, { asked, how: set, date: DAY, turn });
  const beat = beatFromAnswer(scene, { text: "…", women: [{ name: ADA, bar: 50 }], him: 60, ...payload }, { asked, turn, how: ahead?.how || set, household });
  return withSceneBeat(scene, withActsPlayed(withNight(beat, ahead, { world, scene, how: beat.how, date: DAY }), household));
}, withSceneBeat({ ...newScene({ with: [ADA], date: DAY, place: "His flat" }), id: "s1" }, { text: "…", women: [{ name: ADA }] }));
const count = (scene) => Object.fromEntries(nightTally(scene, household).map((row) => [row.label, row.count]));

test("a finish he presses, or the answer places, is counted there and nothing is asked", () => {
  for (const [name, label] of [["Inside her", "Cum inside (vaginal)"], ["On her stomach", "Cum outside"]]) {
    for (const scene of [play([["Go on"], [`Finish: ${name}`, { came: [] }]]), play([["Go on"], ["his own words", { came: ["Him"], acts: ["Missionary", name] }]])]) {
      assert.equal(askedNow(scene), null); assert.equal(count(scene)[label], 1); assert.equal(count(scene).Sex, 1);
    }
  }
});

test("one that nothing places is asked about, counted nowhere, and could be no child, till he says", () => {
  const scene = play([["Go on"], ["his own words", { came: ["Him"], acts: ["Missionary"] }]]);
  assert.deepEqual(askedNow(scene), { at: 2, whom: ADA });
  assert.deepEqual(count(scene), { "Oral (him)": 0, Sex: 1, "Cum inside (vaginal)": 0, "Cum outside": 0 });
  assert.equal(nightEnds(world, scene, { date: DAY }).women[ADA].fill, 0); assert.equal(nightEnds(world, scene, { date: DAY }).him.finishes, 1);
  const inside = withFinishAt(scene, household, 2, "Inside her"), outside = withFinishAt(scene, household, 2, "On her stomach");
  assert.equal(askedNow(inside), null); assert.equal(count(inside)["Cum inside (vaginal)"], 1); assert.ok(nightEnds(world, inside, { date: DAY }).women[ADA].fill > 0);
  assert.equal(count(outside)["Cum outside"], 1); assert.equal(count(outside)["Cum inside (vaginal)"], 0); assert.equal(nightEnds(world, outside, { date: DAY }).women[ADA].fill, 0);
  // It is kept as the scene is, and the night goes on from it.
  assert.deepEqual(normalizeScene(JSON.parse(JSON.stringify(scene))), scene);
  assert.equal(nightOf(world, scene, { date: DAY }).step, "peak");
});

test("a beat from before he was asked counts as it did", () => {
  const scene = play([["Go on"], ["Finish: Inside her"]]), old = { ...scene, beats: scene.beats.map((beat, at) => (at === 2 ? { ...beat, acts: ["Missionary"], how: { position: "Missionary", whom: ADA, closeness: "all", pace: "steady" } } : beat)) };
  assert.equal(askedNow(old), null); assert.ok(nightEnds(world, old, { date: DAY }).women[ADA].fill > 0);
});

test("the rest of the night, played out by the game, asks nothing", () => {
  const { scene } = withRestPlayed(world, play([["Go on", { acts: ["Missionary"] }]]), { date: DAY });
  assert.equal(askedNow(scene), null); assert.equal(count(scene)["Cum inside (vaginal)"], 1);
});

test("at the end he puts right a place, one that never was, and one nobody counted", () => {
  const scene = play([["Go on"], ["Finish: Inside her"], ["Go on"], ["his own words", { came: [], acts: ["Missionary"] }]]);
  assert.deepEqual(finishesTonight(scene, household), [{ at: 2, whom: ADA, name: "Inside her", ask: false }]);
  const moved = withFinishAt(scene, household, 2, "On her stomach");
  assert.deepEqual([count(moved)["Cum inside (vaginal)"], count(moved)["Cum outside"]], [0, 1]);
  const none = withFinishAt(scene, household, 2, ""); assert.deepEqual(finishesTonight(none, household), []); assert.equal(nightEnds(world, none, { date: DAY }).him.finishes, 0);
  const more = withOneMore(scene, household, "Inside her"); assert.equal(roomForOne(scene), 4); assert.equal(count(more)["Cum inside (vaginal)"], 2);
  assert.deepEqual(withFinishAt(scene, household, 2, "no such place"), normalizeScene(scene));
  assert.ok([1, 3, 4].reduce((full, at) => withFinishAt(full, household, at, "Inside her"), scene) && roomForOne([1, 3, 4].reduce((full, at) => withFinishAt(full, household, at, "Inside her"), scene)) === -1);
});

test("what was done is switched on or off for the night", () => {
  const scene = play([["Go on"], ["Go on"]]);
  assert.equal(count(withActTonight(scene, household, "Oral (him)", true))["Oral (him)"], 1);
  assert.equal(count(withActTonight(scene, household, "Sex", false)).Sex, 0);
  assert.equal(nightTally(scene, household).find((row) => row.label === "Cum outside").act, false);
});

test("one he pressed is the one that is counted, though the answer names neither or the other of two that go to the same place", () => {
  const two = normalizeHousehold({ bedroom: { labels: "Sex, Swallowed", practices: [{ name: "Missionary", label: "Sex" }, { name: "On her tongue", label: "Swallowed", finish: true }, { name: "Down her throat", label: "Swallowed", finish: true }] } }), there = { ...world, household: two };
  const pressed = (acts) => { const scene = play([["Go on"]]), asked = "Finish: Down her throat", turn = { kind: "move", response: "welcomes", sexual: true }, ahead = nightAhead(there, scene, { asked, how: { position: "Missionary", closeness: "all", pace: "steady", whom: ADA }, date: DAY, turn });
    const beat = beatFromAnswer(scene, { text: "…", women: [{ name: ADA, bar: 50 }], him: 60, came: ["Him"], acts }, { asked, turn, how: ahead.how, household: two }); return withSceneBeat(scene, withActsPlayed(withNight(beat, ahead, { world: there, scene, how: beat.how, date: DAY }), two)); };
  for (const acts of [[], ["On her tongue"], ["Down her throat"]]) { const scene = pressed(acts); assert.deepEqual([throatTonight(scene, two, ADA), finishesTonight(scene, two)[0].name], [1, "Down her throat"]); }
  assert.equal(throatTonight(withFinishAt(pressed([]), two, 2, "On her tongue"), two, ADA), 0);
});

test("her own are put right one at a time, and with several, who he finished with", () => {
  const scene = play([["Go on"], ["Go on", { came: ["her"] }]]), hers = (one) => one.beats.filter((beat) => beat.came.includes(ADA)).length, was = hers(scene);
  assert.ok(was >= 1);
  assert.equal(hers(withHersTonight(scene, ADA, false)), was - 1);
  const full = [1, 2, 3].reduce((now) => withHersTonight(now, ADA), scene); assert.equal(hers(full), 2, "no more than the beats it could have been in");
  assert.equal(roomForHers(full, ADA), false); assert.equal(hers(withHersTonight(scene, "Nobody")), was);
  const BO = "Bo Example", both = { ...scene, with: [ADA, BO], beats: scene.beats.map((beat, at) => ({ ...beat, women: [ADA, BO].map((name) => ({ name, pct: 50, part: "with" })), ...(at === 2 ? { came: ["Him"], acts: ["Down her throat"], how: { ...beat.how, where: "swallowed", whom: ADA } } : {}) })) };
  const there = normalizeHousehold({ bedroom: { practices: [{ name: "Missionary" }, { name: "Down her throat", counts: "cum swallow", finish: true }] } }), moved = withFinishAt(both, there, 2, "Down her throat", BO);
  assert.deepEqual([both, moved].map((one) => [ADA, BO].map((name) => throatTonight(one, there, name))), [[1, 0], [0, 1]]);
  const [forAda, forBo] = sceneNightReport(moved, there, { date: DAY }).split("Bo Example:"); assert.ok(!/throat/.test(forAda) && /down her throat 1/.test(forBo), "each has her own on the log");
});
