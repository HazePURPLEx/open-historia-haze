/*! Open Historia — tests for the Architect's own, and the houses his children keep © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { runDays } from "./countryDays.js";
import { addGameDays, diffGameDays } from "./gameDates.js";
import { withRecord } from "./household.js";
import { isPrivateLifeEvent } from "./lifeEvents.js";
import { carriesLaw } from "./politicsDoor.js";
import { whoWarns } from "./policeDoor.js";
import { LOCAL, NATIONAL, REGIONAL, WORLD, classed, doorAt, normalizeWeb, offWeb, openDoors, putOnWeb, withJob, womanOf, womenOf } from "./theWeb.js";
import { webBlock } from "./webTold.js";
import { headOf, introductionsOf, regionsFor, withHead } from "./webWorks.js";

const DAY = "2016-01-01", UK = "United Kingdom", LONDON = `${UK}|London`, HERS = "Vesna Marlow", must = (done) => { assert.equal(done.problem, ""); return done.world; };
const card = (name, more = {}) => ({ id: name.toLowerCase().replace(/ /g, "-"), name, group: "people", born: "1984-05-02", ...more });
const start = (names, household = {}) => ({ person: { name: "Nat Bryce", home: UK, stats: [], values: {} }, character: { born: "1980-01-01" }, household, circle: { people: names.map((name) => card(name)) } });
const with3 = (back) => start([HERS, "Dana Holt", "Amy Marsh"], { mirrors: [{ name: HERS, form: "architect", knows: "yes", back }, { name: "Sela Reed", form: "warlord", back: "yes" }] });
const his = (w, name, kind, level = NATIONAL, place = UK, job = "open") => { const on = must(putOnWeb(w, name, { class: kind, level, place }, { date: DAY })); return must(withJob({ ...on, household: withRecord(on.household, "lovers", { name, status: "ongoing", firstNight: DAY }) }, name, job, { date: DAY })); };
const run = (w, from, to) => runDays(w, { from, to, given: {} }), cut = (w, from, to, step) => { let now = w; const events = []; for (let at = from; diffGameDays(at, to) > 0;) { const next = [addGameDays(at, step), to].sort()[0], done = run(now, at, next); now = done.world; events.push(...done.events); at = next; } return { world: now, events }; };
const titles = (done) => done.events.filter((one) => one.web).map((one) => `${one.date} ${one.title}`);

test("nothing of her before she is his: she isn't on the web, and on it she does no more than anybody", () => {
  const year = run(with3(""), DAY, "2017-01-01"); assert.deepEqual(womenOf(year.world), []); assert.equal(year.world.web, undefined); assert.deepEqual(titles(year), []);
  const on = must(putOnWeb(with3(""), HERS, { class: "politics", level: NATIONAL, place: UK }, { date: DAY })), later = run(on, DAY, "2017-01-01"); assert.equal(womanOf(later.world, HERS).step, 1); assert.deepEqual(openDoors(later.world), []); assert.deepEqual(titles(later), []); assert.match(withJob(on, HERS, "open", { date: DAY }).problem, /isn't yours yet/);
});
test("his again she is on it by herself the next day, in Britain, with no class but the one he gives her", () => {
  const week = run(with3("yes"), DAY, "2016-01-08"), her = womanOf(week.world, HERS); assert.deepEqual(titles(week), [`2016-01-02 ${HERS} is on your web`]); assert.ok(week.events.filter((one) => one.web).every(isPrivateLifeEvent)); assert.deepEqual([her.class, her.level, her.place.country, her.four, womenOf(week.world).length], ["", 0, UK, true, 1]);
  assert.equal(womanOf(run(offWeb(week.world, HERS), "2016-01-08", "2016-03-01").world, HERS), null, "taken off, she stays off");
  const mine = must(putOnWeb(with3("yes"), HERS, { class: "law", level: LOCAL, place: "Leeds" }, { date: DAY })); assert.equal(womanOf(run(mine, DAY, "2016-01-20").world, HERS).job, undefined, "put there by him, she waits to be asked");
});
test("all four at once in Britain, and one of them anywhere else", () => {
  let w = run(with3("yes"), DAY, "2016-01-02").world; w = must(classed(w, HERS, { class: "politics", level: REGIONAL, place: "London" })); assert.equal(doorAt(w, "politics", { province: LONDON }).level, REGIONAL);
  w = must(withJob(w, HERS, "introduce", { date: "2016-01-02", brings: "up" })); w = must(putOnWeb(w, "Amy Marsh", { class: "law" }, { date: DAY })); w = must(withJob(w, HERS, "watch", { date: "2016-01-02", watches: "Amy Marsh" })); const her = womanOf(w, HERS); assert.deepEqual([her.brings, her.watches, her.job], ["up", "amy-marsh", "open"]); assert.match(webBlock(w, { date: DAY }), /introduces, rises and watches for him, all at once/);
  const season = run(w, "2016-01-02", "2016-04-03"), says = titles(season).join("; "); assert.match(says, /2016-02-01 Vesna Marlow knows somebody/); assert.match(says, /2016-02-01 Vesna Marlow has found something out/); assert.match(says, /2016-04-01 Vesna Marlow has risen/); assert.equal(womanOf(season.world, HERS).level, NATIONAL); assert.equal(introductionsOf(season.world).length, 1); assert.equal(doorAt(season.world, "politics", { country: UK }).level, NATIONAL);
  for (const step of [1, 30]) assert.deepEqual(cut(w, "2016-01-02", "2016-04-03", step).world.web, season.world.web, `cut in ${step}`);
  const paris = must(classed(w, HERS, { place: "France", level: NATIONAL })); assert.equal(womanOf(paris, HERS).four, undefined); assert.deepEqual(titles(run(paris, "2016-01-02", "2016-06-01")), []); assert.equal(doorAt(paris, "politics", { country: "France" }).level, NATIONAL, "she opens her door there, as she was asked");
});
test("she speaks for any region he gives her, with one other at work there", () => {
  let w = his(run(with3("yes"), DAY, "2016-01-02").world, "Dana Holt", "media", REGIONAL, "Leeds", "introduce"); const [yorkshire] = regionsFor(w, HERS); assert.deepEqual(regionsFor(w, "Dana Holt"), []); assert.match(withHead(w, "Dana Holt").problem, /It takes 3/);
  w = must(withHead(w, HERS, yorkshire)); assert.equal(headOf(w, yorkshire).name, HERS); assert.ok(titles(run(w, "2016-01-02", "2016-02-02")).includes(`2016-02-01 ${HERS}'s word from Yorkshire`)); assert.match(withHead(w, HERS, `${UK}|Scotland`).problem, /It takes 3/);
});
const child = (w, more = {}) => ({ ...w, household: { ...w.household, children: [{ id: "c1", name: "Robin Holt", mother: "Dana Holt", born: "2015-06-01", secret: true, raisedBy: "Paul Holt", ...more }] } });
const ended = (w) => ({ ...w, household: { ...w.household, lovers: w.household.lovers.map((one) => ({ ...one, status: "ended" })) } });
test("a house his child is brought up in keeps its door open for good, whatever becomes of him and her", () => {
  const w = child(his(start(["Dana Holt"]), "Dana Holt", "police")), after = run(w, DAY, "2016-01-03").world, police = (one) => doorAt(one, "police", { country: UK }); assert.deepEqual(normalizeWeb(after.web).houses.map((one) => [one.mother, one.door, one.level, one.since]), [["Dana Holt", "police", NATIONAL, "2016-01-02"]]);
  assert.deepEqual(police(after), { level: NATIONAL, strength: 1, women: ["dana-holt"] }, "one door, not two"); assert.equal(police(ended(after)).level, NATIONAL); assert.equal(police(offWeb(after, "Dana Holt")).level, NATIONAL); assert.equal(police(must(withJob(after, "Dana Holt", "introduce", { date: DAY }))).level, NATIONAL, "and she may do something else");
  assert.equal(police(run(ended(after), "2016-01-03", "2017-01-01").world).level, NATIONAL); assert.equal(whoWarns(ended(after), UK), "Dana Holt");
  const gone = { ...ended(after), circle: { people: [card("Dana Holt", { status: "dead" })] } }; assert.equal(whoWarns(gone, UK), "Somebody in Dana Holt's house"); assert.equal(police(gone).level, NATIONAL);
  const none = run(his(start(["Dana Holt"]), "Dana Holt", "police"), DAY, "2016-01-03").world; assert.equal(normalizeWeb(none.web).houses, undefined); assert.equal(police(ended(none)).level, 0, "without a child it goes with her");
  const home = child(his(start(["Dana Holt"]), "Dana Holt", "police"), { secret: false, raisedBy: "" }); assert.equal(normalizeWeb(run({ ...home, household: { ...home.household, lovers: [], brides: [{ name: "Dana Holt", since: DAY }] } }, DAY, "2016-01-03").world.web).houses, undefined, "one that lives with him keeps no house of hers");
  assert.equal(carriesLaw(ended(run(child(his(start(["Dana Holt"]), "Dana Holt", "politics")), DAY, "2016-01-03").world), UK), "Dana Holt");
});
test("grown, the child is somebody in that door, and rises; under 18, nobody", () => {
  const w = child(his(start(["Dana Holt"]), "Dana Holt", "police", LOCAL, "Leeds"), { born: "1998-02-10" }), leeds = { country: UK, province: `${UK}|Yorkshire`, town: "Leeds" }, before = run(w, DAY, "2016-02-09"), day = run(w, DAY, "2016-02-11"); assert.equal(doorAt(before.world, "police", leeds).strength, 1); assert.deepEqual(titles(before), []);
  assert.deepEqual(titles(day), ["2016-02-10 Robin Holt has a place in the world"]); assert.deepEqual(doorAt(day.world, "police", leeds), { level: LOCAL, strength: 1.5, women: ["dana-holt", "child:c1"] }); assert.equal(womanOf(day.world, "Robin Holt"), null, "and never one of the web's women");
  assert.match(putOnWeb(day.world, "Robin Holt", {}, { date: "2016-02-11" }).problem, /./, "the gate holds for his own children");
  const years = cut(day.world, "2016-02-11", "2028-02-12", 400); assert.deepEqual(titles(years).filter((one) => /Robin/.test(one)), ["2020-02-10 Robin Holt has risen", "2024-02-10 Robin Holt has risen", "2028-02-10 Robin Holt has risen"]); assert.equal(openDoors(years.world).find((one) => one.child).level, WORLD);
});
