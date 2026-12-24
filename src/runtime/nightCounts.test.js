/*! Open Historia — every count of a night, each way one is told: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/nightCounts.test.js
// A night filed as the game files it (Game/AI/gameplay.js endScene, householdFiling.js), and the same number read on every page that has it:
// her line in the log, her card, the affair's card, his book, the Bedroom's summary, his stage and what the AI is told. Invented people only.
// docs/integration/night-counts/README.md.
import test from "node:test";
import assert from "node:assert/strict";
import { prepareHouseholdFiling } from "../Game/AI/householdFiling.js";
import { affairsOf } from "./affairs.js";
import { boastsOf } from "./dicksBook.js";
import { HOUSEHOLD_MOST, actTotals, applyOps, bedroomSummary, hisTimes, nightsCount, normalizeHousehold, personLines, personOf, settleArrangements, stageOf, togetherWith } from "./household.js";
import { undoRecordChange, withRecordChange } from "./recordChanges.js";
import { PLAY_THE_REST, hisFinishes, newScene, sceneHappened, sceneNightReport, tookPart, withRestPlayed, withSceneBeat } from "./scene.js";
import { tallyOf } from "./sexRecords.js";
import { withSkipNights } from "./skipNights.js";

const ADA = "Ada Example", BEA = "Bea Example", CAT = "Cat Example";
const life = (household = {}) => ({
  character: { name: "Rowan Marsh", born: "1990-01-01" }, circle: { people: [ADA, BEA, CAT].map((name, at) => ({ id: `p${at}`, name, group: "people", stage: "met", status: "active", born: "1991-04-01" })) },
  household: normalizeHousehold({ contacts: [ADA, BEA, CAT].map((name) => ({ name, met: "the lake" })), settings: { tiers: "One 0 x3, Two 5", tiersBy: "scenes", samePartner: 0.5 }, bedroom: { labels: "Kisses, Bed, Finish", voices: [{ name: "Him", when: "always" }], practices: [{ name: "Kiss", label: "Kisses" }, { name: "Bed", label: "Bed" }, { name: "Sofa", label: "Bed" }, { name: "The end", counts: "finish", finish: true, label: "Finish" }] }, log: { columns: ["kisses", "bed", "finish", "orgasm"] }, ...household }),
});
const game = (date) => ({ gameDate: date, round: 1, country: "P1" });
const said = async (world, text, date) => (await prepareHouseholdFiling(text, { advisor: true }, game(date)))(world).world;
const ONE = [{}, { acts: ["Kiss"] }, { acts: ["Bed"], came: [ADA] }, { acts: ["Sofa"] }, { acts: ["The end"], came: ["Him"] }];
const sceneOf = (names, date, beats, id = `scene-${date}`) => beats.reduce((scene, beat) => withSceneBeat(scene, { text: "…", ...beat }), { ...newScene({ with: names, date, place: "His flat" }), id });
const ended = async (world, scene, extra = "") => {
  const report = [sceneNightReport(scene, world.household, { date: scene.started, chronicle: "They stayed in." }), extra].filter(Boolean).join("\n\n");
  const done = (await prepareHouseholdFiling(report, { advisor: true, sceneId: scene.id, sceneParticipants: sceneHappened(scene) ? scene.with.filter((name) => tookPart(scene, name)) : [], sceneFinishes: hisFinishes(scene) }, game(scene.started)))(world);
  return withRecordChange(world, done.world, { id: `scene-end:${scene.id}`, source: "Scene", date: scene.started, round: 1, player: "P1", messageId: scene.id });
};
// The same night on every page: how many nights she has had, everywhere it is said.
const everywhere = (world, name) => {
  const h = normalizeHousehold(world.household), row = h.log.rows.find((one) => one.name === name), told = personLines(h, personOf(h, name)).find((line) => line.startsWith("Nights with him"));
  return { log: row?.times || 0, card: togetherWith(h, name)?.nights || 0, affair: affairsOf(h).find((one) => one.lover.name === name)?.times || 0, told: Number(told?.match(/: (\d+)/)?.[1] || 0), last: row?.lastNight || "" };
};
const nights = (n, last) => ({ log: n, card: n, affair: n, told: n, last });

test("a scene played and ended is one night of hers on every page, however often its end is filed", async () => {
  const scene = sceneOf([ADA], "2016-02-06", ONE), one = await ended(life(), scene);
  assert.deepEqual(everywhere(one, ADA), nights(1, "2016-02-06"));
  assert.deepEqual(normalizeHousehold(one.household).log.rows[0].counts, { kisses: 1, bed: 1, finish: 1, orgasm: 1 });
  const book = boastsOf(one.household); assert.deepEqual([book.women, book.nights, book.times, book.his, book.orgasms, book.regular.nights], [1, 1, 1, 1, 1, 1]);
  assert.deepEqual([bedroomSummary(one.household).nights, stageOf(one.household).count], [1, 1]);
  assert.deepEqual((await ended(one, scene)).household, one.household);
  assert.deepEqual(everywhere(undoRecordChange(one, "scene-end:scene-2016-02-06").world, ADA), nights(0, ""), "undone, nothing of it is left");
});

test("two scenes with her on one day are two, alike or not", async () => {
  const twice = await ended(await ended(life(), sceneOf([ADA], "2016-02-06", ONE, "a")), sceneOf([ADA], "2016-02-06", ONE, "b"));
  assert.deepEqual(everywhere(twice, ADA), nights(2, "2016-02-06"));
  assert.deepEqual([nightsCount(normalizeHousehold(twice.household)), boastsOf(twice.household).regular.nights, stageOf(twice.household).count], [2, 2, 1.5]);
});

test("a night with two is one night of his and one of each of theirs, and what was done is counted once", async () => {
  const both = [{}, { acts: ["Kiss"] }, { acts: ["Bed"], came: [ADA] }, { acts: ["Bed"], came: [ADA] }, { acts: ["The end"], came: ["Him", BEA] }];
  const one = await ended(life(), sceneOf([ADA, BEA], "2016-02-07", both));
  for (const name of [ADA, BEA]) assert.deepEqual(everywhere(one, name), nights(1, "2016-02-07"), name);
  const book = boastsOf(one.household); assert.deepEqual([book.women, book.nights, book.his, book.orgasms, book.regular.nights], [2, 1, 1, 3, 1]);
  const { orgasm, ...done } = actTotals(one.household); assert.deepEqual([Object.values(done), orgasm], [[1, 1, 1], 3]); assert.equal(bedroomSummary(one.household).mostOften.count, 1, "her peaks are nothing done, and a kiss for two is one");
  const again = await ended(one, sceneOf([ADA, BEA], "2016-02-07", both, "second")); assert.deepEqual([nightsCount(normalizeHousehold(again.household)), bedroomSummary(again.household).mostOften.count, everywhere(again, BEA).card], [2, 2, 2]);
  // Told in a reply, with no scene: the same.
  const told = await said(life(), `[NIGHT REPORT] 2016-02-07 | The lake\n${ADA}: lover | single\nActs: bed 1, orgasm 2\n${BEA}: lover | single\nActs: bed 1, orgasm 1`, "2016-02-08");
  assert.deepEqual([nightsCount(told.household), everywhere(told, ADA).card], [1, 1]); // (His stage goes by what it always went by: nightsCounted.test.js.)
});

test("one who only watched has no night, and is none of the most women at once", async () => {
  const scene = sceneOf([ADA, BEA, CAT], "2016-02-07", [{}, { acts: ["Bed"], came: ["Him"], women: [{ name: ADA }, { name: BEA }, { name: CAT, part: "watching" }] }]), one = await ended(life(), scene);
  assert.deepEqual([everywhere(one, CAT).log, everywhere(one, ADA).log], [0, 1]);
  assert.deepEqual(tallyOf(scene, { took: scene.with.filter((name) => tookPart(scene, name)) }).women, { count: 2, with: `${ADA} and ${BEA}` });
});

test("the same night told again by the Advisor, before the scene or after it, is that night", async () => {
  const scene = sceneOf([ADA], "2016-01-20", ONE), one = await ended(life(), scene), line = `[HOUSEHOLD] night add | name: ${ADA} | date: 2016-01-20 | bed: 1`;
  const report = (where, acts) => `[NIGHT REPORT] 2016-01-20 | ${where}\n${ADA}: lover | single\nActs: ${acts}`;
  for (const text of [line, report("His flat", "Kisses 1, Bed 1, Finish 1"), report("his place in Leeds", "Kisses 4, Bed 3")]) assert.deepEqual((await said(one, text, "2016-01-21")).household.log, one.household.log, text);
  assert.deepEqual((await ended(await said(life(), line, "2016-01-20"), scene)).household.log.rows, one.household.log.rows, "its line first");
  // One he logged by hand stays his own, and so does a night of her own chat.
  const byHand = applyOps(life().household, [{ kind: "night", op: "add", fields: { name: ADA, date: "2016-01-20", __byHand: true } }], { date: "2016-01-20" }).household;
  assert.equal(everywhere(await ended({ ...life(), household: byHand }, scene), ADA).card, 2);
  const herChat = (await prepareHouseholdFiling(report("Hers", "Bed 1"), { speaker: ADA }, game("2016-01-20")))(one).world; assert.equal(everywhere(herChat, ADA).card, 2);
});

test("a night told by a skip is one, and the fuller word on it takes its place", async () => {
  const period = { from: "2016-02-01", to: "2016-03-01" }, begun = await ended(life(), sceneOf([ADA], "2016-01-20", ONE));
  const skipped = withSkipNights(begun, [`night | with: ${ADA} | dates: 2016-02-09, 2016-02-16`], period).world;
  assert.deepEqual(everywhere(skipped, ADA), nights(3, "2016-02-16")); assert.equal(stageOf(skipped.household).count, 1);
  const fuller = await said(skipped, `[HOUSEHOLD] night add | name: ${ADA} | date: 2016-02-09 | bed: 1`, "2016-03-01"); assert.deepEqual(everywhere(fuller, ADA), nights(3, "2016-02-16"));
  assert.equal(withSkipNights(fuller, [`night | with: ${ADA} | dates: 2016-02-09`], period).nights.length, 0);
});

test("a night a skip tells of one of them alone is hers, whoever she once shared another with", () => {
  const before = life({ log: { columns: [], rows: [ADA, BEA].map((name) => ({ name, times: 1, counts: {}, lastNight: "2016-01-02" })), nights: [{ name: ADA, date: "2016-01-02", with: [BEA] }, { name: BEA, date: "2016-01-02", with: [ADA] }] } });
  assert.deepEqual(withSkipNights(before, [`night | with: ${ADA} | dates: 2016-02-09`], { from: "2016-02-01", to: "2016-03-01" }).nights, [{ name: ADA, date: "2016-02-09" }]);
});

test("a line that names who else was there is a night of each of them, said once or twice", async () => {
  const one = await said(life(), `[HOUSEHOLD] night add | name: ${BEA} | with: ${CAT} | date: 2016-02-05 | bed: 1`, "2016-02-05");
  for (const name of [BEA, CAT]) assert.deepEqual(everywhere(one, name), nights(1, "2016-02-05"), name);
  assert.equal(nightsCount(normalizeHousehold(one.household)), 1);
  for (const more of [` | with: ${BEA}`, ""]) assert.equal(everywhere(await said(one, `[HOUSEHOLD] night add | name: ${CAT}${more} | date: 2016-02-05 | bed: 1`, "2016-02-05"), CAT).card, 1);
});

test("a night taken out takes all it brought", async () => {
  const before = await ended(life(), sceneOf([ADA], "2016-01-20", ONE));
  const more = await said(before, `[HOUSEHOLD] night add | name: ${ADA} | date: 2016-02-05 | times: 3 | bed: 2`, "2016-02-05");
  assert.deepEqual([everywhere(more, ADA).log, everywhere(more, ADA).card, everywhere(more, ADA).told, more.household.log.rows[0].counts.bed], [4, 2, 2, 3]);
  const less = await said(more, `[HOUSEHOLD] night remove | name: ${ADA} | date: 2016-02-05`, "2016-02-06"); assert.deepEqual(less.household.log, before.household.log);
  const alone = await said(await said(life(), `[HOUSEHOLD] night add | name: ${BEA} | date: 2016-02-05 | times: 2 | bed: 1`, "2016-02-05"), `[HOUSEHOLD] night remove | name: ${BEA} | date: 2016-02-05`, "2016-02-05");
  assert.deepEqual([alone.household.log.rows, alone.household.lovers, boastsOf(alone.household).women], [[], [], 0], "no ghost of her");
});

test("her first night is the earliest she has had, whichever was filed first", async () => {
  const late = await ended(await ended(life(), sceneOf([ADA], "2016-01-12", ONE)), sceneOf([ADA], "2016-01-05", ONE));
  assert.deepEqual([togetherWith(late.household, ADA).first, togetherWith(late.household, ADA).last], ["2016-01-05", "2016-01-12"]);
  assert.equal(togetherWith((await said(late, `[HOUSEHOLD] night remove | name: ${ADA} | date: 2016-01-05`, "2016-01-13")).household, ADA).first, "2016-01-12");
});

test("a daily arrangement is a night a day, however the days are cut, and a long skip with many never drops a scene he played", async () => {
  const names = Array.from({ length: 12 }, (_, at) => `Woman Number${String.fromCharCode(65 + at)}`), begun = await ended(life(), sceneOf([ADA], "2016-01-10", ONE));
  const daily = (who, acts = "bed 2, times 2") => normalizeHousehold({ ...begun.household, arrangements: [{ with: who, every: "daily", acts, active: true }] });
  const ten = settleArrangements(daily(ADA), "2016-01-11", "2016-01-21").household; assert.deepEqual([togetherWith(ten, ADA).nights, ten.log.rows[0].times, ten.log.rows[0].counts.bed, ten.log.columns.includes("times")], [11, 21, 21, false]);
  assert.deepEqual(settleArrangements(settleArrangements(daily(ADA), "2016-01-11", "2016-01-15").household, "2016-01-15", "2016-01-21").household.log, ten.log);
  const year = settleArrangements(daily(names.join(", "), "bed 1"), "2016-01-11", "2016-08-11").household, each = diffDays("2016-01-11", "2016-08-11");
  assert.ok(each * names.length > HOUSEHOLD_MOST.nights); assert.equal(year.log.nights.length, HOUSEHOLD_MOST.nights);
  assert.equal(nightsCount(year), 1 + each, "one a day of his, however many share it"); for (const name of [names[0], names.at(-1)]) assert.equal(togetherWith(year, name).nights, each);
  assert.equal(stageOf(year).count, 1, "the scene he played is still there");
});
const diffDays = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 864e5);

test("the rest of the night, played out, is counted as it is told", async () => {
  const going = sceneOf([ADA, BEA], "2016-02-07", [{}, { acts: ["Kiss"] }, { acts: ["Bed"], came: [ADA] }]), { scene, how } = withRestPlayed(going, life().household);
  assert.deepEqual(scene.beats.at(-1).came, [ADA, "Him", BEA]); assert.match(how, /He finishes once, and so does Bea Example\.$/);
  const one = await ended(life(), scene); assert.deepEqual([hisTimes(one.household), boastsOf(one.household).orgasms, everywhere(one, BEA).card], [1, 2, 1]);
  const left = (beats) => { const was = sceneOf([ADA], "2016-02-07", beats), now = withRestPlayed(was, life().household); assert.deepEqual(now.scene.beats, was.beats); assert.equal(now.how, PLAY_THE_REST); };
  left([{}]); left(ONE); left([{}, { acts: ["Bed"] }, { turn: { response: "stops" } }]); left([{}, { came: ["Him"] }, { came: ["Him"] }, { acts: ["Bed"], came: ["Him"] }]);
});
