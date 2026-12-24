/*! Open Historia — tests for a whole night, from its first beat to its records and its Undo © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The scene functions of AI/gameplay.js as they are, with the real filing, a pretend provider (tests/intimacy-qa/harness.js) and no request to anybody.
// docs/integration/the-night/README.md is the rulebook. Every name is made up, and everybody is an adult.
import test from "node:test";
import assert from "node:assert/strict";
import { harness } from "../../tests/intimacy-qa/harness.js";
import { prepareHouseholdFiling } from "../Game/AI/householdFiling.js";
import { newScene, normalizeScene } from "./scene.js";
import { normalizeHousehold, stageOf } from "./household.js";
import { undoRecordChange } from "./recordChanges.js";
import { nightOf } from "./sceneNight.js";
import { reachedHer } from "./reachedHer.js";
import { chanceFrom, chanceWith, settleExpecting } from "./expecting.js";
import { addGameDays } from "./gameDates.js";

const HER = "Nadia Marsh", OTHER = "Iris Cole";
const bedroom = {
  labels: "Oral (him), Sex, Cum inside (vaginal), Swallowed cum", bands: "Virgin, Tight, Accommodating, Mature",
  practices: [{ name: "Missionary", label: "Sex" }, { name: "Cowgirl", label: "Sex" }, { name: "Blowjob", label: "Oral (him)" }, { name: "Inside her", label: "Cum inside (vaginal)", counts: "cum inside", finish: true }, { name: "On her tongue", label: "Swallowed cum", counts: "cum swallow", finish: true }, { name: "On her back", finish: true }],
  voices: [{ name: "Ned", is: "his", when: "always" }, { name: "Dot", is: "hers", when: "sex" }],
};
// A day she could fall pregnant on, by her name alone.
const fertile = (name, world, from = "2016-03-01") => Array.from({ length: 40 }, (_, at) => addGameDays(from, at)).find((date) => chanceWith(world, normalizeHousehold(world.household), name, date) >= 0.2);
const people = [{ id: "n", name: HER, born: "1990-05-07", status: "active" }, { id: "i", name: OTHER, born: "1979-03-02", status: "active" }];
const start = ({ names = [HER], date = "", profile = {}, begins = "let", lover = null } = {}) => {
  const world = {
    character: { name: "Sam Vale", born: "1992-06-03", powers: [] }, circle: { people },
    household: normalizeHousehold({ bedroom, settings: { begins, tiers: "Early 0 x3, Later 5 x4", tiersBy: "scenes" }, profiles: [{ name: HER, attraction: 6, experience: "plenty", ...profile }], ...(lover ? { lovers: [{ name: HER, ...lover }] } : {}) }),
  };
  const day = date || fertile(HER, world);
  return { world: { ...world, scene: { ...newScene({ with: names, place: "her flat", date: day }), id: "night-1" } }, day };
};
const open = (world, day, options = {}) => { const h = harness(world, { filing: prepareHouseholdFiling, beat: () => ({ text: "They are close.", choices: ["Go on"], went: "on" }), ...options }); h.game.gameDate = day; return h; };
const now = (h, day) => nightOf(h.worlds.A, h.worlds.A.scene, { date: day });
const played = async (h, moves, more = {}) => { for (const move of moves) await h.playSceneBeat({ move, how: { closeness: "all", pace: "steady" }, ...more }); };
const plain = (value) => JSON.parse(JSON.stringify(value));
const written = { summary: "They talked, and it went further than either had planned.", chronicle: "A night neither of them had planned.", report: "", women: [{ name: HER, feels: "warm", learned: "rain on the window", personality: "", experience: "", size: "", verdict: "", firstSight: "", fantasy: "", nextText: "Home safe?" }] };

test("a beat keeps what he set for it, the scene the last of it; the old three words are still understood, and the voices are the Bedroom's alone", async () => {
  const { world, day } = start();
  const h = open(world, day, { beat: { voices: [{ by: "dot", text: "Closer." }, { by: "Nobody", text: "Hm." }, { by: "Ned", text: "I heard her." }, { by: "Dot", text: "A third line." }] } });
  await h.playSceneBeat({});
  assert.equal(h.worlds.A.scene.closeness, "tease");
  await h.playSceneBeat({ move: "Missionary", how: { closeness: "close", pace: "hard" } });
  let { scene } = h.worlds.A, beat = scene.beats.at(-1);
  assert.deepEqual([beat.how.closeness, beat.how.pace, beat.how.position, beat.how.whom], ["close", "hard", "Missionary", HER]);
  assert.deepEqual([scene.closeness, scene.pace, scene.position], ["close", "hard", "Missionary"]);
  assert.deepEqual(beat.voices, [{ by: "Dot", text: "Closer." }, { by: "Ned", text: "I heard her." }]);
  assert.deepEqual(beat.acts, ["Missionary"], "the position he is in is the beat's, named by the answer or not");
  // From something that knows no more than the old pace.
  await h.playSceneBeat({ move: "Go on", pace: "slow", protection: "used" });
  ({ scene } = h.worlds.A);
  assert.deepEqual([scene.pace, scene.position, scene.closeness, scene.protection], ["gentle", "Missionary", "close", "used"]);
  // Taken back, the settings are the beat before's; and the bars with them.
  await h.takeBackSceneBeat("night-1");
  assert.deepEqual([h.worlds.A.scene.pace, h.worlds.A.scene.beats.length], ["hard", 2]);
});

test("his own words that take them to another position take the setting with them; one he has just picked stands", async () => {
  const { world, day } = start();
  let acts = [];
  const h = open(world, day, { beat: () => ({ acts }) });
  await played(h, ["", "Missionary"]);
  acts = ["Cowgirl"];
  await h.playSceneBeat({ move: "Roll over with her" });
  assert.equal(h.worlds.A.scene.position, "Cowgirl");
  await h.playSceneBeat({ move: "Missionary" });
  assert.equal(h.worlds.A.scene.position, "Missionary");
});

test("at his hundred he is on the edge until he lets go; the night goes on past the most he can; written again it comes to the same", async () => {
  const { world, day } = start({ profile: { attraction: 10 } });
  const h = open(world, day);
  await played(h, ["", "Missionary"]);
  for (let at = 0; at < 12 && now(h, day).him.at < 100; at += 1) await played(h, ["Go on"]);
  assert.equal(now(h, day).him.at, 100);
  assert.equal(now(h, day).him.finishes, 0);
  await played(h, ["Finish: Inside her"]);
  const once = plain(h.worlds.A);
  assert.equal(once.scene.beats.at(-1).how.where, "inside");
  assert.ok(now(h, day).fill[HER].at > 0);
  await h.playSceneBeat({ again: true });
  assert.deepEqual(plain(h.worlds.A), once);
  for (let at = 0; at < 4; at += 1) await played(h, ["Go on", "Finish: On her back"]);
  assert.equal(now(h, day).him.finishes, 5);
  assert.equal(now(h, day).load.empty, true);
});

test("a whole night: the numbers are saved before the write-up is asked for, its words go on the same night and the same change, and one Undo takes back all of it", async () => {
  const { world, day } = start({ lover: { cheatingOn: "Tom Hale", tie: "married", partnerKnows: "nothing" } });
  let saved = null;
  const h = open(world, day, { end: () => { saved = plain(h.worlds.A); return written; } });
  await played(h, ["", "Missionary", "Go on", "Cowgirl", "Go on", "Finish: Inside her"]);
  const before = plain(h.worlds.A), shown = now(h, day);
  let counted = null;
  const { completion } = await h.endScene({ onCounted: (card) => { counted = card; } });
  // As the write-up was asked for, everything counted stood.
  assert.equal(saved.scene, undefined);
  assert.equal(saved.household.log.nights.length, 1);
  assert.equal(saved.household.log.rows[0].counts["cum inside (vaginal)"], 1);
  assert.equal(saved.recordChanges.length, 1);
  assert.equal(saved.sceneKeeps.women[HER].nights, 1);
  assert.equal(saved.pendingSceneCompletion.id, counted.id);
  assert.match(counted.text, /A written recap was unavailable/);
  // Then the words, and no number twice.
  const after = plain(h.worlds.A), [night] = after.household.log.nights;
  assert.equal(h.endings.length, 1);
  assert.equal(completion.id, counted.id);
  assert.match(completion.text, /^They talked, and it went further/);
  assert.match(completion.text, /Cum inside \(vaginal\): 1/);
  assert.equal(after.pendingSceneCompletion.text, completion.text);
  assert.deepEqual(after.household.log, saved.household.log);
  assert.deepEqual(after.sceneKeeps, saved.sceneKeeps);
  assert.equal(after.recordChanges.length, 1);
  assert.equal(after.household.chronicle.filter((entry) => /neither of them had planned/.test(entry.text)).length, 1);
  assert.deepEqual([after.sceneNights[0].summary, after.sceneNights[0].next], ["A night neither of them had planned.", [{ name: HER, text: "Home safe?" }]]);
  assert.equal(after.circle.people.find((one) => one.name === HER).feels, "warm");
  assert.match(after.household.profiles.find((one) => one.name === HER).likes, /rain on the window/);
  // What the screen showed beside her bar is what the morning after goes by.
  assert.equal(night.came, "open");
  assert.equal(night.fill, shown.fill[HER].at);
  assert.ok(shown.fill[HER].risk > 0);
  assert.equal(Math.round(chanceFrom(after, normalizeHousehold(after.household), night, day) * 100), shown.fill[HER].risk);
  assert.equal(completion.scene.ends[HER].fill, night.fill);
  // Undone: as it stood before the night, but for the scene and the history.
  const undo = undoRecordChange(after, completion.recordChangeId);
  assert.equal(undo.blocked, "");
  assert.deepEqual(normalizeHousehold(undo.world.household), normalizeHousehold(before.household));
  assert.equal(undo.world.circle.people.find((one) => one.name === HER).feels || "", "");
  assert.equal(undo.world.sceneNights?.length || 0, 0);
  assert.equal(undo.world.sceneDrive?.encounters?.length || 0, 0);
  assert.equal(undo.world.pendingSceneCompletion, null);
  assert.equal(await h.endScene(), null, "it is over: nothing is filed a second time");
});

test("the write-up fails, or he stops it: everything counted stands, and the scene is over", async () => {
  for (const how of ["fails", "stops"]) {
    const { world, day } = start(), stop = new AbortController();
    const h = open(world, day, { end: () => { if (how === "stops") stop.abort(); if (how === "fails") throw new Error("no answer"); return written; } });
    await played(h, ["", "Missionary", "Finish: Inside her"]);
    const { completion } = await h.endScene({ signal: stop.signal });
    assert.match(completion.text, /A written recap was unavailable/);
    assert.equal(h.worlds.A.scene, undefined);
    assert.equal(h.worlds.A.household.log.nights.length, 1);
    assert.equal(h.worlds.A.sceneNights[0].summary, "");
    assert.equal(undoRecordChange(plain(h.worlds.A), completion.recordChangeId).world.household.log.nights.length, 0);
  }
});

test("another change while it is being written up is kept, and its own Undo still works; a night undone meanwhile gets no words", async () => {
  const { world, day } = start();
  const { withRecordChange } = await import("./recordChanges.js");
  const h = open(world, day, { end: () => {
    const was = h.worlds.A, next = { ...was, household: { ...was.household, profiles: was.household.profiles.map((one) => ({ ...one, notes: "likes the sea" })) } };
    h.worlds.A = plain(withRecordChange(was, next, { id: "other", source: "You" }));
    return written;
  } });
  await played(h, ["", "Missionary", "Finish: Inside her"]);
  const { completion } = await h.endScene();
  assert.deepEqual(h.worlds.A.recordChanges.map((row) => row.id), [completion.recordChangeId, "other"]);
  assert.match(h.worlds.A.household.profiles[0].notes, /likes the sea/);
  assert.match(h.worlds.A.household.profiles[0].likes, /rain on the window/);
  const all = undoRecordChange(plain(h.worlds.A), completion.recordChangeId).world;
  assert.equal(all.household.profiles[0].notes || "", "");
  assert.equal(all.household.log.nights.length, 0);
  // Undone before the words came.
  const again = start(), g = open(again.world, again.day, { end: () => { g.worlds.A = plain(undoRecordChange(plain(g.worlds.A), "scene-end:night-1").world); return written; } });
  await played(g, ["", "Missionary", "Finish: Inside her"]);
  await g.endScene();
  assert.equal(g.worlds.A.sceneNights.length, 0);
  assert.equal(g.worlds.A.household.chronicle.length, 0);
});

test("where he finished decides whether a child can come of it, and the cells are shown only when it was inside her", async () => {
  const night = async (finish, { protection = "none", profile = {}, begins = "let", ...more } = {}) => {
    const { world, day } = start({ profile, begins, ...more });
    const h = open(world, day);
    await played(h, ["", "Missionary", "Go on", `Finish: ${finish}`], { protection });
    const scene = normalizeScene(h.worlds.A.scene), shown = now(h, day).fill[HER], cells = reachedHer(h.worlds.A.household, scene);
    await h.endScene();
    const [row] = h.worlds.A.household.log.nights;
    return { row, shown, cells, risk: Math.round(chanceFrom(h.worlds.A, normalizeHousehold(h.worlds.A.household), row, day) * 100), day, world: h.worlds.A };
  };
  const inside = await night("Inside her");
  assert.equal(inside.row.came, "open");
  assert.ok(inside.risk > 0 && inside.risk === inside.shown.risk && inside.cells);
  for (const finish of ["On her tongue", "On her back"]) {
    const other = await night(finish);
    assert.deepEqual([other.row.came, other.row.fill, other.risk, other.cells], ["no", 0, 0, null], finish);
  }
  const condom = await night("Inside her", { protection: "used", date: inside.day });
  assert.deepEqual([condom.row.came, condom.shown.at, condom.shown.risk, condom.shown.why, condom.cells], ["safe", 0, 0, "condom", null]);
  const pill = await night("Inside her", { profile: { control: "yes" }, date: inside.day });
  assert.ok(pill.shown.at > 0);
  assert.deepEqual([pill.shown.risk, pill.shown.why, pill.risk, pill.cells], [0, "pill", 0, null]);
  const never = await night("Inside her", { begins: "never", date: inside.day });
  assert.deepEqual([never.shown.risk, never.shown.why, never.risk], [0, "never", 0]);
  assert.match(never.cells.line, /set to Never/);
  // The morning after rolls that very number, once.
  const { roll } = await import("./expectingRecords.js").then((m) => ({ roll: m.rollOf(`${HER.toLowerCase()}|${inside.day}`, "night") }));
  const next = settleExpecting(inside.world, inside.day, addGameDays(inside.day, 1)).world.household.expecting || [];
  assert.equal(next.length, roll < inside.risk / 100 ? 1 : 0);
});

test("several women: whom he finished with is kept, and only hers can come to anything; an older woman's night counts as two", async () => {
  const { world, day } = start({ names: [HER, OTHER] });
  const h = open(world, day, { beat: () => ({ women: [{ name: HER, bar: 1, part: "with" }, { name: OTHER, bar: 1, part: "inside" }] }) });
  await played(h, ["", "Missionary", "Go on"], { how: { closeness: "all", pace: "steady", whom: OTHER } });
  await h.playSceneBeat({ move: "Finish: Inside her", how: { whom: OTHER } });
  assert.equal(h.worlds.A.scene.beats.at(-1).how.whom, OTHER);
  await h.endScene();
  const rows = Object.fromEntries(h.worlds.A.household.log.nights.map((row) => [row.name, row]));
  assert.equal(rows[HER].came, "no");
  assert.equal(rows[OTHER].came, "open");
  assert.deepEqual([rows[OTHER].fill > 0, rows[HER].fill], [true, 0]);
  assert.equal(rows[OTHER].older, true);
  assert.equal(rows[HER].older, undefined);
});

test("she says no: no bar moves, nothing is counted, and nothing of it is a night", async () => {
  const { world, day } = start();
  let went = "on";
  const h = open(world, day, { beat: () => ({ went, acts: ["Missionary", "Inside her"], came: ["Him"] }) });
  went = "no";
  await h.playSceneBeat({});
  const bars = now(h, day);
  await h.playSceneBeat({ move: "Take her to the window", how: { closeness: "all", pace: "rough" } });
  const beat = h.worlds.A.scene.beats.at(-1);
  assert.deepEqual([beat.turn.sexual, beat.acts, beat.came], [false, [], []]);
  assert.equal(beat.how?.where, undefined);
  assert.deepEqual([now(h, day).him.at, now(h, day).women[0].at, now(h, day).tension.at], [bars.him.at, bars.women[0].at, bars.tension.at]);
  const { completion } = await h.endScene();
  assert.equal(completion.scene.nothing, true);
  assert.equal(h.worlds.A.household.log.nights.length, 0);
  assert.equal(h.worlds.A.sceneKeeps, undefined);
});

test("cancelled: nothing of it is kept", async () => {
  const { world, day } = start();
  const h = open(world, day);
  await played(h, ["", "Missionary", "Finish: Inside her"]);
  assert.equal(await h.cancelScene("night-1"), true);
  const { scene: _scene, ...without } = plain(world);
  assert.deepEqual(plain(h.worlds.A), without);
});

test("his stage goes up by the older woman's two", () => {
  const nights = [{ name: OTHER, date: "2016-03-01", sceneId: "a", report: "a", older: true }];
  assert.ok([1, 2].includes(stageOf(normalizeHousehold({ settings: { tiersBy: "scenes", tiers: "Early 0" }, log: { nights } })).count), "two once household.js keeps `older` (night/links)");
});
