/*! Open Historia — what a scene comes to, counted as it is told: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/sceneCounted.test.js
// fix/night-counts (24 December 2026, 04:37; BUGS.md B-96), carried over to the rebuilt night. Invented people only, and adults all.
import test from "node:test";
import assert from "node:assert/strict";
import { hisFinishes, newScene, nightByLabel, sceneCounts, sceneNightReport, tookPart, withSceneBeat } from "./scene.js";
import { PLAY_THE_REST, withRestPlayed } from "./restOfNight.js";
import { normalizeHousehold } from "./household.js";
import { tallyOf, withScene } from "./sexRecords.js";
import { nightEnds } from "./sceneNight.js";

const ADA = "Ada Example", BEA = "Bea Example", CAT = "Cat Example", DAY = "2016-02-07";
const bedroom = { labels: "Sex, Cum inside (vaginal)", practices: [{ name: "Bed", label: "Sex" }, { name: "Inside her", label: "Cum inside (vaginal)", finish: true }, { name: "On her back", finish: true }] };
const worldOf = (more = {}) => ({ character: { born: "1980-01-01" }, circle: { people: [ADA, BEA, CAT].map((name, at) => ({ id: `p${at}`, name, born: "1984-03-01", status: "active" })) }, household: normalizeHousehold({ bedroom, ...more }) });
const sceneOf = (names, beats) => beats.reduce((scene, beat) => withSceneBeat(scene, { text: "…", women: names.map((name) => ({ name })), ...beat }), { ...newScene({ with: names, date: DAY, place: "His flat" }), id: "s1" });
const bed = (more = {}) => ({ asked: "Go on", acts: ["Bed"], how: { position: "Bed", closeness: "all", whom: ADA }, ...more });
const says = (response, more = {}) => ({ asked: "x", turn: { kind: "move", response, sexual: false, reason: "", action: "" }, ...more });
const rest = (names, beats, world = worldOf()) => withRestPlayed(world, sceneOf(names, beats), { date: DAY });

test("one who only watched is none of the most women at once, nor of the night in the log", () => {
  const scene = sceneOf([ADA, BEA, CAT], [{}, { acts: ["Bed"], came: ["Him"], women: [{ name: ADA }, { name: BEA }, { name: CAT, part: "watching" }] }]);
  const took = scene.with.filter((name) => tookPart(scene, name));
  assert.deepEqual(tallyOf(scene, { took }).women, { count: 2, with: `${ADA} and ${BEA}` });
  assert.equal(withScene({}, scene, { took }).bests.records.women.count, 2);
  assert.doesNotMatch(sceneNightReport(scene, {}, { date: DAY }), /Cat Example/);
});

test("the rest of the night, played out, is counted as it is told", () => {
  const { scene, how } = rest([ADA, BEA], [{}, bed(), bed({ came: [ADA] })]);
  assert.deepEqual(sceneCounts(scene).came, { [ADA]: 1, [BEA]: 1, Him: 1 });
  assert.equal(how, "The rest plays out: he finishes once (inside her), so does Bea.");
  assert.deepEqual(nightByLabel(scene, worldOf().household), [{ label: "Sex", count: 1 }, { label: "Cum inside (vaginal)", count: 1 }]);
  const one = rest([ADA], [{}, bed()]);
  assert.equal(one.how, "The rest plays out: he finishes once (inside her), and she does too.");
  const ends = nightEnds(worldOf(), one.scene, { date: DAY });
  assert.deepEqual([ends.him.finishes, ends.women[ADA].finishes, ends.women[ADA].fill > 0], [1, 1, true]);
  assert.ok(!one.scene.beats.some((beat) => beat.came.length > 1), "not told as the same moment, so not kept as one");
  // Protection he has on stays on, and where he has finished with her tonight already is where he does again.
  assert.equal(nightEnds(worldOf(), withRestPlayed(worldOf(), { ...sceneOf([ADA], [{}, bed()]), protection: "used" }, { date: DAY }).scene, { date: DAY }).women[ADA].fill, 0);
  const back = rest([ADA], [{}, bed({ came: ["Him"], acts: ["Bed", "On her back"], how: { position: "Bed", whom: ADA, where: "elsewhere" } }), bed()]);
  assert.equal(back.scene.beats.at(-1).how.where, "elsewhere");
  assert.match(back.how, /\(not inside her\)/);
});

test("nothing is made up where nothing was under way, he had just finished, or she had turned it down", () => {
  for (const beats of [[{}], [{}, bed({ came: ["Him"] })], [{}, bed(), says("stops")], [{}, bed(), says("stops"), bed()], [{}, bed(), says("declines")], [{}, bed(), says("rests")], [{}, bed(), says("together")]]) {
    const was = sceneOf([ADA], beats), now = withRestPlayed(worldOf(), was, { date: DAY });
    assert.deepEqual(now.scene.beats, was.beats);
    assert.match(now.how, /nothing more between them/);
  }
});

test("her no wins over the rest of the night: who has had enough, who only watches, and where she won't have it", () => {
  const parts = (bea, cat) => [{ name: ADA, part: "inside" }, { name: BEA, part: bea }, { name: CAT, part: cat }];
  const three = rest([ADA, BEA, CAT], [{}, bed({ women: parts("out", "with") }), bed({ women: parts("out", "watching") })]);
  assert.deepEqual(sceneCounts(three.scene).came, { [ADA]: 1, Him: 1 });
  // The one he was with has stopped: he is not with her for the rest of it.
  const left = rest([ADA, BEA], [{}, bed({ women: [{ name: ADA, part: "out" }, { name: BEA, part: "with" }] })]);
  assert.deepEqual([sceneCounts(left.scene).came[ADA], left.scene.beats.at(-1).how.whom], [undefined, BEA]);
  assert.deepEqual(rest([ADA], [{}, bed({ women: [{ name: ADA, part: "out" }] })]).scene.beats.length, 2);
  const refused = rest([ADA], [{}, bed(), says("declines", { asked: "Finish: Inside her" }), bed()]);
  assert.equal(refused.scene.beats.at(-1).how.where, "elsewhere");
  const limits = rest([ADA], [{}, bed()], worldOf({ profiles: [{ name: ADA, limits: "inside her" }] }));
  assert.equal(limits.scene.beats.at(-1).how.where, "elsewhere");
  assert.equal(hisFinishes(limits.scene), 1);
});

test("what the write-up is told of it is never longer than it was", () => {
  const many = ["Alexandrina", "Bartholomea", "Christabelle", "Dominiquette", "Evangelina", "Florentinia", "Georgianna", "Henriettina"].map((name) => `${name} Example`);
  for (const names of [[ADA], [ADA, BEA], [ADA, BEA, CAT], many]) for (const beats of [[{}], [{}, bed({ how: { position: "Bed", closeness: "all", whom: names[0] } })], [{}, bed({ came: ["Him"] })]]) {
    const { how } = rest(names, beats);
    assert.ok(how.length <= PLAY_THE_REST.length, how);
  }
});
