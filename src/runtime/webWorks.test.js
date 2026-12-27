/*! Open Historia — tests for what those of his web do for him © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run the tests: node --test src/runtime/webWorks.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { runDays } from "./countryDays.js";
import { addGameDays, diffGameDays } from "./gameDates.js";
import { withRecord } from "./household.js";
import { undoRecordChange, withRecordChange } from "./recordChanges.js";
import { NATIONAL, REGIONAL, WORLD, doorAt, introducedBy, putOnWeb, withJob, womanOf, womenOf } from "./theWeb.js";
import { waitingFor } from "./waiting.js";
import { fileWebSkipLines, webBlock } from "./webTold.js";
import { introducedAs, foundOut, headOf, introductionWords, introductionsOf, metBy, notNow, risesIn, withHead, withIntroduced } from "./webWorks.js";

const DAY = "2016-01-01", UK = "United Kingdom", LONDON = `${UK}|London`;
const card = (name, more = {}) => ({ id: name.toLowerCase().replace(/ /g, "-"), name, group: "people", born: "1984-05-02", ...more });
const world = (names) => ({ person: { name: "Nat Bryce", home: UK, stats: [], values: {} }, character: { born: "1990-01-01" }, household: {}, circle: { people: names.map((name) => card(name)) } });
const must = (done) => { assert.equal(done.problem, ""); return done.world; };
const put = (w, name, kind = "police", level = REGIONAL, place = "London") => must(putOnWeb(w, name, { class: kind, level, place }, { date: DAY }));
const his = (w, name, job, more = {}, ...what) => { const on = womanOf(w, name) ? w : put(w, name, ...what); return must(withJob({ ...on, household: withRecord(on.household, "lovers", { name, status: "ongoing", firstNight: DAY }) }, name, job, { date: DAY, ...more })); };
const run = (w, from, to, given = {}) => runDays(w, { from, to, given });
const cut = (w, from, to, step) => { let now = w; const events = []; for (let at = from; diffGameDays(at, to) > 0;) { const next = [addGameDays(at, step), to].sort()[0], done = run(now, at, next); now = done.world; events.push(...done.events); at = next; } return { world: now, events }; };
const titles = (done) => done.events.filter((one) => one.web).map((one) => `${one.date} ${one.title}`);

test("one skip of a season and ninety of a day come to the same", () => {
  let w = world(["Dana Holt", "Tessa Reeve", "Claire Ashdown", "Ines Vale", "Ruth Lane", "Amy Marsh"]); w = put(w, "Amy Marsh", "law");
  w = his(w, "Dana Holt", "introduce"); w = his(w, "Tessa Reeve", "rise", {}, "media"); w = his(w, "Claire Ashdown", "watch", { watches: "Amy Marsh" }, "money"); w = his(w, "Ines Vale", "open", {}, "business"); w = his(w, "Ruth Lane", "introduce", { brings: "up" }, "fame"); w = must(withHead(w, "Ines Vale"));
  const to = addGameDays(DAY, 90), whole = run(w, DAY, to); for (const step of [1, 7, 30]) { const parts = cut(w, DAY, to, step); assert.deepEqual(parts.world.web, whole.world.web, `cut in ${step}`); assert.deepEqual(titles(parts), titles(whole)); }
  assert.ok(titles(whole).length > 0); assert.equal(womanOf(whole.world, "Amy Marsh").warmth, 0, "nobody who isn't his is moved"); assert.equal(womanOf(whole.world, "Amy Marsh").step, 1);
});
test("a year moves nobody who isn't his, and nothing happens with nobody at work", () => {
  const w = put(put(world(["Dana Holt", "Amy Marsh"]), "Dana Holt"), "Amy Marsh"), year = run(w, DAY, "2017-01-01"); assert.deepEqual(year.world.web, w.web); assert.deepEqual(titles(year), []); assert.equal(run(world([]), DAY, "2016-06-01").world.web, undefined);
});
test("she introduces one a month, two a month wait for him at most in all, and whoever he meets is on the web by her", () => {
  const w = his(world(["Dana Holt", "Amy Marsh"]), "Dana Holt", "introduce", { brings: "up" }), done = run(w, DAY, "2016-02-15"); assert.deepEqual(titles(done), ["2016-01-31 Dana Holt knows somebody"]); const [one] = introductionsOf(done.world);
  assert.equal(waitingFor(done.world, { date: "2016-02-15" }).length, 1); assert.match(introductionWords(done.world, one), /^A grown woman Dana Holt knows well and would introduce, in police, national level, London$/);
  assert.equal(introductionsOf(run(done.world, "2016-02-15", "2016-07-01").world).length, 1, "she brings no other while he hasn't answered");
  const met = metBy(done.world, one.id, "Amy Marsh", { class: "law", level: NATIONAL, place: UK }, { date: "2016-02-15" }); assert.equal(met.problem, ""); assert.deepEqual(introducedBy(met.world, "dana-holt").map((her) => [her.name, her.step]), [["Amy Marsh", 1]]); assert.equal(introductionsOf(met.world).length, 0);
  assert.equal(introductionsOf(run(met.world, "2016-02-15", "2016-03-02").world).length, 1, "and then another, a month after the last"); const no = notNow(done.world, one.id); assert.equal(introductionsOf(run(no, "2016-02-15", "2016-02-20").world).length, 0);
  let many = world(["A One", "B Two", "C Three", "D Four"]); for (const name of ["A One", "B Two", "C Three", "D Four"]) many = his(many, name, "introduce"); const all = run(many, DAY, "2016-02-20").world; assert.equal(introductionsOf(all).length, 2); assert.equal(introductionsOf(run(all, "2016-02-20", "2016-03-05").world).length, 4, "the other two when there is room");
});
test("she rises in a season, a month sooner for each other door he has open there, then the next, and at the top she opens her door", () => {
  const alone = his(world(["Dana Holt", "Tessa Reeve", "Claire Ashdown"]), "Dana Holt", "rise"); assert.equal(risesIn(alone, "Dana Holt"), 90); assert.equal(womanOf(run(alone, DAY, addGameDays(DAY, 89)).world, "Dana Holt").level, REGIONAL); assert.equal(womanOf(run(alone, DAY, addGameDays(DAY, 90)).world, "Dana Holt").level, NATIONAL);
  const helped = his(his(alone, "Tessa Reeve", "open", {}, "media"), "Claire Ashdown", "open", {}, "money", NATIONAL, UK); assert.equal(risesIn(helped, "Dana Holt"), 30); assert.equal(risesIn(his(alone, "Tessa Reeve", "open", {}, "media", REGIONAL, "Leeds"), "Dana Holt"), 90, "a door elsewhere is no help");
  const top = run(alone, DAY, "2016-12-31").world; assert.deepEqual([womanOf(top, "Dana Holt").level, womanOf(top, "Dana Holt").job], [WORLD, "open"]); assert.equal(doorAt(top, "police", { country: "France" }).level, WORLD);
  assert.match(withJob(top, "Dana Holt", "rise", { date: DAY }).problem, /nothing above/); const plain = his(world(["Amy Marsh"]), "Amy Marsh", "open", {}, "", 0, ""); assert.match(withJob(plain, "Amy Marsh", "rise", { date: DAY }).problem, /help her up into/);
});
test("with more doors open there she still takes a month a level, one after the other", () => {
  let w = world(["Dana Holt", "Tessa Reeve", "Claire Ashdown", "Ines Vale", "Ruth Lane", "Amy Marsh"]); w = his(w, "Dana Holt", "rise");
  for (const [name, kind] of [["Tessa Reeve", "media"], ["Claire Ashdown", "money"], ["Ines Vale", "business"], ["Ruth Lane", "fame"]]) w = his(w, name, "open", {}, kind, NATIONAL, UK);
  assert.equal(risesIn(w, "Dana Holt"), 30); const after = (days) => womanOf(run(w, DAY, addGameDays(DAY, days)).world, "Dana Holt").level;
  assert.deepEqual([1, 29, 30, 59, 60].map(after), [REGIONAL, REGIONAL, NATIONAL, NATIONAL, WORLD]);
  // (And one who is nobody special: a month to a place of her own, not a day.)
  const up = his(w, "Amy Marsh", "rise", { into: "law", how: "I pay for her course" }, "", 0, "Hackney"), plain = (days) => womanOf(run(up, DAY, addGameDays(DAY, days)).world, "Amy Marsh").level; assert.deepEqual([29, 30, 59, 60].map(plain), [0, 1, 1, 2]);
});
test("one who watches finds out a thing a month, and the AI gives the words with its next answer", () => {
  const w = his(put(world(["Dana Holt", "Amy Marsh"]), "Amy Marsh", "law"), "Dana Holt", "watch", { watches: "Amy Marsh" }), done = run(w, DAY, "2016-02-01").world; assert.deepEqual(foundOut(done).map((one) => [one.by.name, one.of.name, one.key]), [["Dana Holt", "Amy Marsh", "missing"]]);
  const told = webBlock(done, { date: "2016-02-01", skip: true }); assert.match(told, /Found out for him: what Amy Marsh is missing at home\. .*web \| name: Amy Marsh \| missing: </); assert.match(webBlock(done, { date: "2016-02-01" }), /\[LEDGER\] web \| name: Amy Marsh \| missing/); assert.doesNotMatch(webBlock(w, { date: DAY, skip: true }), /Found out/);
  const filed = fileWebSkipLines(done, ["web | name: Amy Marsh | missing: nobody at home listens | likes: opera"], { date: "2016-02-02" }); assert.deepEqual(womanOf(filed.world, "Amy Marsh").learned, { missing: "nobody at home listens" }, "only what was found out"); assert.equal(womanOf(filed.world, "Amy Marsh").warmth, 0); assert.deepEqual(foundOut(filed.world), []);
  assert.deepEqual(foundOut(run(filed.world, "2016-02-01", "2016-06-01").world).map((one) => one.key), ["wants", "likes", "alone"], "till there is nothing left to find");
});
test("one who watches nobody tells him what is coming: a husband who has begun to wonder, once", () => {
  const w = his(world(["Dana Holt"]), "Dana Holt", "watch"), wonders = { ...w, household: withRecord(w.household, "lovers", { ...w.household.lovers[0], cheatingOn: "Victor Holt", partnerKnows: "suspects" }) }, done = run(wonders, DAY, "2016-02-01"); assert.match(done.events.find((one) => one.web).description, /Victor Holt has begun to wonder about Dana Holt/);
  assert.deepEqual(run(done.world, "2016-02-01", "2016-04-15").events.filter((one) => /wonder/.test(one.description)), []);
});
test("the head of a region speaks for the rest once a month, with three of them at work there", () => {
  let w = his(his(world(["Dana Holt", "Tessa Reeve", "Claire Ashdown"]), "Dana Holt", "open"), "Tessa Reeve", "introduce", {}, "media"); assert.match(withHead(w, "Dana Holt").problem, /3 women/); w = must(withHead(his(w, "Claire Ashdown", "introduce", {}, "money"), "Dana Holt")); assert.equal(headOf(w, LONDON).name, "Dana Holt");
  const done = run(w, DAY, "2016-02-10"), [one, ...more] = done.events.filter((each) => each.web); assert.deepEqual([one.date, one.title, more.length], ["2016-02-01", "Dana Holt's word from London", 0]); assert.match(one.description, /Claire Ashdown knows somebody.*Tessa Reeve knows somebody/); assert.equal(introductionsOf(done.world).length, 2, "they wait for him all the same");
  assert.equal(headOf(must(withJob(w, "Tessa Reeve", "")), LONDON), null);
});
test("what a skip's story was told stands when the turn is saved, whatever else came of it; and nobody knows of it", () => {
  const w = his(his(world(["Dana Holt", "Tessa Reeve"]), "Dana Holt", "introduce"), "Tessa Reeve", "rise", {}, "media"), first = run(w, DAY, "2016-04-05"), changed = must(withJob(w, "Tessa Reeve", "open", { date: "2016-04-05" }));
  const saved = run(changed, DAY, "2016-04-05", { web: first.web }).world; assert.equal(introductionsOf(saved)[0].id, introductionsOf(first.world)[0].id); assert.equal(womanOf(saved, "Tessa Reeve").level, NATIONAL); assert.equal(womanOf(saved, "Tessa Reeve").job, "open"); assert.deepEqual(run(w, DAY, "2016-04-05", { web: [] }).world.web, w.web);
  for (const event of first.events.filter((one) => one.web)) assert.equal(event.knownBy.length, 1);
});
test("whom one brings is told, and an Undo takes it back", () => {
  const before = { ...his(world(["Dana Holt"]), "Dana Holt", "introduce"), recordChanges: [] }, after = run(before, DAY, "2016-02-01").world, kept = withRecordChange(before, after, { id: "one", date: "2016-02-01", player: "Nat Bryce" }); assert.deepEqual(kept.recordChanges[0].notes, ["Dana Holt has somebody for you to meet"]);
  assert.equal(introductionsOf(undoRecordChange(kept, "one").world).length, 0); assert.equal(womenOf(kept).length, 1);
});
test("whoever his AI made up for it has a card, met through her, and he classes her himself; somebody real is refused", () => {
  const card = (name) => ({ id: name.toLowerCase().replace(/ /g, "-"), name, group: "people", born: "1984-05-02" }), when = { date: "2016-05-01" };
  const base = { person: { name: "Nat Bryce", home: "United Kingdom" }, character: { born: "1990-01-01" }, household: { lovers: [{ id: "l", name: "Dana Holt", status: "ongoing" }] }, circle: { people: [card("Dana Holt")] }, web: { women: [{ id: "dana-holt", name: "Dana Holt", class: "police", level: 1, job: "introduce", jobSince: "2016-03-01" }], brought: [{ id: "b1", by: "dana-holt", date: "2016-04-01", way: "up" }] }, foundPeople: [{ id: "f1", name: "Ivy Marl", born: "1981-01-01", job: "chief inspector", place: "London", known: "Runs half of Hackney" }, { id: "f2", name: "Real Person", born: "1960-01-01", real: true }] };
  const done = withIntroduced(base, "b1", "Ivy Marl", when); assert.equal(done.problem, ""); const her = womanOf(done.world, "Ivy Marl");
  assert.deepEqual([her.card.role, her.card.met, her.class, her.level, her.by, her.step], ["chief inspector", "Dana Holt introduced you", "", 0, "dana-holt", 1]); assert.deepEqual(introductionsOf(done.world), []);
  const real = withIntroduced(base, "b1", "Real Person", when); assert.match(real.problem, /can't be on your web/); assert.equal(real.world, base); assert.equal(withIntroduced(base, "b1", "Nobody Known", when).world, base);
});
test("one who is nobody special is helped up into a class in a season, by a way of his own words, and goes on from there", () => {
  const w = his(world(["Ruby Lane", "Dana Holt"]), "Ruby Lane", "open", {}, "", 0, "Hackney"); assert.match(withJob(w, "Ruby Lane", "rise", { date: DAY }).problem, /help her up into/); assert.match(withJob(his(world(["Ruby Lane"]), "Ruby Lane", "open", {}, "", 0, "France"), "Ruby Lane", "rise", { date: DAY, into: "law" }).problem, /town or borough/);
  const up = must(withJob(w, "Ruby Lane", "rise", { date: DAY, into: "law", how: "I pay for her course" })), told = webBlock(up, { date: DAY, skip: true }); assert.match(told, /She is on her way into law: I pay for her course\./); assert.doesNotMatch(told.split("\n").find((line) => line.startsWith("- Ruby Lane")), /nobody|nothing special|barmaid|only a|just a/i);
  assert.equal(womanOf(run(up, DAY, addGameDays(DAY, 89)).world, "Ruby Lane").class, ""); const there = run(up, DAY, addGameDays(DAY, 90)), her = womanOf(there.world, "Ruby Lane"); assert.deepEqual([her.class, her.level, her.job], ["law", 1, "rise"]); assert.match(there.events.find((one) => one.web).description, /place of her own now, in law, in London/);
  assert.equal(womanOf(run(there.world, addGameDays(DAY, 90), addGameDays(DAY, 180)).world, "Ruby Lane").level, REGIONAL); assert.equal(doorAt(must(withJob(there.world, "Ruby Lane", "open", { date: DAY })), "law", { area: her.place.area }).level, 1);
  const brings = run(must(withJob(w, "Ruby Lane", "introduce", { date: DAY })), DAY, "2016-02-01").world; assert.match(introductionWords(brings, introductionsOf(brings)[0]), /^A grown woman Ruby Lane knows well and would introduce, London$/);
});
test("over a border: she brings him to somebody in another country, where he says, and it stays so till he says her own", () => {
  const w = his(world(["Dana Holt"]), "Dana Holt", "open", {}, "police", REGIONAL, "London"); assert.match(withJob(w, "Dana Holt", "introduce", { date: DAY, abroad: "Atlantis" }).problem, /no country called Atlantis/);
  const over = must(withJob(w, "Dana Holt", "introduce", { date: DAY, abroad: "France" })), after = run(over, DAY, addGameDays(DAY, 31)), [one] = introductionsOf(after.world);
  assert.match(after.events.find((event) => event.web).description, /in police, France\./); assert.deepEqual([introducedAs(after.world, one).place.country, introducedAs(after.world, one).class], ["France", "police"]); assert.match(introductionWords(after.world, one), /in police, regional level, France$/);
  assert.equal(womanOf(must(withJob(after.world, "Dana Holt", "introduce", { date: DAY, brings: "up" })), "Dana Holt").abroad, "France");
  for (const home of ["", "United Kingdom"]) assert.equal(womanOf(must(withJob(after.world, "Dana Holt", "introduce", { date: DAY, abroad: home })), "Dana Holt").abroad, undefined);
  assert.equal(introducedAs(must(withJob(after.world, "Dana Holt", "open", { date: DAY })), one).place.country, "France");
});
