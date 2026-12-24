/*! Open Historia — tests for her turns in the rebuilt night, and what it leaves © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { normalizeHousehold } from "./household.js";
import { newScene, withSceneBeat } from "./scene.js";
import { HIM, RESTED, contextChoices, driveAtStart, driveOfScene, isOlder, lastEncounterText, moveKindOf, nextTurn, withLibido } from "./sceneDrive.js";
import { leavesText, marksOf, nightToKeep, nightsRemembered, withNightKept, withNightWords } from "./sceneNights.js";
import { cameOf, chanceFrom, chanceWith, finishedInside } from "./expecting.js";
import { withMoreOfChange } from "./sceneWriteUp.js";
import { undoRecordChange, withRecordChange } from "./recordChanges.js";
import { addGameDays } from "./gameDates.js";

const HER = "Nadia Marsh", DAY = "2016-03-04";
const worldOf = ({ profile = {}, body = "as he wrote it", born = "1990-05-07", more = {}, desire = 85 } = {}) => withLibido({
  character: { born: "1992-06-03" }, circle: { people: [{ id: "n", name: HER, born, status: "active" }] },
  household: normalizeHousehold({ bedroom: { body }, profiles: [{ name: HER, attraction: 6, ...profile }] }), ...more,
}, HER, desire);
const scene = (beats = []) => beats.reduce((made, beat) => withSceneBeat(made, { text: "x", ...beat }), { ...newScene({ with: [HER], place: "her flat", date: DAY }), id: "s" });
const contact = (move, more = {}) => ({ asked: move, acts: ["x"], turn: { kind: "move", response: "welcomes", sexual: true, reason: "she's into it", action: "Nadia goes on" }, ...more });
const turn = (world, beats, move, pace = "") => nextTurn(world, scene(beats), move, { date: DAY, pace });

test("somebody new to it, or not used to him yet, slows a rough start however much she wants him (B-63)", () => {
  const opening = contact("Begin the scene", { acts: [], turn: { kind: "begin", response: "welcomes", sexual: true, reason: "", action: "" } });
  for (const [profile, why] of [[{ experience: "none" }, /all new to her/], [{ experience: "some", ease: 20 }, /isn't used to him yet/]]) {
    for (const [move, pace] of [["Go on", "rough"], ["Go on", "hard"], ["Fuck rough", ""]]) {
      const hers = turn(worldOf({ profile }), [opening], move, pace);
      assert.equal(hers.response, "slows", `${move} ${pace}`);
      assert.match(hers.reason, why);
      assert.equal(hers.sexual, true, "a turn of hers, and the night goes on");
      if (pace) assert.equal(hers.pace, "steady", "he does as she asks");
    }
    assert.notEqual(turn(worldOf({ profile }), [opening], "Go on", "steady").response, "slows");
    // Only at the start of it.
    assert.notEqual(turn(worldOf({ profile }), [opening, contact("a"), contact("b"), contact("c")], "Go on", "rough").response, "slows");
  }
  assert.notEqual(turn(worldOf({ profile: { experience: "plenty" } }), [opening], "Go on", "rough").response, "slows");
  assert.equal(turn(worldOf({ body: "", profile: { experience: "some" } }), [opening], "Go on", "rough").response === "slows", false, "nothing is said of his body: nothing to be used to");
});

test("worn out lasts until she has rested (B-63)", () => {
  const world = worldOf({ profile: { experience: "plenty" } });
  let beats = Array.from({ length: 12 }, () => contact("Go on", { how: { pace: "rough" } })), rests = 0;
  assert.ok(driveOfScene(world, scene(beats), { date: DAY }).now[HER].stamina < 15);
  for (; rests < 10; rests += 1) {
    const hers = turn(world, beats, "Go on");
    if (hers.sexual) break;
    assert.equal(hers.reason, "she is worn out");
    beats = [...beats, { asked: "Go on", turn: hers }];
  }
  assert.ok(rests >= 2, `rested for ${rests}`);
  assert.ok(driveOfScene(world, scene(beats), { date: DAY }).now[HER].stamina >= RESTED);
});

test("how hard each beat was is that beat's own, not the last setting's", () => {
  const world = worldOf();
  const after = (pace) => driveOfScene(world, scene([contact("a", { how: { pace } }), contact("b", { how: { pace: "gentle" } })]), { date: DAY }).now[HER].stamina;
  assert.ok(after("rough") < after("hard") && after("hard") < after("gentle"));
});

test("an older woman leads more; older is by their births, else her band", () => {
  const older = worldOf({ born: "1975-05-07", desire: 70 }), beats = [contact("a"), contact("b")];
  assert.equal(isOlder(older, HER, DAY), true);
  assert.equal(isOlder(worldOf(), HER, DAY), false);
  assert.equal(isOlder(worldOf({ born: "", profile: { band: "Mature" } }), HER, DAY), true);
  assert.equal(turn(older, beats, "Go on").response, "leads");
  assert.equal(turn(worldOf({ desire: 70 }), beats, "Go on").response, "welcomes");
});

test("last time left her guilty: she wants to talk first, and the night goes on from there", () => {
  const more = { sceneKeeps: { women: { [HER]: { after: "guilty", date: "2016-03-01", drawn: 0.5 } } } }, world = worldOf({ more });
  const first = turn(world, [], "Begin the scene");
  assert.deepEqual([first.response, first.sexual], ["together", false]);
  assert.match(first.reason, /talk first/);
  const beats = [{ asked: "Begin the scene", turn: first }];
  assert.ok(contextChoices(world, scene(beats), { date: DAY }).some((choice) => choice.key === "checkin"));
  assert.equal(turn(world, beats, "Go on").sexual, true);
  // What their nights have added to how drawn to him she is counts, and nothing else of them.
  assert.equal(driveAtStart(world, scene(), { date: DAY })[HER].attraction - driveAtStart(worldOf(), scene(), { date: DAY })[HER].attraction, 5);
  const met = { ...world, sceneDrive: { ...world.sceneDrive, encounters: [{ scene: "a", with: [HER], date: "2016-03-01", people: { [HER]: { desire: 50, stamina: 50, satisfaction: 80 }, [HIM]: { desire: 50, stamina: 50, satisfaction: 60 } } }] } };
  assert.match(lastEncounterText(met, HER, { date: DAY }), /3 days ago\. It left her guilty/);
});

test("a shower together is their time, not contact, for one and for several", async () => {
  const { groupTurn } = await import("./sceneDrive.js");
  assert.equal(moveKindOf("Take a shower together (pace: hard)"), "shower");
  const hers = turn(worldOf(), [contact("a")], "Take a shower together");
  assert.deepEqual([hers.response, hers.sexual], ["together", false]);
  assert.equal(groupTurn(scene([contact("a")]), "Take a shower together").sexual, false);
});

test("the moments of a night are kept with it and remembered; its words are put on it later, and on no other", () => {
  const one = scene([contact("a", { came: ["Him", HER] })]);
  const ends = { women: { [HER]: { after: "hooked", lasted: true } } };
  assert.deepEqual(marksOf(one, ends), ["both", "lasted"]);
  assert.deepEqual(marksOf(scene([contact("a", { came: ["Him"] })]), null), []);
  assert.match(leavesText(ends), /Nadia Marsh is hooked on him, and would text him first\./);
  assert.equal(leavesText(null), "");
  let nights = withNightKept([], nightToKeep(one, { marks: marksOf(one, ends) }));
  assert.match(nightsRemembered(nights, HER), /they finished together; the first time he lasted with her/);
  nights = withNightWords(nights, "s", { summary: "They stayed in.", next: [{ name: HER, text: "Home?" }] });
  assert.deepEqual([nights[0].summary, nights[0].next.length, nights[0].marks.length], ["They stayed in.", 1, 2]);
  assert.equal(withNightWords(nights, "other", { summary: "No." })[0].summary, "They stayed in.");
});

test("what a night came to, by where he finished; one from before says no place and goes by whether there was any", () => {
  const household = normalizeHousehold({ bedroom: { labels: "Sex", practices: [{ name: "x", label: "Sex" }] } });
  const night = (where, more = {}) => ({ ...scene([contact("a", { came: ["Him"], how: { where, whom: HER } })]), ...more });
  assert.deepEqual(["inside", "anal", "swallowed", "elsewhere"].map((where) => cameOf(night(where), household)), ["open", "no", "no", "no"]);
  assert.equal(cameOf({ ...night("inside"), protection: "used" }, household), "open", "put on after it");
  assert.equal(cameOf({ ...scene([contact("a", { came: ["Him"], how: { where: "inside", whom: HER, protection: "used" } })]), protection: "used" }, household), "safe");
  assert.equal(cameOf(scene([contact("a", { came: ["Him"] })]), household), "open");
  assert.equal(cameOf(scene([contact("a")]), household), "no");
  const two = { ...night("inside"), with: [HER, "Iris Cole"] };
  assert.deepEqual(finishedInside(two), [HER]);
  assert.deepEqual([cameOf(two, household, HER), cameOf(two, household, "Iris Cole")], ["open", "no"]);
});

test("the chance goes by how full she was: nothing from an empty bar, half at the most, and as ever where a night says nothing of it", () => {
  const world = worldOf(), h = normalizeHousehold({ ...world.household, settings: { begins: "let" } });
  const day = Array.from({ length: 40 }, (_, at) => addGameDays(DAY, at)).find((date) => chanceWith(world, h, HER, date) >= 0.2), days = chanceWith(world, h, HER, day);
  const from = (fill) => chanceFrom(world, h, { name: HER, ...(fill === undefined ? {} : { fill }) }, day);
  assert.equal(from(0), 0);
  assert.equal(from(undefined), days);
  assert.ok(from(20) < from(60) && from(60) < from(100) && from(100) <= 0.5);
  assert.equal(from(40), Math.round(days * (0.35 + 1.45 * 0.4) * 100) / 100);
});

test("what is added to a change goes back with it, and what somebody else changed in between is theirs", () => {
  const first = { household: normalizeHousehold({ profiles: [{ name: HER }] }), circle: { people: [{ id: "n", name: HER }] } };
  const night = withRecordChange(first, { ...first, household: normalizeHousehold({ ...first.household, chronicle: [{ date: DAY, text: "A night." }] }) }, { id: "night" });
  const other = withRecordChange(night, { ...night, circle: { people: [{ id: "n", name: HER, notes: "his own note" }] } }, { id: "other" });
  const more = withMoreOfChange(first, other, { ...other, circle: { people: other.circle.people.map((one) => ({ ...one, feels: "warm" })) } }, "night");
  assert.deepEqual(more.recordChanges.map((row) => row.id), ["night", "other"]);
  assert.ok(more.recordChanges[0].sections.includes("circle"));
  const undone = undoRecordChange(more, "night");
  assert.deepEqual(undone.undone.sort(), ["night", "other"]);
  assert.equal(undone.world.circle.people[0].feels || "", "");
  assert.equal(undone.world.circle.people[0].notes || "", "");
  assert.equal(undone.world.household.chronicle.length, 0);
  assert.equal(withMoreOfChange(first, undone.world, more, "night"), null);
});
