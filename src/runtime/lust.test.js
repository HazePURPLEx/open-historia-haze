/*! Open Historia — tests: how much each of them wants him, and his week after © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { DOES, LUST, bonusesNow, bothFree, inOrder, formBonus, formBonusOver, lastForm, lustOf, lustPage, lustWord, mindOf, TOLD_TO_AI, wantsLine, withFormOnNight } from "./lust.js";
import { herRecordBlock } from "./household.js";
import { addGameDays } from "./gameDates.js";
import { lustGain, statsAtWork } from "./yourStats.js";

const DAY = "2016-02-10", NADIA = "Nadia Vale", ROSA = "Rosa Lind";
const practices = [{ name: "Missionary", label: "Sex" }, { name: "Blowjob", label: "Oral" }, { name: "Inside her", counts: "cum inside", finish: true, label: "Inside" }, { name: "On her tongue", counts: "swallowed", finish: true, label: "Swallowed" }, { name: "On her back", counts: "on her", finish: true }];
const person = (name, over = {}) => ({ id: name.split(" ")[0].toLowerCase(), name, born: "1986-03-01", status: "active", stage: "dating", group: "friend", ...over });
const worldOf = ({ rows = [], nights = [], people = [person(NADIA), person(ROSA)], ...household } = {}) => ({
  character: { name: "Alex Marsh", born: "1980-01-01" }, person: { name: "Alex Marsh", yours: {} }, circle: { people },
  household: { bedroom: { labels: "Sex, Oral, Inside, Swallowed", practices }, log: { columns: ["sex", "oral", "inside", "swallowed"], rows, nights }, ...household },
});
const row = (name, nights, inside = 0, more = {}) => ({ name, times: nights, counts: { sex: nights, inside: inside, swallowed: 4 }, lastNight: DAY, ...more });
const night = (name, date, form, at = 1) => ({ id: `${name}-${date}-${at}`, name, date, sceneId: `scene-${name}-${date}-${at}`, counts: { sex: 1, inside: 1 }, ...(form ? { form } : {}) });

test("five for a night and three for each finish inside her, to a hundred, read from the log and kept nowhere", () => {
  const world = worldOf({ rows: [row(NADIA, 4, 3), row(ROSA, 40, 9)] });
  assert.equal(lustOf(world, NADIA), 29, "4 nights and 3 inside: what he did elsewhere adds nothing");
  assert.equal(lustOf(world, ROSA), 100);
  assert.equal(lustOf(world, "Nobody Here"), 0);
  assert.equal(JSON.stringify(world.household).includes("lust"), false);
  assert.deepEqual([0, 24, 25, 49, 50, 79, 80, 100].map((score) => lustWord(score).word), ["Likes you", "Likes you", "Wants you", "Wants you", "Lusts after you", "Lusts after you", "Can't get enough", "Can't get enough"]);
});

test("a night he played himself gives its form a week, by how much she wanted him that night; the same woman starts it again, and different ones add up", () => {
  const world = worldOf({ rows: [row(NADIA, 1, 1), row(ROSA, 10, 2)], nights: [night(ROSA, DAY, "warlord"), night(NADIA, DAY, "warlord")] });
  assert.equal(formBonus(world, "warlord", DAY), 0.2, "Rosa's 56 is 15%, Nadia's first night 5%");
  assert.equal(formBonus(world, "warlord", addGameDays(DAY, LUST.days - 1)), 0.2);
  assert.equal(formBonus(world, "warlord", addGameDays(DAY, LUST.days)), 0);
  assert.equal(formBonus(world, "warlord", addGameDays(DAY, -1)), 0);
  assert.equal(formBonus(world, "paragon", DAY), 0);
  assert.deepEqual(bonusesNow(world, addGameDays(DAY, 2)), [{ form: "warlord", by: 0.2, days: 5, does: DOES.warlord }]);
  const again = worldOf({ rows: [row(NADIA, 2, 2)], nights: [night(NADIA, DAY, "warlord"), night(NADIA, addGameDays(DAY, 3), "paragon")] }), later = addGameDays(DAY, 4);
  assert.deepEqual([formBonus(again, "warlord", later), formBonus(again, "paragon", later)], [0, 0.05]);
  assert.equal(lastForm(again), "paragon");
  // A night told in a skip or by the Advisor has no form: it counts for how much she wants him, and gives no week.
  const told = worldOf({ rows: [row(NADIA, 9, 0)], nights: [night(NADIA, DAY, "")] });
  assert.deepEqual([lustOf(told, NADIA), bonusesNow(told, DAY).length, lastForm(told)], [45, 0, ""]);
});

test("what a night was worth isn't changed by what comes after it", () => {
  const first = worldOf({ rows: [row(NADIA, 5, 0, { counts: { sex: 5, inside: 0 } })], nights: [{ ...night(NADIA, DAY, "architect"), counts: { sex: 1 } }] });
  assert.equal(formBonus(first, "architect", DAY), 0.1);
  const after = worldOf({ rows: [row(NADIA, 11, 6, { counts: { sex: 11, inside: 6 } })], nights: [{ ...night(NADIA, DAY, "architect"), counts: { sex: 1 } }, ...Array.from({ length: 6 }, (_, at) => night(NADIA, addGameDays(DAY, 1), "", at))] });
  assert.equal(lustOf(after, NADIA), 73);
  assert.equal(formBonus(after, "architect", addGameDays(DAY, 2)), 0.1);
});

test("a log from before nights were listed counts whole, and her next night adds to it", () => {
  const old = worldOf({ rows: [row(NADIA, 12, 0)] }), next = worldOf({ rows: [row(NADIA, 13, 1)], nights: [night(NADIA, DAY, "warlord")] });
  assert.deepEqual([lustOf(old, NADIA), lustOf(next, NADIA)], [60, 68]);
});

test("one long period comes to what the same days a few at a time do", () => {
  const world = worldOf({ rows: [row(NADIA, 10, 0)], nights: [night(NADIA, DAY, "warlord")] }), end = addGameDays(DAY, 30);
  const whole = formBonusOver(world, "warlord", DAY, end) * 30, cuts = [0, 1, 5, 9, 30];
  const parts = cuts.slice(1).reduce((sum, to, n) => sum + formBonusOver(world, "warlord", addGameDays(DAY, cuts[n]), addGameDays(DAY, to)) * (to - cuts[n]), 0);
  assert.ok(whole > 0 && Math.abs(whole - parts) < 1e-9, `${whole} and ${parts}`);
  assert.ok(formBonusOver(world, "warlord", addGameDays(DAY, -10), addGameDays(DAY, 7)) > 0, "a period that begins before it has its days");
});

test("the form goes on the scene's own nights as they are filed, and on nobody else's", () => {
  const world = worldOf({ nights: [night(NADIA, DAY, ""), night(ROSA, DAY, "")] }), made = withFormOnNight(world, { id: `scene-${NADIA}-${DAY}-1`, form: "paragon" });
  assert.deepEqual(made.household.log.nights.map((one) => one.form), ["paragon", undefined]);
  assert.equal(withFormOnNight(world, { id: `scene-${NADIA}-${DAY}-1`, form: "" }), world);
  assert.equal(withFormOnNight(world, { id: "another", form: "paragon" }), world);
});

test("the page: those who want him, grown women alone; the rest are left in the full table, and one of no known age is asked about", () => {
  const people = [person(NADIA), person(ROSA, { status: "dead" }), person("Ida Bell", { born: "" }), person("Ann Young", { born: "2001-01-01" }), person("Eve Stone", { stage: "ex" }), person("Fay Moss", { standing: "hostile" }), person("Joan Marsh", { stage: "", family: "sister" })];
  const world = worldOf({ people, rows: [NADIA, ROSA, "Ida Bell", "Ann Young", "Eve Stone", "Fay Moss"].map((name) => row(name, 6, 1)) });
  const page = lustPage(world, addGameDays(DAY, 3));
  assert.deepEqual(page.women.map((her) => her.name), [NADIA]);
  assert.deepEqual(page.needsAge, ["Ida Bell"]);
  const [her] = page.women;
  assert.deepEqual([her.score, her.word, her.nights, her.since, her.step], [33, "Wants you", 6, 3, 1]);
  assert.deepEqual(her.counts, [{ column: "sex", count: 6, inside: false }, { column: "inside", count: 1, inside: true }, { column: "swallowed", count: 4, inside: false }]);
  assert.ok(her.mind && her.mind === mindOf(NADIA, 33, addGameDays(DAY, 3)));
});

test("three orders, and two free the same night only where the game knows they are near", () => {
  const world = worldOf({ rows: [row(NADIA, 2, 6, { lastNight: "2016-02-09" }), row(ROSA, 4, 0, { lastNight: "2016-01-01" })] });
  const names = (order) => inOrder(lustPage(world, DAY).women, order).map((her) => her.name);
  assert.deepEqual([names("lust"), names("nights"), names("longest")], [[NADIA, ROSA], [ROSA, NADIA], [ROSA, NADIA]]);
  const { women } = lustPage(world, DAY), near = new Set([NADIA, ROSA].map((name) => name.toLowerCase()));
  assert.deepEqual(bothFree(world, women, { near, date: DAY }), [NADIA, ROSA]);
  assert.equal(bothFree(world, women, { near: new Set([NADIA.toLowerCase()]), date: DAY }), null);
  assert.equal(bothFree(world, women, { near, away: true, date: DAY }), null);
  assert.equal(bothFree(world, women.map((her) => ({ ...her, since: 0 })), { near, date: DAY }), null, "he has had tonight");
});

test("what his week does: soldiers as the Warlord, Fame and Trust gained as the Paragon; nothing lost, and nothing without his bars", () => {
  const base = worldOf({ rows: [row(NADIA, 20, 0)] }), world = (form) => ({ ...base, household: { ...base.household, log: { ...base.household.log, nights: [night(NADIA, DAY, form)] } } });
  const plain = statsAtWork(base, { date: DAY }), war = statsAtWork(world("warlord"), { date: DAY });
  assert.ok(Math.abs(war.soldiers / plain.soldiers - 1.2) < 1e-3);
  assert.deepEqual({ ...war, soldiers: 0 }, { ...plain, soldiers: 0 });
  assert.equal(lustGain(world("paragon"), "publicProfile", 10, { date: DAY }), 12);
  assert.equal(lustGain(world("paragon"), "reputation", 5, { date: DAY }), 6);
  assert.equal(lustGain(world("paragon"), "reputation", -5, { date: DAY }), -5);
  assert.equal(lustGain(world("paragon"), "fitness", 5, { date: DAY }), 5);
  assert.equal(lustGain({ ...world("paragon"), person: { name: "Alex Marsh" } }, "reputation", 5, { date: DAY }), 5);
});

test("the AI is told of those who lust after him, and how good it is for whoever he is with, by the gate, and nothing of anybody else", () => {
  const world = worldOf({ people: [person(NADIA), person(ROSA), person("Ida Bell", { born: "" })], rows: [row(NADIA, 11, 0), row(ROSA, 30, 0), row("Ida Bell", 30, 0)] });
  assert.equal(TOLD_TO_AI, true);
  assert.equal(wantsLine(world, ROSA, { date: DAY, told: false }), "");
  const lines = [NADIA, ROSA, "Ida Bell", "Nobody Here"].map((name) => wantsLine(world, name, { date: DAY }));
  assert.ok(lines[0].startsWith("She lusts after him") && lines[1].startsWith("She can't get enough of him") && lines.every((line) => line.length < 260));
  assert.deepEqual(lines.slice(2), ["", ""]);
  // Hers to talk about, and her own count of it where there is one; not one he only had a night with, nor one it has ended with.
  const said = (card, counts, more = {}) => wantsLine(worldOf({ people: [person(NADIA, card)], rows: [row(NADIA, 2, 0, { counts })], ...more }), NADIA, { date: DAY });
  const columns = { log: { columns: ["sex", "orgasm"], rows: [{ name: NADIA, times: 2, counts: { sex: 2, orgasm: 3 }, lastNight: DAY }], nights: [] } };
  assert.match(said({}, {}, columns), /^She has come at least 3 times with him\. How good it is for her, .* is hers to bring up in private/);
  assert.match(said({}, { sex: 2 }), /^How good it is for her/, "none counted: no number is said");
  assert.equal(said({ stage: "friend" }, { sex: 2 }), "");
  assert.match(said({ stage: "friend" }, { sex: 2 }, { lovers: [{ name: NADIA, status: "ongoing" }] }), /^How good/);
  assert.equal(said({ stage: "friend" }, { sex: 2 }, { lovers: [{ name: NADIA, status: "ended" }] }), "");
  assert.equal(said({ born: "" }, { sex: 2 }), "", "nor anybody whose age nobody knows");
  for (const over of [{ stage: "ex" }, { standing: "hostile" }, { status: "dead" }]) assert.equal(wantsLine(worldOf({ people: [person(ROSA, over)], rows: [row(ROSA, 30, 0)] }), ROSA, { date: DAY }), "", "nor of one who has left him, is against him or has died");
  const on = herRecordBlock(world.household, ROSA, { date: DAY, wants: lines[1] }), off = herRecordBlock(world.household, ROSA, { date: DAY });
  assert.equal(on.length - off.length, lines[1].length + 3);
});
