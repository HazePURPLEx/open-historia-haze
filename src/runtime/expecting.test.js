// Run: node --test src/runtime/expecting.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { affairsBlock } from "./affairs.js";
import { actExpecting, chanceWith, choicesOf, expectingOf, familyChanged, familyDays, hourSaid, livingWith, settleExpecting, weightSaid, withBirthControl, withNightCame } from "./expecting.js";
import { areTwins, chanceOn, monthDay, normalizeLife, rollOf, stepDate, stepDays, weekOf } from "./expectingRecords.js";
import { addGameDays, diffGameDays } from "./gameDates.js";
import { advisorHouseholdBlock, applyOps, birthsDue, herRecordBlock, normalizeHousehold, personOf, recordText, skipHouseholdBlock, withHouseholdSettings, withPersonRenamed, withRecord } from "./household.js";
import { withRenamed } from "./people.js";
import { calendarOf } from "./phoneLife.js";
import { pregnancyChance } from "./scene.js";
import { sceneGate } from "./sceneGate.js";
import { whatChangedOn, withWhatChanged } from "./whatChanged.js";

const DAY = "2016-01-01";
const people = [["Mia Torres", "1992-02-02"], ["Sara Hill", "1990-01-01"], ["Nell Draycott", "1991-01-01"], ["Kim Young", "2000-06-01"], ["Old Agnes", "1950-01-01"]].map(([name, born]) => ({ name, born }));
const world = (household, more = {}) => ({ character: { born: "1990-01-01" }, circle: { people }, household, ...more });
const carrying = (mother, more = {}) => ({ id: `preg-${mother}`, mother, kind: "lover", conceived: DAY, due: addGameDays(DAY, 280), ...more });
const taken = (partnerKnows = "nothing", more = {}) => ({ lovers: [{ id: "lover-Sara", name: "Sara Hill", cheatingOn: "Tom Hill (husband)", partnerKnows, ...more }], pregnancies: [carrying("Sara Hill", { kind: "secret", raisedBy: "Tom Hill" })] });
const lines = (w) => (w.household.chronicle || []).filter((entry) => entry.own);
const inSteps = (w, from, to, step) => {
  const births = [];
  for (let at = from; diffGameDays(at, to) > 0;) {
    const next = addGameDays(at, Math.min(step, diffGameDays(at, to)));
    const settled = settleExpecting(w, at, next);
    w = JSON.parse(JSON.stringify(settled.world));
    births.push(...settled.births);
    at = next;
  }
  return { world: w, births };
};
const plain = (value) => JSON.parse(JSON.stringify(value));

test("one long skip and the same days in short ones come to the same, from the night to the child's birthdays", () => {
  const nights = ["Mia Torres", "Sara Hill", "Nell Draycott"].flatMap((name) => Array.from({ length: 90 }, (_, index) => ({ name, date: addGameDays(DAY, index * 2) })));
  const start = world({ settings: { begins: "let" }, girlfriends: [{ name: "Mia Torres" }], lovers: [{ name: "Sara Hill", cheatingOn: "Tom Hill", partnerKnows: "suspects" }, { name: "Nell Draycott" }], log: { nights } });
  const end = addGameDays(DAY, 1200);
  const long = settleExpecting(start, DAY, end);
  assert.equal(long.births.length, 3, "each came to something in half a year of nights");
  for (const step of [1, 7, 45, 333]) {
    const short = inSteps(start, DAY, end, step);
    assert.deepEqual(short.world.household, plain(long.world.household), `in steps of ${step}`);
    assert.deepEqual(short.births.map((birth) => [birth.mother, birth.born]), long.births.map((birth) => [birth.mother, birth.born]));
  }
});

test("a pregnancy tells of itself at most once a month until the last one, whoever she is to him", () => {
  for (let n = 0; n < 40; n += 1) {
    const h = taken(["nothing", "suspects", "knows"][n % 3]);
    h.pregnancies[0].id = `preg-${n}`;
    h.pregnancies.push(carrying("Mia Torres", { id: `preg-m${n}` }));
    const done = settleExpecting(world(h), DAY, addGameDays(DAY, 280)).world;
    for (const name of ["Sara Hill", "Mia Torres"]) {
      const hers = lines(done).filter((entry) => entry.text.includes(name) && diffGameDays(entry.date, addGameDays(DAY, 280)) > 31);
      assert.ok(hers.length >= 5, "she is heard of");
      for (let at = 1; at < hers.length; at += 1) assert.notEqual(hers[at].date.slice(0, 7), hers[at - 1].date.slice(0, 7), `${hers[at - 1].text} / ${hers[at].text}`);
    }
    assert.equal(done.household.pregnancies.length, 0);
  }
});

test("a birth has its hour and weight; a name he chose is the child's, one left to her is hers, and one nobody chose waits six weeks", () => {
  const born = (life) => settleExpecting(world({ girlfriends: [{ name: "Mia Torres" }], pregnancies: [carrying("Mia Torres", { life })] }), addGameDays(DAY, 270), addGameDays(DAY, 281));
  const chosen = born({ names: { girl: ["Wren"], boy: ["Bram"] } }).world.household.children[0];
  assert.equal(chosen.name, chosen.life.sex === "girl" ? "Wren" : "Bram");
  assert.equal(chosen.life.lives, "you");
  assert.match(chosen.life.hour, /^\d\d:\d\d$/);
  assert.ok(chosen.life.grams > 2800 && chosen.life.grams < 4200);
  const hers = born({ names: { her: true } }).world.household;
  assert.match(hers.children[0].name, /^\p{Lu}\p{Ll}+$/u);
  assert.match(hers.chronicle.at(-1).text, /^Mia Torres had a (girl|boy) at .*\. You were there\. You have called (her|him) /);
  const nobody = born(null).world;
  assert.equal(nobody.household.children[0].name, "", "his to choose, as it was");
  assert.match(lines(nobody).at(-1).text, /has no name yet/);
  const later = settleExpecting(nobody, addGameDays(DAY, 281), addGameDays(DAY, 330)).world.household;
  assert.notEqual(later.children[0].name, "");
  const { world: named } = actExpecting(nobody, { id: nobody.household.children[0].id, do: "call", value: "Otis" }, { date: addGameDays(DAY, 281) });
  assert.equal(settleExpecting(named, addGameDays(DAY, 281), addGameDays(DAY, 330)).world.household.children[0].name, "Otis");
  // The name she chose for him can still be changed, as he is told, for a year (B-570).
  const card = (at) => expectingOf({ ...nobody, household: later }, addGameDays(DAY, at)).children[0];
  assert.deepEqual([card(330).mayName, card(330).mayRename, card(700).mayRename], [false, true, false]);
  // It lives with him from the day it is born, and so does its mother where she is his wife (B-571).
  const day = addGameDays(DAY, 281), wed = { ...named, household: { ...named.household, brides: [{ name: "Mia Torres" }] } };
  assert.deepEqual(livingWith(named, day), ["Otis"]);
  assert.deepEqual(livingWith(wed, day, ["Mia Torres", "Tom"]), ["Mia Torres", "Tom", "Otis"]);
  assert.deepEqual(livingWith(wed, day), ["Mia Torres", "Otis"]);
  assert.equal(hourSaid("00:20"), "12:20 at night");
  assert.equal(hourSaid("16:05"), "4:05 in the afternoon");
  assert.equal(weightSaid(3289), "7 lb 4 oz");
});

test("twins are told at the first scan, and born as two with a name each", () => {
  const id = Array.from({ length: 400 }, (_, n) => `preg-${n}`).find((one) => areTwins({ id: one, conceived: DAY }));
  const start = world({ brides: [{ name: "Mia Torres" }], pregnancies: [carrying("Mia Torres", { id, kind: "Bride", life: { names: { her: true } } })] });
  const half = settleExpecting(start, DAY, addGameDays(DAY, 100)).world;
  assert.equal(half.household.pregnancies[0].life.twins, true);
  assert.ok(lines(half).some((entry) => /two of them/.test(entry.text)));
  const done = settleExpecting(half, addGameDays(DAY, 100), addGameDays(DAY, 280));
  assert.equal(done.births.length, 1);
  const [one, two] = done.world.household.children;
  assert.equal(done.world.household.children.length, 2);
  assert.notEqual(one.name, two.name);
  assert.ok(one.life.twin && two.life.twin);
  assert.notEqual(one.life.hour, two.life.hour);
  // The story writes the birth itself: both are there, and its next line names the other.
  const told = applyOps(half.household, [{ kind: "child", op: "add", fields: { mother: "Mia Torres", name: "Leo", born: "2016-10-01" } }, { kind: "child", op: "add", fields: { mother: "Mia Torres", name: "Rose", born: "2016-10-01" } }], { date: "2016-10-01" }).household;
  assert.deepEqual(told.children.map((child) => child.name), ["Leo", "Rose"]);
  assert.equal(told.pregnancies.length, 0);
});

test("her partner: what he takes it to be follows what her affair's record says he knows, and moves it on; what is done then is theirs", () => {
  const seen = { raises: 0, left: 0, parted: 0, believes: 0 };
  for (let n = 0; n < 120; n += 1) {
    const h = taken(["nothing", "suspects", "knows"][n % 3]);
    h.pregnancies[0].id = `preg-${n}`;
    const at = settleExpecting(world(h), DAY, addGameDays(DAY, 279)).world.household;
    const [p] = at.pregnancies, [lover] = at.lovers;
    assert.equal(lover.status, "ongoing", "it costs him nothing");
    if (n % 3 === 0 && p.life.thought === "partner") { assert.equal(lover.partnerKnows, "nothing"); seen.believes += 1; }
    if (p.life.thought === "unsure" && lover.partnerKnows !== "knows") assert.equal(lover.partnerKnows, "suspects");
    if (p.life.thought === "you") {
      seen[p.life.does] += 1;
      if (p.life.does === "raises") { assert.equal(lover.partnerKnows, "knows"); assert.equal(p.raisedBy, "Tom Hill"); assert.equal(p.kind, "secret"); }
      else { assert.equal(lover.cheatingOn, ""); assert.equal(p.kind, "lover"); assert.equal(p.raisedBy, "Sara Hill"); }
    }
    const [child] = settleExpecting(world(at), addGameDays(DAY, 279), addGameDays(DAY, 280)).world.household.children;
    if (["left", "parted"].includes(p.life.does)) { assert.equal(child.secret, false); assert.equal(child.life.lives, "her"); assert.equal(child.life.knows, "always"); }
    else { assert.equal(child.secret, true); assert.equal(child.life.lives, "them"); assert.match(child.name, / Hill$/); assert.equal(child.life.knows, undefined); }
    assert.equal(child.affair, "lover-Sara", "still under her affair");
  }
  for (const [what, times] of Object.entries(seen)) assert.ok(times > 3, `${what}: ${times}`);
  // What the story changes on her records is followed: she is with nobody now, so the child is brought up by nobody else.
  const start = settleExpecting(world(taken()), DAY, addGameDays(DAY, 60)).world.household;
  const alone = applyOps(withRecord(start, "lovers", { id: "lover-Sara", cheatingOn: "" }), [{ kind: "pregnancy", op: "update", fields: { mother: "Sara Hill", kind: "lover" } }], { date: addGameDays(DAY, 60) }).household;
  const hers = settleExpecting(world(alone), addGameDays(DAY, 60), addGameDays(DAY, 280)).world;
  assert.equal(hers.household.children[0].life.lives, "her");
  assert.ok(lines(hers).slice(lines({ household: alone }).length).every((entry) => !entry.text.includes("Tom")));
  // A family the Architect is building holds, unless he undoes it.
  for (let n = 0; n < 30; n += 1) {
    const h = taken("knows", { voice: "architect" });
    h.pregnancies[0].id = `preg-${n}`;
    assert.ok([undefined, "raises"].includes(settleExpecting(world(h), DAY, addGameDays(DAY, 279)).world.household.pregnancies[0].life.does));
  }
});

test("his say: each is kept, told once, and answered by her; a claim is followed by what her partner does", () => {
  const start = settleExpecting(world(taken()), DAY, addGameDays(DAY, 70)).world;
  const date = addGameDays(DAY, 70), id = start.household.pregnancies[0].id;
  const labels = (w) => choicesOf(w.household, w.household.pregnancies[0], date).map((choice) => choice.do);
  assert.deepEqual(labels(start), ["there", "quiet", "letgo", "pay", "test", "claim"]);
  const there = actExpecting(start, { id, do: "there" }, { date }).world;
  assert.equal(there.household.pregnancies[0].life.stance, "there");
  assert.ok(["yes", "wait"].includes(there.household.pregnancies[0].life.answer));
  assert.equal(actExpecting(there, { id, do: "there" }, { date }).world.household.pregnancies[0].life.stance, undefined, "taken back");
  const tested = actExpecting(there, { id, do: "test" }, { date }).world;
  assert.equal(tested.household.pregnancies[0].life.tested, date);
  assert.ok(!labels(tested).includes("test"));
  assert.equal(tested.household.lovers[0].partnerKnows, "nothing", "nobody else has seen it");
  const claimed = actExpecting(tested, { id, do: "claim" }, { date }).world;
  assert.equal(claimed.household.lovers[0].partnerKnows, "knows");
  assert.match(lines(claimed).at(-1).text, /^You told Tom Hill the child is yours\./);
  const after = settleExpecting(claimed, date, addGameDays(DAY, 279)).world.household.pregnancies[0];
  assert.ok(["raises", "left", "parted"].includes(after.life.does));
  // After the birth too.
  const born = settleExpecting(world(taken()), DAY, addGameDays(DAY, 300)).world;
  const child = born.household.children[0];
  if (child.life.thought !== "you") {
    const said = actExpecting(born, { id: child.id, do: "claim" }, { date: addGameDays(DAY, 300) }).world;
    assert.ok(["raises", "left", "parted"].includes(settleExpecting(said, addGameDays(DAY, 300), addGameDays(DAY, 320)).world.household.children[0].life.does));
  }
  // One who has lived with it for years learns of it then, and is his mother's or hers to bring up where he has gone.
  const five = settleExpecting(born, addGameDays(DAY, 300), addGameDays(DAY, 2300)).world;
  const late = actExpecting(five, { id: five.household.children[0].id, do: "claim" }, { date: addGameDays(DAY, 2300) }).world;
  const known = settleExpecting(late, addGameDays(DAY, 2300), addGameDays(DAY, 2320)).world.household.children[0];
  if (["left", "parted"].includes(known.life.does)) assert.equal(known.life.knows, known.life.doesOn);
  // Keeping out of it: nothing more until the birth.
  const out = actExpecting(start, { id, do: "letgo" }, { date }).world;
  const quiet = settleExpecting(out, date, addGameDays(DAY, 280)).world;
  assert.equal(lines(quiet).length, lines(out).length + 1);
  assert.equal(lines(quiet).at(-1).own, "birth");
  // Paying is out of his own Fortune, and never more than he has.
  const rich = { ...start, person: { home: "London", stats: [{ key: "fortune", label: "Fortune" }], values: { fortune: 5000 } } };
  const paid = actExpecting(rich, { id, do: "pay", value: "1200" }, { date, player: "Rowan" });
  assert.equal(paid.problem, "");
  assert.equal(paid.world.household.pregnancies[0].life.paid, 1200);
  assert.equal(paid.world.character.ledger.at(-1).amount, -1200);
  const more = actExpecting(rich, { id, do: "pay", value: "9000" }, { date, player: "Rowan" });
  assert.equal(more.world, rich);
  assert.notEqual(more.problem, "");
});

test("boy or girl is told only if he asks, and never contradicted after", () => {
  const start = world({ girlfriends: [{ name: "Mia Torres" }], pregnancies: [carrying("Mia Torres")] });
  const half = settleExpecting(start, DAY, addGameDays(DAY, 200)).world;
  assert.equal(half.household.pregnancies[0].life.sexes, undefined);
  assert.equal(expectingOf(half, addGameDays(DAY, 200)).pregnancies[0].expecting, "");
  const id = half.household.pregnancies[0].id;
  const asked = actExpecting(half, { id, do: "want", value: "yes" }, { date: addGameDays(DAY, 200) }).world;
  const [sex] = asked.household.pregnancies[0].life.sexes;
  assert.match(lines(asked).at(-1).text, new RegExp(`it's a ${sex}`));
  const edited = { ...asked, household: withRecord(asked.household, "pregnancies", { id, conceived: "2016-01-09" }) };
  assert.equal(settleExpecting(edited, addGameDays(DAY, 200), addGameDays(DAY, 280)).world.household.children[0].life.sex, sex, "whatever is changed of its dates");
  const early = actExpecting(start, { id: start.household.pregnancies[0].id, do: "want", value: "yes" }, { date: addGameDays(DAY, 50) }).world;
  assert.equal(early.household.pregnancies[0].life.sexes, undefined, "not before the scan");
  assert.equal(settleExpecting(early, addGameDays(DAY, 50), addGameDays(DAY, 200)).world.household.pregnancies[0].life.sexes.length, 1);
});

test("the game begins one only where he lets it: never by itself, only with one he is trying with, or as it happens", () => {
  const fertile = Array.from({ length: 40 }, (_, index) => addGameDays(DAY, index)).filter((date) => chanceOn("Nell Draycott", date) > 0);
  const { length } = monthDay("Nell Draycott", DAY);
  assert.ok(length >= 26 && length <= 31);
  const nights = Array.from({ length: 90 }, (_, index) => ({ name: "Nell Draycott", date: addGameDays(DAY, index) }));
  const h = { lovers: [{ name: "Nell Draycott" }], log: { nights } };
  const run = (more, days = 200) => normalizeHousehold(settleExpecting(world({ ...h, ...more }), DAY, addGameDays(DAY, days)).world.household);
  assert.equal(normalizeHousehold({}).settings.begins, undefined, "a save that has never been asked is as it was");
  const untouched = world(h);
  assert.equal(settleExpecting(untouched, DAY, addGameDays(DAY, 200)).world, untouched);
  assert.equal(run({ settings: { begins: "never" } }).pregnancies.length, 0);
  assert.equal(run({ settings: { begins: "trying" } }).pregnancies.length, 0);
  assert.equal(run({ settings: { begins: "trying" }, forms: [{ kind: "trying", name: "Nell Draycott", status: "trying" }] }).pregnancies.length, 1);
  assert.equal(run({ settings: { begins: "let" } }).pregnancies.length, 1);
  const waiting = run({ settings: { begins: "let" } }, 30);
  assert.equal(waiting.pregnancies.length, 0, "she has not told him");
  assert.equal(waiting.expecting?.length, 1);
  assert.equal(expectingOf(world(waiting), addGameDays(DAY, 30)).pregnancies.length, 0);
  assert.doesNotMatch(JSON.stringify([skipHouseholdBlock(waiting), advisorHouseholdBlock(waiting), herRecordBlock(waiting, "Nell Draycott")]), /pregnan(t: Nell|t by)|due 2016/i);
  // Protection, birth control, her age, and nobody whose age is not known to be 18 or over.
  const safe = { settings: { begins: "let" }, log: { nights: nights.map((night) => ({ ...night, came: "safe" })) } };
  assert.equal(run(safe).pregnancies.length, 0);
  assert.equal(run(withBirthControl({ ...h, settings: { begins: "let" } }, "Nell Draycott", true)).pregnancies.length, 0);
  assert.equal(run(withBirthControl({ ...h, settings: { begins: "let" } }, "Nell Draycott", false)).pregnancies.length, 1);
  const chances = (name) => Array.from({ length: 60 }, (_, index) => chanceWith(world({}), normalizeHousehold({ settings: { begins: "let" }, lovers: [{ name }] }), name, addGameDays(DAY, index)));
  assert.ok(chances("Nell Draycott").some((chance) => chance > 0));
  for (const name of ["Kim Young", "Old Agnes", "Nobody Known"]) assert.ok(chances(name).every((chance) => chance === 0), name);
  // The scene's card says the same of tonight.
  const said = (settings, date) => pregnancyChance({ ...h, settings }, "Nell Draycott", { date });
  assert.equal(said({ begins: "let" }, fertile[0]), "possible");
  assert.equal(said({ begins: "let" }, addGameDays(fertile[0], -3)), "unlikely");
  assert.equal(said({}, addGameDays(fertile[0], -3)), "possible", "as it said before");
});

test("what the story says still counts, and one it says has ended ends quietly", () => {
  const start = world({ settings: { begins: "let" }, lovers: [{ name: "Nell Draycott" }], expecting: [{ mother: "Nell Draycott", conceived: DAY }] });
  const told = applyOps(start.household, [{ kind: "pregnancy", op: "add", fields: { mother: "Nell Draycott", conceived: "2016-01-02" } }], { date: "2016-01-20" }).household;
  assert.equal(told.pregnancies.length, 1);
  assert.equal(told.pregnancies[0].due, "2016-10-08");
  assert.equal(told.expecting, undefined, "they are one and the same");
  const lived = settleExpecting(world(told), "2016-01-20", "2016-04-20").world.household;
  const ended = applyOps(lived, [{ kind: "pregnancy", op: "remove", fields: { mother: "Nell Draycott" } }], { date: "2016-04-20" }).household;
  assert.equal(ended.pregnancies.length, 0);
  assert.equal(ended.chronicle.length, lived.chronicle.length);
  const after = settleExpecting(world({ ...ended, settings: {} }), "2016-04-20", "2017-04-20");
  assert.equal(after.births.length, 0);
  assert.equal(after.world.household.chronicle.length, lived.chronicle.length);
  const named = applyOps(lived, [{ kind: "child", op: "update", fields: { mother: "Nell Draycott", name: "Max" } }], { date: "2016-04-20" }).household;
  assert.equal(settleExpecting(world(named), "2016-04-20", "2016-10-08").world.household.children[0].name, "Max");
});

test("a child's own days: a few a year, until eighteen; told of him or never, where another man brings them up; family life and nothing else", () => {
  const child = { id: "child-1", name: "Rose", mother: "Mia Torres", born: "2016-03-10", life: { seed: "s|0", sex: "girl", lives: "you", knows: "always" } };
  const done = settleExpecting(world({ girlfriends: [{ name: "Mia Torres" }], children: [child] }), "2016-03-10", "2040-01-01").world;
  const years = new Map();
  for (const entry of lines(done)) years.set(entry.date.slice(0, 4), (years.get(entry.date.slice(0, 4)) || 0) + 1);
  assert.ok(Math.max(...years.values()) <= 4);
  assert.ok(lines(done).some((entry) => entry.date === "2020-09-04" && /started school/.test(entry.text)));
  assert.equal(lines(done).at(-1).date, "2034-03-10");
  assert.match(lines(done).at(-1).text, /eighteen/);
  assert.equal(sceneGate({ ...done, circle: { people: [...people, { name: "Rose", born: "2016-03-10" }] } }, ["Rose"], { date: "2039-01-01" }).ok, false, "his own child, at any age");
  assert.deepEqual(choicesOf(normalizeHousehold(done.household), child, "2039-01-01"), []);
  let knew = 0;
  for (let n = 0; n < 60; n += 1) {
    const his = { ...child, id: `c${n}`, name: "Leo Hill", mother: "Sara Hill", secret: true, raisedBy: "Tom Hill", life: { seed: `s${n}|0`, sex: "boy", lives: "them", partner: "Tom Hill", thought: "partner" } };
    const [grown] = settleExpecting(world({ children: [his] }), "2016-03-10", "2035-01-01").world.household.children;
    if (grown.life.knows) { knew += 1; assert.ok(grown.life.knows > "2025" && grown.life.knows < "2033-07"); }
  }
  assert.ok(knew > 15 && knew < 45, String(knew));
});

test("old saves load and go on: a record from before this is unchanged until its days come, and is born when it was due", () => {
  const old = { pregnancies: [{ id: "preg-Ava", mother: "Ava", kind: "lover", conceived: "2015-06-01", due: "2016-02-05", raisedBy: "", notes: "" }], children: [{ id: "child-Leo", name: "Leo", born: "2015-01-01", mother: "Ava", secret: false, raisedBy: "", suspicion: 0, notes: "" }] };
  const loaded = normalizeHousehold(old);
  assert.deepEqual(loaded.pregnancies, old.pregnancies);
  assert.deepEqual(loaded.children, old.children);
  assert.equal(normalizeLife({ nonsense: 1, told: "x", sexes: ["cat"] }), null);
  assert.match(birthsDue(loaded, "2016-02-05").household.chronicle.at(-1).text, /^Birth: a child to Ava; not yet named$/);
  const done = settleExpecting(world(old), "2016-01-10", "2016-02-10");
  assert.equal(done.births[0].born, "2016-02-05");
  assert.equal(done.world.household.children.length, 2);
  assert.ok(lines(done.world).every((entry) => entry.date > "2016-01-10"), "nothing is told of the days before");
  // One long overdue, a skip of no days, and dates that are none.
  assert.equal(settleExpecting(world(old), "2016-05-01", "2016-05-01").births.length, 1);
  assert.equal(settleExpecting(world({ pregnancies: [{ mother: "Ava" }] }), DAY, "2017-01-01").births.length, 0);
  assert.equal(settleExpecting(world(old), "", "").births.length, 0);
  assert.equal(settleExpecting({}, DAY, "2017-01-01").births.length, 0);
});

test("the AI is told no more than it was, and nothing that is only his to read", () => {
  // As household.js wrote these before (24 December 2016's trunk), for the same records.
  const wasSkip = (p) => `${p.mother}, secret, due ${p.due}, to be raised by ${p.raisedBy}, who must not know it is his`;
  const wasHer = (p) => `Pregnant by him, due ${p.due}; ${p.raisedBy} is to believe it his.`;
  const WAS_RULE = "Carry these on over the period: a pregnancy runs to its due date, a secret stays kept unless the period gives a reason, and nobody here is forgotten or contradicted.";
  for (let n = 0; n < 40; n += 1) {
    const h = taken(["nothing", "suspects", "knows"][n % 3]);
    h.pregnancies[0].id = `preg-${n}`;
    h.pregnancies[0].life = { want: "yes" };
    const now = settleExpecting(world(h), DAY, addGameDays(DAY, 230)).world.household;
    const [p] = now.pregnancies;
    const skip = skipHouseholdBlock(now).split("\n");
    assert.ok(skip.find((line) => line.startsWith("Carry")).length + skip.find((line) => line.startsWith("Pregnant")).length <= WAS_RULE.length + `Pregnant (1): ${wasSkip(p)}.`.length);
    const hers = herRecordBlock(now, "Sara Hill").split("\n").find((line) => line.includes(p.due)).slice(2);
    assert.ok(hers.length <= wasHer(p).length, hers);
    assert.ok(!herRecordBlock(now, "Sara Hill").includes("Between them"));
    const own = lines({ household: now }).map((entry) => entry.text);
    assert.ok(own.length > 3);
    const told = [skipHouseholdBlock(now), advisorHouseholdBlock(now, { focus: "What of Sara Hill?" }), recordText(now, "chronicle"), herRecordBlock(now, "Sara Hill"), affairsBlock(now), JSON.stringify(personOf(now, "Sara Hill"))].join("\n");
    for (const text of own) assert.ok(!told.includes(text.slice(0, 40)), text);
    // Born: the line it always had, in no more words.
    const born = settleExpecting(world(now), addGameDays(DAY, 230), addGameDays(DAY, 280)).world.household;
    const birth = born.chronicle.find((entry) => entry.own === "birth");
    assert.match(birth.told, /^Birth: (a girl|a boy|twins|a child) to Sara Hill/);
    assert.ok(birth.told.length <= `Birth: a child to Sara Hill${born.children[0].secret ? ", raised by Tom Hill (secret)" : ", raised by Sara Hill"}; not yet named`.length, birth.told);
    assert.ok(recordText(born, "chronicle").includes(birth.told));
  }
  // One he writes over is his own, and told like any other.
  const one = normalizeHousehold({ chronicle: [{ id: "x", date: DAY, text: "Mia is late.", own: "day" }] });
  assert.ok(!recordText(one, "chronicle").includes("late"));
  assert.ok(recordText(withRecord(one, "chronicle", { id: "x", text: "Mia was late, and we laughed." }), "chronicle").includes("we laughed"));
});

test("his phone's calendar and the page after a skip have the family's days", () => {
  const h = { girlfriends: [{ name: "Mia Torres" }], pregnancies: [carrying("Mia Torres")], children: [{ name: "Leo", mother: "Mia Torres", born: "2013-03-25" }] };
  const scan = stepDate(normalizeHousehold(h).pregnancies[0], "scan");
  const shown = calendarOf(world(h), addGameDays(scan, -5)).days.flatMap((day) => (day.family || []).map((entry) => [day.date, entry.title]));
  assert.ok(shown.some(([date, title]) => date === scan && title === "Mia Torres's first scan"));
  assert.ok(familyDays(world(h), "2016-03-20").some((entry) => entry.title === "Leo's birthday" && entry.sub === "Turns 3"));
  assert.ok(familyDays(world(h), addGameDays(DAY, 279)).some((entry) => entry.title === "Mia Torres's baby is due"));
  assert.equal(calendarOf(world({}), DAY).days.some((day) => "family" in day), false);
  const secret = { ...taken() };
  assert.ok(!familyDays(world(secret), addGameDays(stepDate(normalizeHousehold(secret).pregnancies[0], "scan"), -2)).length, "not his to go to unless she wants him there");
  const before = world(h), to = addGameDays(DAY, 280);
  const after = settleExpecting(before, DAY, to).world;
  const page = familyChanged(before, after, { from: DAY, to });
  assert.match(page[0], /Mia Torres had (a girl|a boy|twins)/);
  const told = withWhatChanged(before, after, { from: DAY, to, round: 2, player: "" });
  assert.equal(whatChangedOn(told, to).find((part) => part.system === "family").lines.length, 3);
});

test("nights are kept with what they came to, and what is not told yet goes with her name", () => {
  const scene = { id: "scene-1", with: ["Mia Torres"], started: DAY, protection: "used", beats: [{ text: "x", acts: ["y"], came: ["Him"] }] };
  const w = world({ log: { nights: [{ name: "Mia Torres", date: DAY, sceneId: "scene-1" }, { name: "Sara Hill", date: DAY }] } });
  assert.deepEqual(normalizeHousehold(withNightCame(w, scene).household).log.nights.map((night) => night.came), ["safe", undefined]);
  assert.equal(withNightCame(w, { ...scene, protection: "none" }).household.log.nights[0].came, "open");
  assert.equal(withNightCame(w, { ...scene, protection: "", beats: [{ text: "x", acts: ["y"], came: [] }] }).household.log.nights[0].came, "no");
  assert.equal(withPersonRenamed({ lovers: [{ name: "Nell Draycott" }], expecting: [{ mother: "Nell Draycott", conceived: DAY }] }, "Nell Draycott", "Nell Marsh").expecting[0].mother, "Nell Marsh");
  assert.equal(withHouseholdSettings({}, { begins: "let" }).settings.begins, "let");
  assert.equal(withHouseholdSettings({}, { begins: "always" }).settings.begins, undefined);
  assert.ok(rollOf("a", "b") === rollOf("a", "b") && rollOf("a", "b") !== rollOf("a", "c"));
  assert.equal(weekOf(carrying("Mia Torres"), addGameDays(DAY, 84)), 12);
  assert.equal(stepDays({ mother: "Ava" }), null);
});

test("nothing is lived of a mother who was under 18, or whose age nobody has written down, whatever wrote her down", () => {
  const due = addGameDays(DAY, 280), end = addGameDays(DAY, 2500), name = "Ann Lee";
  const cases = {
    "a card": [{ people: [{ name, born: "2000-06-01" }] }, false],
    "a year that may still be 17": [{ people: [{ name, born: "1998" }] }, true],
    "a profile": [{ profiles: [{ name, age: "16" }] }, false],
    "her notes": [{ contacts: [{ name, notes: "aged 17" }] }, false],
    "a girlfriend": [{ girlfriends: [{ name, age: "17" }] }, false],
    "one record of two": [{ people: [{ name, born: "1990-01-01" }], profiles: [{ name, age: "15" }] }, false],
    "her card, with her title": [{ people: [{ name: "Dr. Ann Lee", born: "2000-06-01" }] }, false],
    "a card with no age": [{ people: [{ name }] }, true],
    "no record at all": [{}, true],
  };
  for (const [what, [{ people: cards = [], ...h }, asked]] of Object.entries(cases)) {
    const w = { character: { born: "1980-01-01" }, circle: { people: cards }, household: { ...h, pregnancies: [carrying(name, { life: { names: { any: "Rose" }, want: "yes" } })] } };
    assert.deepEqual(familyDays(w, DAY, 300), [], what);
    const panel = expectingOf(w, DAY);
    assert.deepEqual([panel.pregnancies, panel.women, panel.ages], [[], [], asked ? [name] : []], what);
    assert.equal(actExpecting(w, { id: "preg-Ann Lee", do: "there" }, { date: DAY }).world, w, what);
    const done = settleExpecting(w, DAY, end);
    assert.equal(done.births.length, 1, what);
    assert.deepEqual(lines(done.world), [], what);
    const [child] = done.world.household.children;
    assert.deepEqual([child.born, child.life], [due, undefined], `${what}: born as one always was`);
    assert.deepEqual(expectingOf(done.world, end).children, [], what);
    assert.deepEqual(familyDays(done.world, end, 400), [], what);
  }
  // A child from before this: by what her card says of then, not by an age written with no date.
  const child = { name: "Leo", mother: name, born: "2012-03-25" };
  const days = (card, h = {}) => lines(settleExpecting({ circle: { people: card ? [{ name, born: card }] : [] }, household: { ...h, children: [child] } }, DAY, end).world).length;
  assert.ok(days("1990-01-01") > 0);
  assert.equal(days("1996-01-01"), 0);
  assert.equal(days("", { profiles: [{ name, age: "19" }] }), 0);
  // Nor of him.
  assert.deepEqual(lines(settleExpecting({ ...world({ pregnancies: [carrying("Mia Torres")] }), character: { born: "2000-01-01" } }, DAY, due).world), []);
  assert.equal(expectingOf({ ...world({ pregnancies: [carrying("Mia Torres")] }), character: {}, person: { home: "London" } }, DAY).mine, true);
});

test("a partner the story has parted from her, or who has died, works nothing out and does nothing; the screen says so too", () => {
  const at = (days) => addGameDays(DAY, days);
  const seventy = settleExpecting(world(taken()), DAY, at(70)).world;
  const claimed = actExpecting(seventy, { id: seventy.household.pregnancies[0].id, do: "claim" }, { date: at(70) }).world;
  const parted = applyOps(withRecord(claimed.household, "lovers", { id: "lover-Sara", cheatingOn: "" }), [{ kind: "pregnancy", op: "update", fields: { mother: "Sara Hill", kind: "lover" } }], { date: at(75) }).household;
  const done = settleExpecting(world(parted), at(75), at(400)).world;
  assert.equal(done.household.children[0].life.does, undefined);
  const after = lines(done).filter((entry) => entry.date > at(75)).map((entry) => entry.text);
  assert.ok(after.length > 8 && after.every((text) => /^\p{Lu}/u.test(text) && !/Tom|He asked/.test(text)), after.join("\n"));
  assert.deepEqual(expectingOf(done, at(400)).children[0].stands, ["Yours, and nobody says otherwise."]);
  const dies = { people: [...people, { name: "Tom Hill", born: "1980-01-01", status: "dead" }] };
  for (const knows of ["nothing", "suspects", "knows"]) {
    const alone = settleExpecting({ ...world(settleExpecting(world(taken(knows)), DAY, at(100)).world.household), circle: dies }, at(100), at(700)).world;
    assert.ok(lines(alone).every((entry) => entry.date <= at(100) || !/Tom|husband/.test(entry.text)), knows);
    assert.deepEqual([alone.household.children[0].secret, alone.household.children[0].life.lives], [false, "her"]);
  }
  // One he brought up as his own, and has died since: she tells of him as she did, and he is told of as he was.
  const born = settleExpecting(world(taken()), DAY, at(300)).world;
  if (born.household.children[0].secret) {
    const [child] = expectingOf({ ...born, circle: dies }, at(300)).children;
    assert.equal(child.lives, "With Sara");
    assert.ok(!child.choices.some((choice) => ["claim", "test", "quiet"].includes(choice.do)));
  }
});

test("where she has died, or the child has, nothing is made up of them", () => {
  const at = (days) => addGameDays(DAY, days);
  const gone = { people: people.map((person) => (person.name === "Mia Torres" ? { ...person, status: "dead" } : person)) };
  const start = settleExpecting(world({ brides: [{ name: "Mia Torres" }], pregnancies: [carrying("Mia Torres", { kind: "Bride" })] }), DAY, at(100)).world;
  assert.equal(expectingOf({ ...start, circle: gone }, at(100)).pregnancies.length, 0);
  assert.deepEqual(familyDays({ ...start, circle: gone }, at(100), 200), []);
  const after = settleExpecting({ ...start, circle: gone }, at(100), at(2200)).world;
  const said = lines(after).filter((entry) => entry.date > at(100)).map((entry) => entry.text);
  assert.match(said[0], /^Mia Torres's (baby was|twins were) born: a (girl|boy) at/);
  assert.ok(said.length > 6);
  for (const text of said) assert.doesNotMatch(text, /Mia (says|sent|rang|managed|told|has)|from Mia|You were there/, text);
  assert.equal(after.household.children[0].name, "", "his to choose: nobody else puts one on the form");
  const child = { id: "c", name: "Leo Torres", mother: "Mia Torres", born: "2012-03-25", life: { seed: "s|0", sex: "boy", lives: "you" } };
  const lost = { ...world({ children: [child] }), circle: { people: [...people, { name: "Leo Torres", born: "2012-03-25", status: "dead" }] } };
  assert.equal(settleExpecting(lost, DAY, at(4000)).world, lost);
  const [shown] = expectingOf(lost, DAY).children;
  assert.deepEqual([shown.age, shown.lives, shown.stands, shown.choices], [null, "", [], []]);
  assert.deepEqual(familyDays({ ...lost, circle: { people: [...people, { name: "Leo Torres", status: "dead" }] } }, "2016-03-20"), []);
});

test("a child of his is his child at any age, whatever name a card has", () => {
  const child = { id: "c", name: "Rose", mother: "Mia Torres", born: "2016-03-10" };
  const grown = (card, h = {}) => ({ ...world({ children: [child], ...h }), circle: { people: [...people, card] } });
  const gate = (w, name) => sceneGate(w, [name], { date: "2040-01-01" }).ok;
  assert.equal(gate(grown({ name: "Rose", born: "2016-03-10" }), "Rose"), false);
  assert.equal(gate(grown({ name: "Rose Torres", born: "2016-03-10" }), "Rose Torres"), false);
  const renamed = withRenamed(grown({ name: "Rose", born: "2016" }), "Rose", "Rosie Torres");
  assert.equal(renamed.household.children[0].name, "Rosie Torres");
  assert.equal(gate({ ...renamed, circle: { people: [...people, { name: "Rosie Torres", born: "2016" }] } }, "Rosie Torres"), false);
  // A namesake is nobody's child, and her new name is hers alone.
  assert.equal(withRenamed(grown({ name: "Rose", born: "1990-01-01" }), "Rose", "Rose Vale").household.children[0].name, "Rose");
  assert.equal(gate(grown({ name: "Rose Vale", born: "1990-01-01" }), "Rose Vale"), true);
  // Nor is anything lived of his own family; his wife is his wife, however her card is filed.
  const filed = (title, h) => settleExpecting({ character: { born: "1990-01-01" }, circle: { people: [{ name: "Mia Torres", born: "1992-02-02", title, stage: "family" }] }, household: { ...h, pregnancies: [carrying("Mia Torres")] } }, DAY, addGameDays(DAY, 300)).world;
  assert.equal(lines(filed("His cousin", { lovers: [{ name: "Mia Torres" }] })).length, 0);
  assert.ok(lines(filed("", { brides: [{ name: "Mia Torres" }] })).length > 8);
  assert.deepEqual(expectingOf(grown({ name: "Rose Torres", born: "2016-03-10" }, { lovers: [{ name: "Rose Torres" }] }), "2040-01-01").women, []);
});

test("small things: her first name past a title, a line said once a day, one birthday a child, and no empty profile", () => {
  const lady = { name: "Lady Eva Marsh", born: "1990-01-01" };
  const told = lines(settleExpecting({ ...world({ children: [{ name: "Ivy", mother: lady.name, born: "2015-12-01" }] }), circle: { people: [lady] } }, DAY, "2018-01-01").world);
  assert.ok(told.length > 3 && told.every((entry) => !/\bLady\b/.test(entry.text)));
  const w = settleExpecting(world({ pregnancies: [carrying("Mia Torres")] }), DAY, addGameDays(DAY, 70)).world, date = addGameDays(DAY, 70);
  const press = (from, what) => actExpecting(from, { id: "preg-Mia Torres", do: what }, { date }).world;
  assert.equal(lines(press(press(press(w, "there"), "there"), "there")).length, lines(w).length + 1);
  const born = { name: "Leo", mother: "Mia Torres", born: "2013-03-25" };
  assert.deepEqual(familyDays({ ...world({ children: [born] }), circle: { people: [...people, { name: "Leo Torres", born: "2013-03-25" }] } }, "2016-03-20"), []);
  const on = withBirthControl({ lovers: [{ name: "Mia Torres" }] }, "Mia Torres", true);
  assert.doesNotMatch(recordText(on, "profiles"), /Mia/);
  assert.deepEqual(withBirthControl(on, "Mia Torres", false).profiles, []);
  assert.equal(withBirthControl(withBirthControl({ profiles: [{ name: "Mia Torres", notes: "Likes tea" }] }, "Mia Torres", true), "Mia Torres", false).profiles[0].notes, "Likes tea");
  // Inside a scene, where the block says nothing of filing, it is no longer than it was.
  const known = normalizeHousehold({ pregnancies: [carrying("Mia Torres", { life: { sexes: ["girl"] } })] });
  assert.match(advisorHouseholdBlock(known, { filing: false }), /Pregnant: Mia Torres, due 2016-10-07 \|/);
  assert.match(advisorHouseholdBlock(known), /due 2016-10-07 \(girl\)/);
});

test("where her husband goes over one child, his others by her go on living with her; and with him once she does", () => {
  const at = (days) => addGameDays(DAY, days);
  const louis = { id: "louis", name: "Louis Hill", mother: "Sara Hill", born: "2013-12-31", secret: true, raisedBy: "Tom Hill" };
  let seen = 0;
  for (let n = 0; n < 60 && seen < 3; n += 1) {
    const h = taken("knows");
    h.pregnancies[0].id = `preg-${n}`;
    const start = world({ ...h, children: [louis] });
    const done = settleExpecting(start, DAY, at(1100)).world;
    const [first] = done.household.children, shown = expectingOf(done, at(1100)).children[0];
    const does = done.household.children.at(-1).life.does;
    if (!["left", "parted"].includes(does)) { assert.equal(shown.lives, "With Sara and Tom Hill"); continue; }
    seen += 1;
    assert.equal(first.life.lives, "her");
    assert.equal(shown.lives, "With Sara");
    assert.equal(shown.knows, "Does not know you are the father");
    assert.ok(!lines(done).some((entry) => /^Louis.* rang you/.test(entry.text)), "he has nobody to ring");
    const wed = { ...done, household: { ...done.household, brides: [{ name: "Sara Hill" }] } };
    assert.equal(expectingOf(wed, at(1100)).children[0].lives, "With you");
  }
  assert.equal(seen, 3);
});
