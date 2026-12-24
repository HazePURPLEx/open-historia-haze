/*! Open Historia — tests: every night counted once, for the right woman, the same on every page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "would love to make sure sex stats are tracked for him correctly" (HazePURPLEx, 2026-12-24). A scene, a night a skip tells, an arrangement, a group and a call,
// each filed as the game files it, and what each page then says.
import test from "node:test";
import assert from "node:assert/strict";
import { affairsOf } from "./affairs.js";
import { aimOf, boastsOf, fileBookReply, moodOf, titlesOf } from "./dicksBook.js";
import { FROM_SKIP, actTotals, applyOps, bedroomSummary, fileReply, nightsCount, nightsOf, normalizeHousehold, readHouseholdLines, settleArrangements, stageOf, statCounts, togetherWith, totalTimes, withLogRow, withNightsPutAway, withRecord } from "./household.js";
import { withRenamed } from "./people.js";
import { withSkipNights } from "./skipNights.js";
import { conquestsOf } from "./threeForms.js";
import { tidyLife } from "./tidyLife.js";

const GROWN = ["Mia Torres", "Ava Reed", "Una West", "Lena Frost"];
const world = (household = {}) => ({ character: { born: "1990-03-19" }, circle: { people: GROWN.map((name) => ({ name, born: "1990", stage: "dating" })) }, household: normalizeHousehold({ bedroom: { voices: [{ name: "Dick", when: "always", sounds: "x" }] }, contacts: GROWN.map((name) => ({ name, number: true })), ...household }) });
const scene = (household, id, date, women, acts, came = {}) => fileReply(household, [`[NIGHT REPORT] ${date} | The flat`, ...women.flatMap((name) => [`${name}: lover | single`, `Acts: ${acts}${came[name] ? `, orgasm ${came[name]}` : ""}`])].join("\n"), { date, reports: true, sceneId: id, sceneParticipants: women }).household;
const line = (household, said, date) => applyOps(household, readHouseholdLines(`[HOUSEHOLD] ${said}`), { date }).household;
// What every page says of one woman and of them all.
const pages = (w) => ({ nights: nightsCount(w.household), book: boastsOf(w.household), bedroom: bedroomSummary(w.household), stat: statCounts(w.household).partners, titles: titlesOf(w.household).filter((title) => title.got).length, ledger: Object.fromEntries(conquestsOf(w).map((row) => [row.name, row.nights])), her: (name) => togetherWith(w.household, name)?.nights || 0 });

test("a played scene with two of them is one night of his, one of each of theirs, and what was done is counted once", () => {
  const w = world();
  w.household = scene(w.household, "s1", "2016-03-01", ["Mia Torres", "Ava Reed"], "Sex 6, Oral 2", { "Mia Torres": 3, "Ava Reed": 1 });
  const said = pages(w);
  assert.deepEqual([said.nights, said.book.nights, said.bedroom.nights, said.her("Mia Torres"), said.her("Ava Reed")], [1, 1, 1, 1, 1]);
  assert.deepEqual([said.book.women, said.bedroom.partners, said.stat, said.book.groups], [2, 2, 2, 1]);
  assert.deepEqual(actTotals(w.household), { sex: 6, oral: 2, orgasm: 4 }, "not once for each woman; their own peaks are each hers");
  assert.deepEqual([said.book.most, said.bedroom.mostOften, said.book.orgasms], [{ name: "sex", count: 6 }, { name: "sex", count: 6 }, 4]);
  // A second scene the same day, with the very same report, is a second night on every page (her own page called it one).
  w.household = scene(w.household, "s2", "2016-03-01", ["Mia Torres", "Ava Reed"], "Sex 6, Oral 2", { "Mia Torres": 3, "Ava Reed": 1 });
  assert.deepEqual([nightsCount(w.household), togetherWith(w.household, "Mia Torres").nights, boastsOf(w.household).most.count], [2, 2, 12]);
  // The same one filed again changes nothing.
  assert.deepEqual(scene(w.household, "s2", "2016-03-01", ["Mia Torres", "Ava Reed"], "Sex 6, Oral 2").log, w.household.log);
  // One alone, all of it hers.
  w.household = scene(w.household, "s3", "2016-03-02", ["Una West"], "Sex 1");
  assert.deepEqual([actTotals(w.household).sex, boastsOf(w.household).nights, boastsOf(w.household).women], [13, 3, 3]);
});

test("a group's night told as a report, each with acts of her own, is one night too", () => {
  const night = "[NIGHT LOG]\nDate: 2016-02-01\nWhere: The lake house\nMia Torres: lover | single\nActs: oral 2\nAva Reed: lover | single\nActs: sex 1\n";
  const w = world();
  w.household = fileReply(w.household, night, { date: "2016-02-01", reports: true }).household;
  assert.deepEqual(w.household.log.nights.map((one) => one.name), ["Mia Torres", "Ava Reed"]);
  assert.deepEqual([nightsCount(w.household), boastsOf(w.household).groups, actTotals(w.household)], [1, 1, { oral: 2, sex: 1 }]);
});

test("the Advisor's line for one of them with another is the other's night too, and her own line after it takes its place", () => {
  const w = world();
  w.household = line(w.household, "night add | name: Mia Torres | with: Ava Reed | date: 2016-03-04 | sex: 2", "2016-03-04");
  assert.deepEqual([nightsCount(w.household), togetherWith(w.household, "Ava Reed").nights, boastsOf(w.household).women, totalTimes(w.household)], [1, 1, 2, 2]);
  assert.equal(w.household.log.rows.find((row) => row.name === "Ava Reed").lastNight, "2016-03-04");
  w.household = line(w.household, "night add | name: Ava Reed | with: Mia Torres | date: 2016-03-04 | oral: 1", "2016-03-04");
  assert.deepEqual([nightsCount(w.household), totalTimes(w.household), actTotals(w.household)], [1, 2, { sex: 2, oral: 1 }], "one night still, with what was hers");
  // Nobody the records don't know, and nobody not known to be grown.
  const young = applyOps(withRecord(w.household, "contacts", { name: "Kit Lowe", notes: "a minor" }), readHouseholdLines("[HOUSEHOLD] night add | name: Una West | with: Kit Lowe, a friend | date: 2016-03-05"), { date: "2016-03-05" }).household;
  assert.deepEqual(young.log.nights.filter((night) => night.date === "2016-03-05").map((night) => night.name), ["Una West"]);
});

test("an arrangement with several is one night a day of his and one each of theirs, before and after its old nights are put away", () => {
  const w = world({ arrangements: [{ id: "arr-1", with: "Mia Torres, Ava Reed", every: "Friday", acts: "sex 1", from: "2015-01-01", active: true }] });
  w.household = settleArrangements(w.household, "2015-12-31", "2016-01-29").household;
  const said = pages(w);
  assert.deepEqual([said.nights, said.book.nights, said.her("Mia Torres"), said.her("Ava Reed"), said.ledger], [5, 5, 5, 5, { "Ava Reed": 5, "Mia Torres": 5 }]);
  const later = tidyLife({ ...w }, "2016-08-01");
  assert.equal(later.household.log.nights.length, 0);
  assert.deepEqual([nightsCount(later.household), togetherWith(later.household, "Mia Torres").nights, moodOf(later.household, "2016-08-01").days > 100], [5, 5, true]);
});

test("a night a skip tells of two of them on one line is kept, and a call is no night", () => {
  const w = world({ log: { rows: [{ name: "Mia Torres", times: 1, lastNight: "2016-01-01" }, { name: "Ava Reed", times: 1, lastNight: "2016-01-02" }], nights: [{ name: "Mia Torres", date: "2016-01-01" }, { name: "Ava Reed", date: "2016-01-02" }] } });
  const done = withSkipNights(w, ["night | with: Ava Reed and Mia Torres | dates: 2016-02-10"], { from: "2016-02-01", to: "2016-02-20" });
  assert.equal(done.nights.length, 2);
  assert.ok(done.world.household.log.nights.slice(-2).every((night) => night.arrangement === FROM_SKIP && night.with.length === 1));
  assert.deepEqual([nightsCount(done.world.household), togetherWith(done.world.household, "Ava Reed").nights], [3, 2]);
  const called = fileBookReply(done.world, "[LEDGER] call | name: Una West | status: promised", { date: "2016-02-21" }).world;
  assert.deepEqual([boastsOf(called.household), pages(called).stat], [boastsOf(done.world.household), pages(done.world).stat]);
});

test("a night taken out takes back all it brought, and a woman renamed keeps every one of hers", () => {
  const w = world();
  const before = JSON.stringify(w.household.log);
  w.household = line(w.household, "night add | name: Mia Torres | date: 2016-03-04 | times: 3 | sex: 2", "2016-03-04");
  assert.equal(w.household.log.rows[0].times, 3);
  w.household = line(w.household, "night remove | name: Mia Torres | date: 2016-03-04", "2016-03-05");
  assert.deepEqual([w.household.log.rows, w.household.log.nights], [JSON.parse(before).rows, JSON.parse(before).nights]);
  // Two spellings she had a line of the log each under, made one.
  w.household = normalizeHousehold({ ...w.household, lovers: [{ name: "Mia Torres", firstNight: "2016-01-01" }], log: { columns: ["sex"], rows: [{ name: "Mia Torres", times: 2, counts: { sex: 2 }, lastNight: "2016-01-02" }, { name: "Maria Torres", times: 1, counts: { sex: 1 }, lastNight: "2016-02-02" }], nights: [{ name: "Mia Torres", date: "2016-01-01" }, { name: "Mia Torres", date: "2016-01-02" }, { name: "Maria Torres", date: "2016-02-02" }] } });
  w.household = line(w.household, "lover update | name: Mia Torres | newName: Maria Torres", "2016-03-05");
  assert.deepEqual(w.household.log.rows, [{ name: "Maria Torres", times: 3, counts: { sex: 3 }, lastNight: "2016-02-02" }]);
  assert.deepEqual([togetherWith(w.household, "Maria Torres").nights, affairsOf(w.household)[0].times], [3, 3]);
});

test("his stage goes by what it went by: nothing here moves it", () => {
  const nights = [{ name: "Mia Torres", date: "2016-02-01", report: "x | a 1", with: ["Ava Reed"] }, { name: "Ava Reed", date: "2016-02-01", report: "x | b 1", with: ["Mia Torres"] }];
  const h = normalizeHousehold({ settings: { tiers: "A 0, B 2", tiersBy: "nights" }, log: { nights } });
  assert.deepEqual([stageOf(h).tier, nightsCount(h)], ["B", 1]);
  assert.equal(nightsOf(h).length, 1);
});

test("his aim is counted from the children he has and those on the way, by their mothers, and never one she hasn't told him of", () => {
  const w = world({ pregnancies: [{ id: "p1", mother: "Ava Reed", due: "2016-09-01", conceived: "2015-12-10" }, { id: "p2", mother: "Una West", due: "2016-05-01" }], expecting: [{ mother: "Lena Frost", conceived: "2016-02-20", tells: "2016-04-10" }],
    children: [{ id: "c1", name: "Leo", mother: "Mia Torres", born: "2015-01-10" }, { id: "c2", name: "Ida", mother: "Mia Torres", born: "2015-12-10" }, { id: "c3", name: "Max", mother: "Ava Reed", born: "2014-02-02", secret: true }] });
  const aim = aimOf(w, "2016-03-01");
  assert.deepEqual([aim.women, aim.onTheWay, aim.born], [3, 2, 3]);
  assert.deepEqual(aim.by.map((row) => [row.name, row.onTheWay.length, row.children.map((child) => child.name)]), [["Una West", 1, []], ["Ava Reed", 1, ["Max"]], ["Mia Torres", 0, ["Leo", "Ida"]]]);
  assert.ok(boastsOf(w.household).women >= aim.women, "whoever has his child is one of them");
  assert.deepEqual(aimOf({}, "2016-03-01"), { women: 0, onTheWay: 0, born: 0, by: [], unnamed: [] });
});

// What B2 found by breaking it (docs/integration/dicks-book/README.md).
test("who counts: nobody a line only words, nobody under age, and nobody he hasn't had yet", () => {
  const w = world({ lovers: [{ name: "Lena Frost", met: "The gym" }], contacts: [{ name: "Kit Lowe", notes: "a minor" }, { name: "Una West" }] });
  for (const [day, others] of [["2016-03-01", "none"], ["2016-03-02", "her sister"], ["2016-03-03", "no one else"], ["2016-03-04", "Kit Lowe"]]) w.household = line(w.household, `night add | name: Mia Torres | with: ${others} | date: ${day}`, day);
  assert.deepEqual([boastsOf(w.household).women, boastsOf(w.household).groups, nightsCount(w.household), statCounts(w.household).partners], [1, 0, 4, 1]);
  // Somebody the world's own records say is under 18 has no night, by her own line or another's.
  const young = applyOps(w.household, readHouseholdLines("[HOUSEHOLD] night add | name: Una West | date: 2016-03-05\n[HOUSEHOLD] night add | name: Mia Torres | with: Una West | date: 2016-03-06"), { date: "2016-03-06", young: (name) => name === "Una West" }).household;
  assert.deepEqual([young.log.nights.length, boastsOf(young).women, young.log.nights.at(-1).with], [5, 1, undefined]);
});

test("a line of hers that names nobody is the night another's names her on, in any order, and never a second for either", () => {
  for (const said of [["name: Mia Torres | with: Ava Reed, Una West", "name: Ava Reed | with: Mia Torres", "name: Una West"], ["name: Una West", "name: Ava Reed", "name: Mia Torres | with: Ava Reed, Una West"]]) {
    const w = world({ contacts: [{ name: "Ava Reed" }, { name: "Una West" }] });
    for (const one of said) w.household = line(w.household, `night add | ${one} | date: 2016-03-04`, "2016-03-04");
    const each = pages(w);
    assert.deepEqual([each.nights, each.her("Mia Torres"), each.her("Ava Reed"), each.her("Una West"), each.book.groups, totalTimes(w.household)], [1, 1, 1, 1, 1, 3], said[0]);
  }
  // A skip's night with both, then a scene that day with one alone: hers is the scene, the other's her own.
  const w = world({ log: { rows: [{ name: "Mia Torres", times: 1, lastNight: "2016-01-01" }, { name: "Ava Reed", times: 1, lastNight: "2016-01-02" }], nights: [{ name: "Mia Torres", date: "2016-01-01" }, { name: "Ava Reed", date: "2016-01-02" }] } });
  w.household = withSkipNights(w, ["night | with: Ava Reed and Mia Torres | dates: 2016-02-10"], { from: "2016-02-01", to: "2016-02-20" }).world.household;
  w.household = scene(w.household, "s9", "2016-02-10", ["Mia Torres"], "Sex 2");
  assert.deepEqual([nightsCount(w.household), pages(w).her("Mia Torres"), pages(w).her("Ava Reed"), totalTimes(w.household)], [4, 2, 2, 4]);
  // Another skip, of another day: what was said of one of them before doesn't stop it.
  assert.equal(withSkipNights(w, ["night | with: Ava Reed | dates: 2016-02-24"], { from: "2016-02-20", to: "2016-03-01" }).nights.length, 1);
});

test("a card given the log's other spelling leaves nobody behind, and one scene with both spellings is one night", () => {
  const w = world({ pregnancies: [{ id: "p1", mother: "Mia Torres", due: "2016-09-01" }, { id: "p2", mother: "Mia Torrez", due: "2016-09-01" }], profiles: [{ name: "Mia Torres", age: "28" }, { name: "Mia Torrez", age: "28" }] });
  w.household = scene(scene(w.household, "s1", "2016-03-01", ["Mia Torres"], "Sex 1"), "s2", "2016-03-02", ["Mia Torres", "Mia Torrez"], "Sex 2");
  const after = withRenamed(w, "Mia Torres", "Mia Torrez").household;
  assert.deepEqual([after.lovers.map((lover) => lover.name), after.pregnancies.map((one) => one.mother), after.log.rows.map((row) => [row.name, row.times, row.counts.sex])], [["Mia Torrez"], ["Mia Torrez"], [["Mia Torrez", 2, 3]]]);
  assert.deepEqual([boastsOf(after).women, nightsCount(after), togetherWith(after, "Mia Torrez").nights, boastsOf(after).groups, aimOf({ ...w, household: after }, "2016-03-03").women], [1, 2, 2, 0, 1]);
});

test("a night taken out takes the night another was only on by it, and leaves every other", () => {
  const w = world({ contacts: [{ name: "Ava Reed" }] });
  const before = JSON.stringify(w.household);
  w.household = line(w.household, "night add | name: Mia Torres | with: Ava Reed | date: 2016-03-04", "2016-03-04");
  assert.equal(nightsCount(w.household), 1);
  assert.equal(JSON.stringify(line(w.household, "night remove | name: Mia Torres | date: 2016-03-04", "2016-03-05")), before);
  // Two scenes with both the same day, one of hers taken out: she has the other.
  const two = world();
  for (const id of ["a", "b"]) two.household = scene(two.household, id, "2016-03-01", ["Mia Torres", "Ava Reed"], "Sex 1");
  two.household = line(two.household, "night remove | name: Mia Torres | date: 2016-03-01", "2016-03-02");
  assert.deepEqual([nightsCount(two.household), pages(two).her("Mia Torres"), pages(two).her("Ava Reed")], [2, 1, 2]);
  // Her first night taken out, the next is her first; the last taken out, she is one of his no more.
  const first = world();
  for (const day of ["2016-03-01", "2016-03-08"]) first.household = line(first.household, `night add | name: Mia Torres | date: ${day}`, day);
  first.household = line(first.household, "night remove | name: Mia Torres | date: 2016-03-01", "2016-03-09");
  assert.equal(first.household.lovers[0].firstNight, "2016-03-08");
  first.household = line(first.household, "night remove | name: Mia Torres | date: 2016-03-08", "2016-03-09");
  assert.deepEqual([first.household.lovers, boastsOf(first.household).women], [[], 0]);
});

test("nights put away leave every sum as it was: his, hers, those with more than one, what was done and his stage", () => {
  const w = world({ settings: { tiers: "A 0, B 11", tiersBy: "nights" }, arrangements: [{ id: "arr-1", with: "Mia Torres, Ava Reed", every: "Friday", acts: "sex 1", from: "2015-01-01", active: true }] });
  w.household = scene(settleArrangements(w.household, "2015-12-31", "2016-02-12").household, "s1", "2016-01-08", ["Mia Torres", "Ava Reed"], "Sex 4");
  const said = (h) => [nightsCount(h), boastsOf(h).groups, togetherWith(h, "Mia Torres").nights, togetherWith(h, "Ava Reed").nights, actTotals(h), stageOf(h).count, stageOf(h).tier];
  const later = tidyLife({ ...w }, "2016-08-01").household;
  assert.ok(later.log.nights.length < w.household.log.nights.length);
  assert.deepEqual(said(later), said(w.household));
  assert.deepEqual(said(withNightsPutAway(w.household, () => true)).slice(0, 5), said(w.household).slice(0, 5), "a scene put away too");
  // Past the most the log lists, the oldest go into the sums, and not one is lost.
  let many = normalizeHousehold({ log: { nights: Array.from({ length: 1999 }, (_, at) => ({ name: GROWN[at % 4], date: `20${10 + Math.floor(at / 365)}-0${1 + (at % 9)}-1${at % 9}`, sceneId: `s${at}` })) } });
  for (const day of ["2016-05-01", "2016-05-02", "2016-05-03"]) many = line(many, `night add | name: Mia Torres | date: ${day}`, day);
  assert.deepEqual([nightsCount(many), many.log.nights.length < 2000, togetherWith(many, "Mia Torres").nights], [2002, true, 503]);
});

test("a line of the log he types lower takes only that off what was done", () => {
  const w = world();
  w.household = scene(scene(w.household, "s1", "2016-03-01", ["Mia Torres", "Ava Reed"], "Sex 6"), "s2", "2016-03-02", ["Una West"], "Sex 5");
  assert.equal(actTotals(w.household).sex, 11);
  const ava = w.household.log.rows.find((row) => row.name === "Ava Reed");
  assert.equal(actTotals(withLogRow(w.household, { ...ava, counts: { sex: 0 } })).sex, 11);
});
