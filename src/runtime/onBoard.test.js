/*! Open Historia — tests for what those at home know of his web, and husbands © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run the tests: node --test src/runtime/onBoard.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { runDays } from "./countryDays.js";
import { withRecord } from "./household.js";
import { atHome, comeAlong, coveredBy, foundOutBy, homeOne, husbandTold, partnerOnCard, toTell, heardIt, withPart } from "./onBoard.js";
import { undoRecordChange, withRecordChange } from "./recordChanges.js";
import { sceneNightReport } from "./scene.js";
import { withSkipNights } from "./skipNights.js";
import { HIS, INSIDE, putOnWeb, withJob, womanOf } from "./theWeb.js";
import { fileWebSkipLines, herWebText, warmerIn, webBlock } from "./webTold.js";
import { introductionWords, introductionsOf, withIntroduced } from "./webWorks.js";

const DAY = "2016-01-01", UK = "United Kingdom";
const card = (name, more = {}) => ({ id: name.toLowerCase().replace(/ /g, "-"), name, group: "people", born: "1984-05-02", ...more });
const must = (done) => { assert.equal(done.problem, ""); return done.world; };
const lover = (w, name, more = {}) => ({ ...w, household: withRecord(w.household, "lovers", { ...(w.household.lovers || []).find((one) => one.name === name), name, status: "ongoing", firstNight: DAY, ...more }) });
// Mia is his wife, Ava his girlfriend, and Dana, with a husband, works for him in the police.
const start = () => {
  let w = { person: { name: "Nat Bryce", home: UK, stats: [], values: {} }, character: { born: "1990-01-01" }, schedule: { settings: { home: "London" }, entries: [], away: [] }, household: {}, circle: { people: [card("Mia Stone", { where: "London" }), card("Ava Reed"), card("Dana Holt", { partner: "Victor Holt, her husband" }), card("Amy Marsh", { partner: "Paul Marsh, a surgeon" })] } };
  w = { ...w, household: withRecord(withRecord({}, "brides", { name: "Mia Stone", since: DAY }), "girlfriends", { name: "Ava Reed", since: DAY }) };
  return must(withJob(lover(must(putOnWeb(w, "Dana Holt", { class: "police", level: 2, place: "London" }, { date: DAY })), "Dana Holt", { cheatingOn: "Victor Holt" }), "Dana Holt", "open", { date: DAY }));
};
const says = (w, name, word) => heardIt(must(toTell(w, name, { date: DAY })), name, word, { date: DAY });

test("four states, told by him, and how she takes it is her own word", () => {
  const w = start(); assert.deepEqual(atHome(w).map((one) => [one.name, one.how, one.knows]), [["Mia Stone", "wife", ""], ["Ava Reed", "girlfriend", ""]]); assert.equal(herWebText(w, "Mia Stone", { date: DAY }), ""); assert.equal(heardIt(w, "Mia Stone", "on board"), w, "no reply says it while he hasn't told her");
  const telling = must(toTell(w, "Mia Stone", { date: DAY })); assert.match(herWebText(telling, "Mia Stone", { date: DAY, list: "records" }), /in "records": \[HER\] told: <knows, fine with it or on board>/); assert.equal(herWebText(telling, "Ava Reed", { date: DAY }), "");
  const heard = warmerIn(["plan | dinner", "[HER] told: fine with it"]); assert.deepEqual(heard, { word: "", told: "fine with it", lines: ["plan | dinner"] });
  for (const [word, knows, said] of [["knows", "knows", /^She knows of his other women\.$/], ["fine with it", "fine", /fine with it/], ["on board", "board", /on board/]]) { const now = says(w, "Mia Stone", word); assert.equal(homeOne(now, "Mia Stone").knows, knows); assert.match(herWebText(now, "Mia Stone", { date: DAY }), said); assert.equal(homeOne(now, "Mia Stone").telling, ""); }
  const again = says(says(w, "Mia Stone", "knows"), "Mia Stone", "on board"); assert.equal(homeOne(again, "Mia Stone").knows, "board", "he may ask her again"); assert.equal(heardIt(telling, "Mia Stone", "adores it"), telling); assert.match(toTell(w, "Dana Holt").problem, /isn't your wife/);
  assert.match(webBlock(says(w, "Mia Stone", "fine with it"), { date: DAY, skip: true }), /His wife Mia Stone knows of them and is fine with it\./); assert.doesNotMatch(webBlock(w, { date: DAY, skip: true }), /Mia Stone/);
});
test("only one who is on board takes a part, and stops the day she isn't", () => {
  const w = start(); assert.match(withPart(w, "Mia Stone", "cover").problem, /isn't on board/); const on = must(withPart(says(w, "Mia Stone", "on board"), "Mia Stone", "cover", true, { date: DAY })); assert.equal(coveredBy(on).name, "Mia Stone"); assert.equal(coveredBy(says(on, "Mia Stone", "knows")), null); assert.equal(coveredBy(must(withPart(on, "Mia Stone", "cover", false))), null);
  assert.deepEqual(comeAlong(must(withPart(on, "Mia Stone", "together", true, { date: DAY }))).map((one) => one.name), ["Mia Stone"]); assert.match(webBlock(on, { date: DAY }), /His wife Mia Stone is on board: she covers for him\./);
});
test("with her at the table no husband begins to wonder; without her one does", () => {
  const w = start(), line = ["affair update | name: Dana Holt | partner knows: suspects | why: late again"], knows = (now) => fileWebSkipLines(now, line, { date: "2016-02-01" }).world.household.lovers[0].partnerKnows; assert.equal(knows(w), "suspects"); assert.equal(knows(must(withPart(says(w, "Mia Stone", "on board"), "Mia Stone", "cover", true, { date: DAY }))), "nothing");
});
test("she brings him her friends twice a month, and whoever he meets came by her", () => {
  const w = must(withPart(says(start(), "Mia Stone", "on board"), "Mia Stone", "introduce", true, { date: DAY })), one = runDays(w, { from: DAY, to: "2016-01-16" }).world, [brought] = introductionsOf(one); assert.equal(brought.date, "2016-01-16"); assert.equal(brought.her.name, "Mia Stone"); assert.match(introductionWords(one, brought), /Mia Stone knows well and would introduce, nobody famous, London$/);
  const met = must(withIntroduced(one, brought.id, "Amy Marsh", { date: "2016-01-16" })); assert.equal(womanOf(met, "Amy Marsh").by, "mia-stone"); assert.equal(introductionsOf(runDays(met, { from: "2016-01-16", to: "2016-01-31" }).world).length, 1);
});
test("a husband who finds out is a choice, and none of them loses her", () => {
  const caught = lover(start(), "Dana Holt", { partnerKnows: "knows", cheatingOn: "Victor Holt", status: "found out" }); assert.equal(foundOutBy(caught, "Dana Holt"), "Victor Holt"); assert.equal(womanOf(caught, "Dana Holt").step, INSIDE); assert.equal(foundOutBy(start(), "Dana Holt"), "");
  const lives = must(husbandTold(caught, "Dana Holt", "lives", { date: DAY })); assert.equal(foundOutBy(lives, "Dana Holt"), ""); assert.deepEqual([lives.household.lovers[0].status, lives.household.lovers[0].partnerKnows], ["ongoing", "knows"]);
  const careful = must(husbandTold(caught, "Dana Holt", "careful", { date: DAY })); assert.equal(careful.household.lovers[0].partnerKnows, "suspects"); assert.equal(foundOutBy(careful, "Dana Holt"), "");
  const left = must(husbandTold(caught, "Dana Holt", "leaves", { date: DAY })), her = womanOf(left, "Dana Holt"); assert.deepEqual([left.household.lovers[0].cheatingOn, her.card.partner, her.card.deeds.at(-1).text], ["", "", "Left Victor Holt"]); for (const now of [lives, careful, left]) assert.ok(womanOf(now, "Dana Holt").step >= HIS);
  assert.match(husbandTold(start(), "Dana Holt", "leaves").problem, /nothing to settle/);
});
test("a first night is filed with the husband her card has, never as single", () => {
  const w = start(); assert.deepEqual(partnerOnCard(w, "Amy Marsh", "Nat Bryce"), { cheatingOn: "Paul Marsh", partnerRole: "a surgeon" }); assert.equal(partnerOnCard({ circle: { people: [card("Zoe Vale", { partner: "Nat Bryce, her boyfriend" })] } }, "Zoe Vale", "Nat Bryce"), null); assert.equal(partnerOnCard({ circle: { people: [card("Zoe Vale", { partner: "nobody" })] } }, "Zoe Vale"), null);
  const night = withSkipNights(w, ["night | with: Amy Marsh | dates: 2016-01-09"], { from: DAY, to: "2016-01-10" }).world.household.lovers.find((one) => one.name === "Amy Marsh"); assert.equal(night.cheatingOn, "Paul Marsh");
  assert.equal(sceneNightReport(null, w.household, { date: DAY, partnerOf: () => null }), "");
});
test("an Undo takes back what she said", () => {
  const before = { ...must(toTell(start(), "Mia Stone", { date: DAY })), recordChanges: [] }, after = heardIt(before, "Mia Stone", "on board", { date: DAY }), kept = withRecordChange(before, after, { id: "one", date: DAY, player: "Nat Bryce" }); assert.deepEqual(kept.recordChanges[0].notes, ["Mia Stone is on board"]); assert.equal(homeOne(undoRecordChange(kept, "one").world, "Mia Stone").knows, "");
});
