/*! Open Historia — those who grow no older © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { ageNow, ageOn, hasStopped, STOPS_FROM } from "../../ages.js";
import { normalizeCharacter } from "../../character.js";
import { normalizeCircle, withPerson } from "../../circle.js";
import { normalizeHousehold } from "../../household.js";
import { undoRecordChange, withRecordChange } from "../../recordChanges.js";
import { ageSaid, sceneGate } from "../../sceneGate.js";
import { olderThanHim } from "../../sceneNight.js";
import { AGELESS, agelessNot, agelessOnes, HIM, mayBeAgeless, withAgeless } from "./ageless.js";

const DAY = "2030-06-15", LATER = "2090-06-15", when = { date: DAY, round: 9 };
const card = (name, born, more = {}) => ({ id: name.toLowerCase().replace(/\W/g, "-"), name, status: "active", stage: "friend", ...(born ? { born } : {}), ...more });
const game = (people = [], more = {}) => ({ character: { born: "1990-01-01" }, circle: { people }, hisSpace: { age: { tree: { found: [{ name: AGELESS, on: "2030-01-01" }] } } }, ...more });
const may = (world, name, date = DAY) => !agelessNot(world, normalizeCircle(world.circle).people.find((one) => one.name === name).id, date);
const given = (world, id) => { const done = withAgeless(world, id, when); assert.equal(done.problem, undefined, done.problem); return done.world; };

test("21 by the day they were born, on that very day and not the day before", () => {
  const world = game([card("Ann", "2009-06-15"), card("Bea", "2009-06-16")]);
  assert.deepEqual([may(world, "Ann"), may(world, "Bea"), may(world, "Ann", "2030-06-14"), may(world, "Bea", "2030-06-16")], [true, false, false, true]); assert.deepEqual(mayBeAgeless(world, DAY).map((one) => [one.name, one.age]), [["Ann", STOPS_FROM]]);
  const no = withAgeless(world, "bea", when); assert.match(no.problem, /21 or older/); assert.equal(no.world, world);
});

test("a year alone counts as the youngest it can mean, and an age that isn't known is never guessed", () => {
  const world = game([card("Ann", "2009"), card("Bea", "2008"), card("Cat"), card("Eve", "sometime")]); assert.deepEqual(mayBeAgeless(world, DAY).map((one) => one.name), ["Bea"]);
  // An age only typed about somebody isn't a day they were born.
  const typed = game([card("Ann")], { household: { girlfriends: [{ name: "Ann", age: "34" }] } }); assert.equal(may(typed, "Ann"), false);
});

test("nobody whose records don't agree: any one of them under 21 and it is no", () => {
  const born = "1995-01-01"; for (const household of [{ girlfriends: [{ name: "Ann", age: "20" }] }, { profiles: [{ name: "Ann", age: "17" }] }, { children: [{ id: "c", name: "Ann", born: "2015-01-01", mother: "X" }] }, { children: [{ id: "c", name: "Ann", mother: "X" }] }]) assert.equal(may(game([card("Ann", born)], { household }), "Ann"), false, JSON.stringify(household));
  assert.equal(may(game([card("Ann", born)], { household: { girlfriends: [{ name: "Ann", age: "35" }] } }), "Ann"), true);
});

test("never a child of his; a grown one by both their records, on both of them", () => {
  const world = game([card("Ann Vale", "2015-02-02"), card("Tom Vale", "2005-02-02")], { household: { children: [{ id: "a", name: "Ann", born: "2015-02-02", mother: "X" }, { id: "t", name: "Tom", born: "2005-02-02", mother: "X" }] } });
  assert.deepEqual([may(world, "Ann Vale"), may(world, "Tom Vale")], [false, true]);
  const now = given(world, "tom-vale"), child = normalizeHousehold(now.household).children.find((one) => one.name === "Tom"); assert.equal(child.stopped, DAY); assert.equal(ageNow(child, LATER), 25); assert.equal(now.household.children[0].stopped, undefined);
  // And his own child stays what they are to every check, however old.
  assert.equal(ageSaid(now, "Tom", { date: LATER }), ageSaid(world, "Tom", { date: LATER }));
});

test("only the day is kept: the age stays from then on, and what they were born is as it was", () => {
  const world = game([card("Ann", "2000-01-01")]), now = given(given(world, "ann"), HIM), ann = now.circle.people[0]; assert.deepEqual(ann, { ...world.circle.people[0], stopped: DAY }); assert.deepEqual(now.character, { born: "1990-01-01", stopped: DAY });
  assert.deepEqual([ageNow(ann, "2030-01-01"), ageNow(ann, DAY), ageNow(ann, LATER), ageOn(ann.born, LATER)], [30, 30, 30, 90]); assert.equal(ageNow(now.character, LATER), 40);
  assert.deepEqual(agelessOnes(now, LATER).map((one) => one.age), [30]); assert.match(withAgeless(now, "ann", when).problem, /already/); assert.match(withAgeless(now, HIM, when).problem, /already/);
  assert.equal(normalizeCircle(now.circle).people[0].stopped, DAY); assert.equal(normalizeCharacter(now.character).stopped, DAY);
  // Somebody else's word about them later (the story, the AI) can't take it away or give it.
  const edited = withPerson(now.circle, { name: "Ann", notes: "Met again" }); assert.equal((edited.circle || edited).people[0].stopped, DAY);
  const told = withPerson(world.circle, { name: "Ann", stopped: DAY }); assert.equal((told.circle || told).people[0].stopped, undefined);
});

test("a day that doesn't hold counts for nothing: stopped before 21, or born changed since", () => {
  for (const born of ["2012-01-01", "2009", ""]) { const one = { born, stopped: DAY }; assert.equal(hasStopped(one), false); assert.equal(ageNow(one, LATER), ageOn(born, LATER)); }
  // A birth put right to a child's, after it was given: a child they are, to everything.
  const child = game([card("Ann", "2020-01-01", { stopped: DAY })]); assert.equal(ageNow(child.circle.people[0], "2032-01-01"), 12); assert.equal(sceneGate(child, ["Ann"], { date: "2032-01-01" }).ok, false);
});

test("no check on an age comes out differently because of it, on any day, for anybody", () => {
  const births = ["", "1950-05-05", "1990-01-01", "2005", "2008-06-15", "2009-06-15", "2009-06-16", "2012-06-15", "2013-01-01", "2020-01-01"], days = [DAY, "2030-06-16", "2031-01-01", "2040-01-01", LATER];
  for (const born of births) for (const date of days) {
    const plain = game([card("Ann", born)]), marked = game([card("Ann", born, { stopped: DAY })], { character: { born: "1990-01-01", stopped: DAY } }), at = `${born} on ${date}`;
    assert.equal(ageSaid(marked, "Ann", { date }), ageSaid(plain, "Ann", { date }), at); assert.deepEqual(sceneGate(marked, ["Ann"], { date }), sceneGate(plain, ["Ann"], { date }), at); assert.equal(olderThanHim(marked, "Ann", date), olderThanHim(plain, "Ann", date), at);
    // What is shown is never below 21 where it differs from the truth.
    const shown = ageNow(marked.circle.people[0], date); if (shown !== ageOn(born, date)) assert.ok(shown >= STOPS_FROM, at);
  }
  // The files that ask whether somebody is grown read the birth alone.
  for (const file of ["sceneGate.js", "pathOrders.js", "pathChapters.js", "relationshipDecisions.js", "privateContinuity.js", "sceneDrive.js", "sceneNight.js"]) assert.ok(!/ageNow|hasStopped|surelyGrown/.test(fs.readFileSync(new URL(`../../${file}`, import.meta.url), "utf8")), file);
});

test("not before it is found, not for the dead or a stranger, and himself only by his own date of birth", () => {
  const none = game([card("Ann", "1990-01-01")]); none.hisSpace.age.tree.found = []; assert.match(withAgeless(none, "ann", when).problem, /need No More Ageing/); assert.deepEqual(mayBeAgeless(none, DAY), []);
  assert.equal(may(game([card("Ann", "1990-01-01", { status: "dead" })]), "Ann"), false); assert.match(withAgeless(game(), "nobody", when).problem, /somebody you know/);
  assert.match(withAgeless(game([], { character: {} }), HIM, when).problem, /date of birth/); assert.match(withAgeless(game([], { character: { born: "2012-01-01" } }), HIM, when).problem, /21/);
});

test("Undo takes it back, to the byte", () => {
  const plain = game([card("Ann", "1990-01-01")]), was = { ...plain, circle: normalizeCircle(plain.circle), character: normalizeCharacter(plain.character) }, now = withRecordChange(was, given(given(was, "ann"), HIM), { source: "You (Space)", date: DAY, round: 9, player: "Zed Smith" }), back = undoRecordChange(now, now.recordChanges?.at?.(-1)?.id || now.recordChanges?.entries?.at(-1)?.id), world = back.world || back;
  assert.equal(JSON.stringify([world.circle, world.character]), JSON.stringify([was.circle, was.character]));
});

test("a grown grandchild has it as a grown child does, on both their records, and one still young never", () => {
  const family = [{ id: "a", name: "Ada Hale", born: "2005-02-02", parents: ["Tom", "Jo Hale"] }, { id: "b", name: "Bea Hale", born: "2015-02-02", parents: ["Tom", "Jo Hale"] }];
  const world = game([card("Ada Hale", "2005-02-02"), card("Bea Hale", "2015-02-02")], { household: { children: [], family } });
  assert.deepEqual(mayBeAgeless(world, DAY).map((one) => one.name), ["Ada Hale"]);
  const now = given(world, "ada-hale"), rows = normalizeHousehold(now.household).family; assert.deepEqual(rows.map((one) => one.stopped), [DAY, undefined]); assert.equal(ageNow(rows[0], LATER), 25);
  assert.equal(may(game([card("Bea Hale", "1995-02-02")], { household: { family } }), "Bea Hale"), false, "two records that don't agree");
});
