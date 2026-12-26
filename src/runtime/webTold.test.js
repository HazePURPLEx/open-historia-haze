/*! Open Historia — tests for what the AI is told of the Architect's web © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run the tests: node --test src/runtime/webTold.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { affairsBlock, shadowLedgerBlock } from "./affairs.js";
import { normalizeHousehold } from "./household.js";
import { putOnWeb, warmed, withJob, withLearned, womanOf, womenOf } from "./theWeb.js";
import { fileLedgerReply } from "./warlordsLedger.js";
import { fileWebReply, fileWebSkipLines, herWebText, readWarmer, warmerIn, webBlock } from "./webTold.js";

const DATE = "2016-05-01", d = { date: DATE }, UK = "United Kingdom";
const card = (id, name, more = {}) => ({ id, name, group: "people", born: "1984-05-02", ...more });
const must = (done) => { assert.equal(done.problem, ""); return done.world; };
// The three of the plan's own example: two who are his, and one he is after.
const three = () => {
  let w = {
    person: { name: "Nat Bryce", home: UK, stats: [], values: {} }, character: { born: "1990-01-01" },
    circle: { people: [card("c", "Claire Ashdown"), card("t", "Tessa Reeve"), card("d", "Dana Holt", { partner: "Victor Holt, police commander, married" })] },
    household: normalizeHousehold({
      lovers: [
        { id: "l1", name: "Claire Ashdown", firstNight: "2016-03-01", cheatingOn: "Martin Ashdown", partnerRole: "deputy head of a bank", tie: "married", meets: "Tuesdays, a flat in Pimlico", cover: "her board meeting", voice: "architect", reach: "money" },
        { id: "l2", name: "Tessa Reeve", firstNight: "2016-04-12", cheatingOn: "Paul Reeve", partnerRole: "news editor", tie: "married", meets: "Thursdays, her sister's house", cover: "yoga", voice: "architect", reach: "media" },
        { id: "l3", name: "Joan Ferry", firstNight: "2016-02-02", cheatingOn: "Al Ferry", voice: "paragon" },
      ],
      children: [{ name: "Edward", mother: "Claire Ashdown", born: "2016-01-20", secret: true, raisedBy: "Martin Ashdown", affair: "l1" }],
    }),
  };
  w = must(putOnWeb(w, "Claire Ashdown", { class: "money", level: 3, place: UK }, d)); w = must(withJob(w, "Claire Ashdown", "open", d));
  w = must(putOnWeb(w, "Tessa Reeve", { class: "media", level: 2, place: "London" }, d)); w = must(withJob(w, "Tessa Reeve", "introduce", d));
  w = must(putOnWeb(w, "Dana Holt", { class: "police", level: 2, place: "London" }, d));
  return withLearned(w, "Dana Holt", { missing: "nobody asks what she thinks", likes: "old cars and being teased", alone: "every other weekend" });
};
const names = (w) => womenOf(w).map((one) => one.name);

test("with nobody on the web nothing is told, and his affairs are told as they always were", () => {
  const w = { ...three(), web: undefined };
  assert.equal(webBlock(w, d), ""); assert.equal(herWebText(w, "Dana Holt", d), "");
  assert.equal(affairsBlock(w.household, { ...d, onWeb: names(w) }), affairsBlock(w.household, d));
});
test("each of them once: who she is to him, how it stands and what she does", () => {
  const w = three(), told = webBlock(w, { ...d, skip: true });
  assert.match(told, /- Claire Ashdown, his since 2016-03-01\. Money, national, United Kingdom\. Husband Martin Ashdown, deputy head of a bank, knows nothing\. Tuesdays, a flat in Pimlico; cover: her board meeting\. She opens her door\. Children by him: Edward/);
  assert.match(told, /- Tessa Reeve, his since 2016-04-12\. Media, regional, London\. .*She is introducing him to somebody\./);
  assert.match(told, /- Dana Holt, not his: studied\. Police, regional, London\. With Victor Holt, police commander, married\./);
  assert.doesNotMatch(told, /old cars/, "what he has learned of her is his, and her own chat's");
  const affairs = affairsBlock(w.household, { ...d, onWeb: names(w) });
  assert.doesNotMatch(affairs, /Claire|Tessa/); assert.match(affairs, /Joan Ferry/); assert.equal(shadowLedgerBlock(w.household, { ...d, onWeb: names(w) }), "");
});
test("it is shorter than what it takes the place of, with the skip and with the Advisor", () => {
  const w = three(), only = { ...w, household: { ...w.household, lovers: w.household.lovers.slice(0, 2) } };
  for (const skip of [true, false]) { const was = affairsBlock(only.household, { ...d, skip }).length + shadowLedgerBlock(only.household, { ...d, skip }).length, now = webBlock(only, { ...d, skip }).length; assert.ok(now < was, `${now} of ${was}`); }
});
test("twelve in full and whom he names, and the rest a count", () => {
  let w = { ...three(), web: undefined, circle: { people: Array.from({ length: 40 }, (_, n) => card(`w${n}`, `Woman${n} Hart`)) } };
  for (let n = 0; n < 40; n += 1) w = must(putOnWeb(w, `Woman${n} Hart`, {}, { date: `2016-0${1 + Math.floor(n / 10)}-1${n % 10}` }));
  const told = webBlock(w, { ...d, about: "I call Woman3 Hart tonight" });
  assert.equal(told.split("\n").filter((line) => line.startsWith("- ")).length, 12); assert.match(told, /- Woman3 Hart, not his: picked\./); assert.match(told, /And 28 more\./); assert.ok(told.length < 2000);
});
test("what she pays into an identity of his stays out of a skip", () => {
  const w = three(); w.household = normalizeHousehold({ ...w.household, lovers: w.household.lovers.map((one) => (one.id === "l1" ? { ...one, allowance: 2000, allowanceTo: "Nightshade" } : one)) });
  assert.doesNotMatch(webBlock(w, { ...d, skip: true }), /Nightshade|gives him/i); assert.match(webBlock(w, d), /into Nightshade's account/);
});
test("her own chat has what she misses and the one word, only while he is after her and the gate stands", () => {
  const w = must(warmed(three(), "Dana Holt", "much warmer", d)), told = herWebText(w, "Dana Holt", d);
  assert.match(told, /Missing at home: nobody asks what she thinks\. She likes: old cars and being teased\. Alone: every other weekend\. So far: she likes his company\./); assert.match(told, /\[HER\] warmer: <colder, same, warmer or much warmer>\.$/);
  assert.doesNotMatch(told, /\bweb\b|\bclass\b|regional/i, "she isn't told that he plans it"); assert.ok(told.length < 420, String(told.length));
  assert.equal(herWebText(w, "Claire Ashdown", d), "");
  assert.equal(herWebText({ ...w, circle: { people: w.circle.people.map((one) => ({ ...one, born: "2001-01-01" })) } }, "Dana Holt", d), "");
});
test("one of his who leads a country is told as leading it, first of all, in no more words than her class took", () => {
  const w = three(), led = { ...w, politicalActors: { byPolity: { [UK]: { politicalSystem: "Parliamentary democracy", government: { headOfGovernment: { name: "Claire Ashdown", title: "Prime Minister" } } } } } };
  const was = webBlock(w, d), now = webBlock(led, d), line = now.split("\n")[1];
  assert.match(line, /^- Claire Ashdown, his since 2016-03-01\. Leads United Kingdom\./); assert.doesNotMatch(line, /Money, national/); assert.ok(now.length <= was.length, `${now.length} > ${was.length}`);
  assert.match(webBlock(led, { ...d, most: 1 }), /Leads United Kingdom/, "never one of those who are only a number"); assert.doesNotMatch(was, /Leads /);
  const other = { ...led, politicalActors: { byPolity: { [UK]: { ...led.politicalActors.byPolity[UK], government: { headOfGovernment: { name: "Dana Holt" } } } } } }; assert.doesNotMatch(webBlock(other, d), /Leads /, "one he is only after leads it for herself");
});
test("the word is read off her reply and taken out of it", () => {
  assert.deepEqual(readWarmer("I shouldn't be laughing at that.\n[HER] warmer: much warmer."), { word: "much warmer", reply: "I shouldn't be laughing at that." });
  assert.deepEqual(readWarmer("**[HER]** warmer: <colder>").word, "colder"); assert.equal(readWarmer("[HER] warmer: hers forever").word, ""); assert.equal(readWarmer("No line.").reply, "No line.");
});
test("the Advisor files what he learned of somebody on the web, and nothing that is his to say", () => {
  const w = three(), reply = "Noted.\n[LEDGER] web | name: Dana Holt | wants: to run the place | class: army | level: world | warmth: 90\n[LEDGER] web | name: Nobody Here | likes: tea";
  const first = fileLedgerReply(w, reply, d); assert.match(first.reply, /\[LEDGER\] web/, "the Warlord's Ledger leaves it");
  const done = fileWebReply(first.world, first.reply, d), was = womanOf(w, "Dana Holt"), now = womanOf(done.world, "Dana Holt");
  assert.equal(done.reply, "Noted."); assert.equal(now.learned.wants, "to run the place"); assert.equal(now.learned.likes, was.learned.likes);
  assert.deepEqual([now.class, now.level, now.warmth, now.step], [was.class, was.level, was.warmth, was.step]); assert.equal(womenOf(done.world).length, 3); assert.match(done.notes.join(), /isn't on your web/);
  const none = fileWebReply(w, "Nothing.", d); assert.equal(none.world, w); assert.equal(none.reply, "Nothing.");
});
test("a skip carries on those who are his, and never moves one who isn't", () => {
  const w = three(), done = fileWebSkipLines(w, ["affair update | name: Tessa Reeve | does: rise | why: a job came up", "- affair update | name: Dana Holt | does: open | partner knows: knows", "affair update | name: Claire Ashdown | partner knows: suspects"], d);
  assert.equal(womanOf(done.world, "Tessa Reeve").job, "rise"); assert.deepEqual(womanOf(done.world, "Dana Holt"), womanOf(w, "Dana Holt")); assert.equal(done.world.household.lovers.find((one) => one.id === "l1").partnerKnows, "nothing", "a place to meet and a cover: nobody begins to suspect by himself");
  const found = fileWebSkipLines(w, ["affair update | name: Claire Ashdown | partner knows: knows | why: he came home early"], d); assert.equal(normalizeHousehold(found.world.household).lovers.find((one) => one.id === "l1").partnerKnows, "knows");
  assert.equal(normalizeHousehold(fileWebSkipLines(found.world, ["affair update | name: Claire Ashdown | partner knows: suspects"], d).world.household).lovers.find((one) => one.id === "l1").partnerKnows, "knows"); assert.equal(fileWebSkipLines(w, ["affair update | name: Joan Ferry | does: open"], d).world, w);
});
test("in a form's own list: her word is taken out of it, and the rest stays", () => {
  assert.deepEqual(warmerIn(["[HOUSEHOLD] child add | name: Leo", "[HER] warmer: warmer"]), { word: "warmer", lines: ["[HOUSEHOLD] child add | name: Leo"] }); assert.deepEqual(warmerIn(undefined), { word: "", lines: [] });
  assert.match(herWebText(three(), "Dana Holt", { ...d, list: "records" }), /Then one line in "records": \[HER\] warmer:/);
});
