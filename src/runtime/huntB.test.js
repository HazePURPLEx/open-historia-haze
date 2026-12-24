/*! Open Historia — what a new game was found to get wrong when every button was pressed © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The finds of 24 December 2026 (B-90 on, BUGS.md), each kept right here.
import assert from "node:assert/strict";
import test from "node:test";
import { isContactNotCountry } from "./contacts.js";
import { gripOf } from "./grip.js";
import { powerView } from "../Game/GameUI/power/model.js";
import { businessesOf } from "./phoneLife.js";
import { settleExpecting } from "./expecting.js";
import { boastsOf } from "./dicksBook.js";
import { applyOps, normalizeHousehold, togetherWith, withLogRow, withPregnanciesDated, withRecord } from "./household.js";
import { notHis, refusedByHand } from "./notHis.js";
import { prepareHouseholdFiling } from "../Game/AI/householdFiling.js";
import { lifeOf } from "./lives.js";
import { buildScenarioCountryOptions } from "./newGameWorld.js";
import { normalizeStartForm, startFormFiledNote, startFormMessage, withoutFiledNote } from "./startForm.js";

test("B-90: his ring's AI is not a country; a government with no land still is", () => {
  const world = { ownerCodes: ["Japan", "JAX"], polityOverrides: { Japan: { name: "Japan" }, JAX: { name: "JAX" }, "Free France": { name: "Free France" } }, circle: { people: [{ name: "JAX", title: "Quantum intelligence" }] } };
  assert.deepEqual(buildScenarioCountryOptions(world, []).map((one) => one.name), ["Free France", "Japan"]);
  assert.equal(isContactNotCountry(world, "JAX"), true);
  assert.equal(isContactNotCountry(world, "Free France"), false);
});

test("B-92: a long choice on the start form is given whole", () => {
  const label = `${"The start as it is written. ".repeat(17).trim()}`;
  const form = normalizeStartForm({ heading: "Your start", fields: [{ id: "s", label: "Your past", kind: "choice", options: [{ value: "a", label }] }] });
  assert.equal(form.fields[0].options[0].label, label);
  assert.ok(startFormMessage(form, { s: "a" }).endsWith(label));
});

test("B-93: the record lines under his answers go to the Advisor and aren't shown to him", () => {
  const sent = `Your start\nBorn: 5 March 1994${startFormFiledNote(["[CIRCLE] add | name: Martin", "[CASH] set | 60"])}`;
  assert.match(sent, /\n\nAlready filed|\nAlready filed/);
  assert.equal(withoutFiledNote(sent), "Your start\nBorn: 5 March 1994");
  assert.equal(withoutFiledNote(`[NEW LIFE]\nBorn: 5 March 1994${startFormFiledNote(["[CASH] set | 60"])}`), "Born: 5 March 1994");
  assert.equal(withoutFiledNote("How is everyone?"), "How is everyone?");
  assert.equal(startFormFiledNote([]), "");
});

test("B-95: a country where a few know him doesn't say that nobody has heard of him", () => {
  const at = { date: "2016-01-01" }, world = (value) => ({ person: { home: "United Kingdom", stats: [{ key: "publicProfile", label: "Public profile" }], values: { publicProfile: value } } });
  const some = gripOf(world(20), "United Kingdom", at), none = gripOf(world(0), "United Kingdom", at);
  assert.ok(some.rows.reduce((total, row) => total + row.got, 0) > 0);
  assert.equal(some.says, "Hardly anybody there has heard of you.");
  assert.equal(none.says, "Nobody there has heard of you.");
});

test("B-97: a night with two is one on the Warlord's page, as in Dick's book", () => {
  const night = (name, other) => ({ name, date: "2016-02-07", sceneId: "s1", with: [other] });
  const household = { log: { rows: ["Ada Example", "Bea Example"].map((name) => ({ name, times: 1, counts: {}, lastNight: "2016-02-07" })), nights: [night("Ada Example", "Bea Example"), night("Bea Example", "Ada Example")] } };
  const also = Object.fromEntries(lifeOf({ household }, "warlord", { date: "2016-02-10" }).also);
  assert.deepEqual([also.nights, also.month, also.women], [1, 1, 2]);
  assert.equal(boastsOf(household).nights, 1);
});

test("B-101: no night, agreed night or affair with his family, by hand or by the Advisor, nor on a day to come", async () => {
  const card = (name, more) => ({ id: name, name, status: "active", born: "1985-04-01", ...more });
  const world = { character: { name: "Rowan Marsh", born: "1990-01-01" }, person: { home: "United Kingdom" }, household: normalizeHousehold({}),
    circle: { people: [card("Ada Example", { group: "people" }), card("Lorraine Marsh", { group: "circle", stage: "family", title: "His mother", born: "1966-10-02" })] } };
  const by = (op, fields, date = "2016-01-20") => refusedByHand(world, world.household, applyOps(world.household, [{ kind: op, op: "add", fields }], { date }).household, "2016-01-31");
  assert.equal(by("night", { name: "Ada Example", date: "2016-01-20", __byHand: true }), "");
  assert.match(by("night", { name: "Lorraine Marsh", date: "2016-01-20", __byHand: true }), /family/);
  assert.match(by("arrangement", { with: "Ada Example, Lorraine Marsh", every: "Friday" }), /family/);
  assert.match(by("lover", { name: "Lorraine Marsh" }), /family/);
  assert.equal(by("night", { name: "Ada Example", date: "2017-05-05", __byHand: true }, "2017-05-05"), "That day hasn't come yet.");
  assert.equal(notHis(world, "Somebody New", "2016-01-20"), "", "whose age isn't known is let through, as it was");
  const said = async (text) => (await prepareHouseholdFiling(text, { advisor: true }, { gameDate: "2016-01-31", round: 1, country: "Rowan Marsh" }))(world).world.household.log.rows.map((row) => row.name);
  assert.deepEqual(await said("[HOUSEHOLD] night add | name: Lorraine Marsh | date: 2016-01-20"), []);
  assert.deepEqual(await said("[HOUSEHOLD] night add | name: Ada Example | date: 2016-01-20"), ["Ada Example"]);
});

test("B-103: fewer times typed in the log take her latest nights with them, and none takes her off it", () => {
  let h = normalizeHousehold({});
  for (const date of ["2016-01-20", "2016-01-21", "2016-01-25"]) h = applyOps(h, [{ kind: "night", op: "add", fields: { name: "Ada Example", date, sex: "2", __byHand: true } }], { date }).household;
  const row = h.log.rows[0]; assert.deepEqual([row.times, row.counts.sex, boastsOf(h).nights], [3, 6, 3]);
  const two = withLogRow(h, { ...row, times: 2 });
  assert.deepEqual([boastsOf(two).nights, togetherWith(two, "Ada Example").nights, togetherWith(two, "Ada Example").last, two.log.rows[0].times, two.log.rows[0].counts.sex], [2, 2, "2016-01-21", 2, 4]);
  const none = withLogRow(h, { ...row, times: 0 });
  assert.deepEqual([none.log.rows, none.log.nights, none.lovers, boastsOf(none).women], [[], [], [], 0]);
  assert.equal(boastsOf(withLogRow(h, { ...row, times: 5 })).nights, 3, "more times than nights is as it was: a night can be more than one");
});

test("B-104: a pregnancy written by hand with no due date is lived, and born", () => {
  const world = (record) => ({ character: { name: "Rowan Marsh", born: "1990-01-01" }, circle: { people: [{ id: "a", name: "Ada Example", group: "people", status: "active", born: "1991-04-01" }] }, household: withRecord(normalizeHousehold({}), "pregnancies", { mother: "Ada Example", kind: "lover", ...record }) });
  assert.equal(world({ conceived: "2015-12-20" }).household.pregnancies[0].due, "2016-09-25");
  assert.deepEqual(settleExpecting(world({ conceived: "2015-12-20" }), "2016-01-01", "2016-10-01").births.map((birth) => birth.born), ["2016-09-25"]);
  const undated = withPregnanciesDated(world({}).household, "2016-01-01").pregnancies[0]; assert.deepEqual([undated.conceived, undated.due], ["2016-01-01", "2016-10-07"]);
});

test("B-107: America's election is listed once on My standing, not again as the next", () => {
  const beats = [{ id: "cal-2016-11-08-donald-trump-wins-the-us-election", date: "2016-11-08", title: "Donald Trump Wins the US Election", text: "" }];
  const world = { person: { home: "United States" }, politicalActors: { byPolity: { "United States": { leader: { name: "Barack Obama", title: "President" }, government: { headOfState: "Barack Obama", nextElection: { status: "scheduled", kind: "head-of-state", earliestDate: "2016-11-08", latestDate: "2016-11-08" } } } } } };
  assert.deepEqual(powerView(world, "United States", { date: "2016-01-01", beats }).coming.map((one) => one.name), ["US presidential election"]);
  assert.deepEqual(powerView(world, "United States", { date: "2016-01-01", beats: [] }).coming.map((one) => one.name), ["The next election"]);
});

test("a business of his that isn't open yet says that it pays its staff for nothing, until he launches it", () => {
  const one = (more) => businessesOf({ person: { home: "United Kingdom" }, character: { name: "Rowan Marsh" }, ventures: { ventures: [{ id: "v", name: "Vale Works", kind: "studio", stage: "building", staff: 1, wage: 45000, started: "2016-01-01", ...more }] } }, "Rowan Marsh")[0].alerts.join(" ");
  assert.match(one({}), /isn't open yet/);
  assert.doesNotMatch(one({ stage: "launched" }), /isn't open yet/);
  assert.doesNotMatch(one({ launch: "2016-02-01" }), /isn't open yet/);
});
