// One stage a person, followed by every list: the card, the household's girlfriends and Brides, the Talking-to list and
// the phone ("the systems were developed seperate so they dont really work well togather", HazePURPLEx, 2026-12-16).
import test from "node:test";
import assert from "node:assert/strict";
import { advisorCircleBlock, atWork, fileCircleReply, fileCircleSkipLines, normalizeCircle, normalizePerson, settleCircleWork, skipCircleBlock, stageSince, withStage, worksForHim } from "./circle.js";
import { advisorHouseholdBlock, applyOps, normalizeHousehold, readHouseholdLines, talkingTo } from "./household.js";
import { cardRoleOf, settleAges, syncPeople, withPeopleInLine } from "./people.js";
import { notMetOnRecord } from "./phoneTexts.js";

const DAY = "2016-02-06";
const texts = (name, both = true) => ({ threads: [{ id: "t1", author: name, messages: [{ from: "them", text: "hey", date: "2016-02-03", round: 1 }, ...(both ? [{ from: "player", text: "hey you", date: "2016-02-03", round: 1 }] : [])] }] });
const world = ({ people = [], household = {}, phone = { threads: [] } } = {}) => settleAges({ circle: normalizeCircle({ people }), household: normalizeHousehold(household), phone }, DAY);
const card = (w, name) => w.circle.people.find((person) => person.name === name);
const told = (w, lines, date) => { const filed = fileCircleReply(w, lines, { date }); return settleAges(filed.world, date); };
const records = (w, lines, date) => settleAges({ ...w, household: applyOps(w.household, readHouseholdLines(lines), { date }).household }, date);
const CLEM = { name: "Clemency", group: "people", role: "Junior writer", met: "Fennick's, January", born: "1996-02-17" };

test("someone he has met and texts is someone he is talking to, with nothing to fill in", () => {
  const w = world({ people: [CLEM, { name: "Harriet", group: "people", born: "1995" }, { name: "Nell", group: "people", met: "Almack's" }], phone: texts("Clemency") });
  assert.equal(card(w, "Clemency").stage, "talking");
  assert.equal(card(w, "Harriet").stage, "", "never met");
  assert.equal(card(w, "Nell").stage, "met");
  assert.deepEqual(talkingTo(w.household, w.circle).map((entry) => entry.name), ["Clemency"]);
  assert.match(advisorHouseholdBlock({ ...w.household, contacts: [{ name: "Zed", card: true }] }, { circle: w.circle }), /Talking to: Clemency, Zed \(black card\)/);
  assert.equal(syncPeople(w), w, "in line, and stays so");
  // Only her texting him is not talking.
  assert.equal(card(world({ people: [CLEM], phone: texts("Clemency", false) }), "Clemency").stage, "met");
});

test("a stage he moved someone back to is not raised again by their texts", () => {
  const w = world({ people: [CLEM], phone: texts("Clemency") });
  const back = told(w, "[CIRCLE] update | name: Clemency | stage: met", "2016-02-07");
  assert.equal(card(back, "Clemency").stage, "met");
  assert.equal(card(syncPeople({ ...back, phone: { threads: [{ ...back.phone.threads[0], messages: [...back.phone.threads[0].messages, { from: "player", text: "still on?", date: "2016-02-08" }] }] } }), "Clemency").stage, "met");
});

test("girlfriend, wife and ex are the same on her card and in the household, whichever was written", () => {
  const start = world({ people: [CLEM], phone: texts("Clemency") });
  // From the household's side.
  const girl = records(start, "[HOUSEHOLD] girlfriend add | name: Clemency | looks: red hair", "2016-03-01");
  assert.equal(card(girl, "Clemency").stage, "girlfriend");
  assert.equal(stageSince(card(girl, "Clemency")), "2016-03-01");
  assert.match(cardRoleOf(card(girl, "Clemency")), /his girlfriend/);
  assert.deepEqual(talkingTo(girl.household, girl.circle), []);
  const over = records(girl, "[HOUSEHOLD] girlfriend remove | name: Clemency", "2016-05-01");
  assert.equal(card(over, "Clemency").stage, "ex", "not back among those he is talking to");
  assert.deepEqual(card(over, "Clemency").stages.map((entry) => `${entry.stage} ${entry.date}`), ["talking ", "girlfriend 2016-03-01", "ex 2016-05-01"], "the day she came to each; none made up for one he opened the save with");
  assert.deepEqual(talkingTo(over.household, over.circle), []);
  assert.match(advisorCircleBlock(over.circle), /his EX \(it is over\) since 2016-05-01, once his girlfriend/);
  // From the card's.
  const wed = told(girl, "[CIRCLE] update | name: Clemency | stage: wife", "2016-06-01");
  assert.deepEqual(wed.household.brides.map((bride) => [bride.name, bride.since]), [["Clemency", "2016-06-01"]]);
  assert.deepEqual(wed.household.girlfriends, []);
  const left = told(wed, "[CIRCLE] update | name: Clemency | stage: ex", "2016-07-01");
  assert.deepEqual(left.household.brides, []);
  assert.equal(syncPeople(left), left);
});

test("how things stand, said as a stage, moves it, and is dropped once it is out of date", () => {
  const w = records(world({ people: [CLEM] }), "[HOUSEHOLD] contact add | name: Clemency | status: dating", "2016-02-10");
  assert.equal(card(w, "Clemency").stage, "dating");
  const girl = told(w, "[CIRCLE] update | name: Clemency | stage: girlfriend", "2016-03-01");
  assert.equal(card(girl, "Clemency").relationship, "");
  assert.equal(girl.household.contacts[0].status, "");
});

test("his secret agent can be his girlfriend too, and still owes him her work", () => {
  const w = world({ people: [{ ...CLEM, group: "secret", deal: "watches her mother's paper", orders: "find the source" }] });
  const both = told(w, "[CIRCLE] update | name: Clemency | stage: girlfriend", "2016-03-01");
  const clem = card(both, "Clemency");
  assert.equal(clem.group, "secret");
  assert.equal(clem.stage, "girlfriend");
  assert.ok(worksForHim(clem) && atWork(clem));
  assert.equal(both.household.girlfriends.length, 1);
  const hushed = records(both, "[HOUSEHOLD] girlfriend update | name: Clemency | secret: yes", "2016-03-02");
  assert.equal(card(hushed, "Clemency").hush, true);
  assert.match(skipCircleBlock(hushed.circle, { player: "Zandar" }), /his SECRET girlfriend \(never public\)/);
});

test("a time skip never makes a girlfriend or a wife, and can end one", () => {
  const w = world({ people: [CLEM] });
  const skip = (from, stage) => settleAges(fileCircleSkipLines(from, [`circle update | name: Clemency | stage: ${stage}`], { date: "2016-03-01" }).world, "2016-03-01");
  assert.equal(card(skip(w, "dating"), "Clemency").stage, "dating");
  assert.equal(card(skip(w, "girlfriend"), "Clemency").stage, "met");
  const girl = told(w, "[CIRCLE] update | name: Clemency | stage: girlfriend", "2016-02-20");
  assert.equal(card(skip(girl, "met"), "Clemency").stage, "girlfriend");
  assert.equal(card(skip(girl, "ex"), "Clemency").stage, "ex");
});

test("nothing romantic for anyone known to be under 18", () => {
  const w = world({ people: [{ ...CLEM, name: "Ivy", born: "2000-01-01" }], phone: texts("Ivy") });
  assert.equal(card(w, "Ivy").stage, "met");
  assert.equal(card(told(w, "[CIRCLE] update | name: Ivy | stage: dating", DAY), "Ivy").stage, "met");
  assert.equal(card(records(w, "[HOUSEHOLD] girlfriend add | name: Ivy", DAY), "Ivy").stage, "met");
});

test("friends and family stand apart from the People, and an old save's friend is a friend", () => {
  assert.equal(normalizePerson({ name: "Mia", group: "friend" }).stage, "friend");
  assert.equal(normalizePerson({ name: "Mum", group: "people", stage: "family" }).group, "friend");
  assert.equal(normalizePerson({ name: "Dad", group: "circle", stage: "family" }).group, "circle");
  const w = told(world({ people: [CLEM] }), "[CIRCLE] update | name: Clemency | group: friend", DAY);
  assert.equal(card(w, "Clemency").stage, "friend");
  assert.equal(withStage(normalizePerson(CLEM), "nonsense").stage, "");
});

test("texting is no meeting: one he only texts is still told as not met", () => {
  const w = world({ people: [{ name: "Saskia", group: "people" }], phone: texts("Saskia") });
  assert.equal(card(w, "Saskia").stage, "talking");
  assert.equal(notMetOnRecord(w, "Saskia"), true);
  assert.match(advisorCircleBlock(w.circle), /NO MEETING ON RECORD with: Saskia\./);
});

test("after a skip the circle still knows which cards he removed", () => {
  const circle = normalizeCircle({ people: [{ name: "Ronin", group: "circle", where: "Tokyo" }], synced: { nan: { gone: true, in: "c" } } });
  assert.equal(settleCircleWork(circle, { date: DAY }).circle.synced.nan.gone, true);
});

test("the Advisor is told the stages from the first message of a save made before them", () => {
  const raw = { circle: { people: [CLEM] }, phone: texts("Clemency") };
  assert.equal(card(withPeopleInLine(raw), "Clemency").stage, "talking");
  assert.equal(withPeopleInLine({ laws: [] }).circle, undefined, "a game with nobody on it is left as it is");
  assert.equal(withPeopleInLine(null), null);
});
