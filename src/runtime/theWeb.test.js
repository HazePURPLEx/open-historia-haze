/*! Open Historia — tests for the Architect's web © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run the tests: node --test src/runtime/theWeb.test.js
import test from "node:test";
import { ageOn } from "./ages.js";
import { withSaidAge } from "./saidAge.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CIRCLE_MOST } from "./circle.js";
import { withRecord } from "./household.js";
import { undoRecordChange, withRecordChange } from "./recordChanges.js";
import { CLOSE, DOORS, HIS, INSIDE, LOCAL, NATIONAL, REGIONAL, STUDIED, TEMPTED, WORLD, classed, doorAt, doorsAtWork, introducedBy, normalizeWeb, offWeb, openDoors, placeFrom, putOnWeb, warmed, webGate, withClass, withJob, withLearned, withoutClass, womanOf, womenOf } from "./theWeb.js";
import { countryNow } from "./votes.js";
import { barValue } from "./yourStats.js";

const DAY = "2016-03-01", LONDON = "United Kingdom|London", UK = "United Kingdom";
const card = (name, more = {}) => ({ id: name.toLowerCase().replace(/ /g, "-"), name, group: "people", born: "1984-05-02", ...more });
const world = (people = [], more = {}) => ({ person: { name: "Nat Bryce", home: UK, stats: [], values: {} }, character: { born: "1990-01-01" }, household: {}, circle: { people }, ...more });
const must = (done) => { assert.equal(done.problem, ""); return done.world; };
const affair = (w, name) => ({ ...w, household: withRecord(w.household, "lovers", { name, status: "ongoing", firstNight: DAY }) });
// One who works for him: put there, his, and her door open.
const inside = (w, name, what, job = "open") => must(withJob(affair(must(putOnWeb(w, name, what, { date: DAY })), name), name, job, { date: DAY }));

test("a new game has nobody on it, and the scenario neither", () => {
  assert.deepEqual(womenOf(world()), []); assert.deepEqual(womenOf({}), []); assert.deepEqual(doorsAtWork(world(), { country: UK }), {}); assert.deepEqual(normalizeWeb(undefined), { women: [], classes: [] });
  for (const file of ["world.md", "advisor.md", "summary.md"]) assert.doesNotMatch(readFileSync(new URL(`../../scripts/scenarios/rise-to-power/${file}`, import.meta.url), "utf8"), /on (his|your) web/i);
});
test("he puts her there and says what she is, how high and where; nothing is guessed", () => {
  const plain = must(putOnWeb(world([card("Dana Holt", { role: "Police commander", where: "London" })]), "Dana Holt", {}, { date: DAY })), her = womanOf(plain, "dana holt");
  assert.deepEqual([her.class, her.level, her.step, her.on, her.place.country], ["", 0, 1, DAY, ""], "a police commander is nobody special till he says so");
  const w = must(classed(plain, "Dana Holt", { class: "police", level: REGIONAL, place: "London" })); assert.deepEqual([womanOf(w, her.id).class, womanOf(w, her.id).level, womanOf(w, her.id).place.province], ["police", REGIONAL, LONDON]);
  assert.match(classed(w, her.id, { class: "sorcery" }).problem, /class/); assert.match(classed(w, her.id, { level: LOCAL }).problem, /town or borough/); assert.match(classed(w, her.id, { place: "Zzyzx hollow" }).problem, /doesn't know/); assert.match(putOnWeb(w, "Dana Holt").problem, /already/);
  const moved = must(classed(w, her.id, { level: LOCAL, place: "Hackney" })); assert.equal(womanOf(moved, her.id).place.area, placeFrom("Hackney").area); assert.equal(womanOf(moved, her.id).place.province, LONDON);
  assert.deepEqual(womenOf(offWeb(moved, "Dana Holt")), []); assert.equal(moved.circle.people.length, 1, "her card stays");
});
test("places: a borough, a town in his own country, a region and a country abroad", () => {
  assert.deepEqual(placeFrom("Leeds", UK), { country: UK, province: `${UK}|Yorkshire`, area: "", town: "Leeds" }); assert.deepEqual(placeFrom("Bavaria"), { country: "Germany", province: "Germany|Bavaria", area: "", town: "" });
  assert.deepEqual(placeFrom("France"), { country: "France", province: "", area: "", town: "" }); assert.equal(placeFrom("Birmingham, United States", UK).province, "United States|Alabama"); assert.equal(placeFrom("nowhere known"), null);
});
test("the gate stands at every step: her age, his child, his family, somebody real, and one who turns out to be under 18", () => {
  const w = world([card("Amy Vale", { born: "" }), card("Lily Stone", { born: "2001-01-01" }), card("Rose Bryce", { title: "his sister", stage: "family" }), card("Mia Stone")]);
  assert.deepEqual(putOnWeb(w, "Amy Vale", {}, { date: DAY }).needsAge, ["Amy Vale"]); assert.match(putOnWeb(w, "Lily Stone", {}, { date: DAY }).problem, /under 18/); assert.match(putOnWeb(w, "Rose Bryce", {}, { date: DAY }).problem, /family/);
  assert.match(putOnWeb(w, "Theresa May", {}, { date: DAY }).problem, /can't be on your web/); assert.deepEqual(putOnWeb(w, "Theresa May", {}, { date: DAY }).world, w);
  const on = must(putOnWeb(w, "Mia Stone", {}, { date: DAY })), young = { ...on, circle: { people: on.circle.people.map((one) => (one.name === "Mia Stone" ? { ...one, born: "2000-06-01" } : one)) } };
  assert.match(warmed(young, "Mia Stone", "much warmer", { date: DAY }).problem, /under 18/); assert.equal(womanOf(young, "Mia Stone").warmth, 0); assert.match(withJob(affair(young, "Mia Stone"), "Mia Stone", "open", { date: DAY }).problem, /under 18/);
  const child = { ...on, household: withRecord({}, "children", { name: "Mia Stone", mother: "Ana", born: "1984-05-02" }) }; assert.match(warmed(child, "Mia Stone", "warmer", { date: DAY }).problem, /your child/);
});
test("an age he says as he puts her on is written on her card, and one under 18 leaves everything as it was", () => {
  const w = world([card("Amy Vale", { born: "" })]), put = (now, name, age) => putOnWeb(withSaidAge(now, name, age, DAY), name, {}, { date: DAY });
  const on = must(put(w, "Amy Vale", "34"));
  assert.equal(womanOf(on, "Amy Vale").name, "Amy Vale"); assert.equal(ageOn(on.circle.people[0].born, DAY), 34);
  assert.match(put(w, "Amy Vale", "16").problem, /under 18/);
  // Somebody with no card yet gets one, and isn't asked for again.
  const new1 = must(put(w, "Jo Hart", "41")); assert.ok(webGate(new1, "Jo Hart", { date: DAY }).ok);
  // Nothing said is nothing changed, and a birth date she has stays hers.
  assert.equal(withSaidAge(w, "Amy Vale", "", DAY), w);
  assert.equal(withSaidAge(world([card("Eve Lyn")]), "Eve Lyn", "50", DAY).circle.people[0].born, "1984-05-02");
});

test("she warms by her own word, once a day, a better one making up the rest; learning is a step; nothing takes any away", () => {
  let w = must(putOnWeb(world([card("Dana Holt")]), "Dana Holt", {}, { date: DAY })); const step = () => womanOf(w, "Dana Holt").step, go = (word, date) => { const done = warmed(w, "Dana Holt", word, { date }); w = done.world; return done.gained; };
  w = withLearned(w, "Dana Holt", { missing: "nobody asks what she thinks", likes: "old cars" }); assert.equal(step(), STUDIED); assert.equal(womanOf(w, "Dana Holt").learned.likes, "old cars");
  assert.deepEqual([go("same", "2016-03-02"), go("warmer", "2016-03-02"), go("warmer", "2016-03-02"), go("colder", "2016-03-02")], [3, 7, 0, 0]); assert.equal(womanOf(w, "Dana Holt").warmth, 10);
  assert.equal(go("adores him", "2016-03-03"), 0); go("much warmer", "2016-03-03"); assert.equal(step(), CLOSE); go("much warmer", "2016-03-04"); go("warmer", "2016-03-05"); assert.equal(step(), TEMPTED); assert.equal(go("colder", "2016-03-06"), 0); assert.equal(womanOf(w, "Dana Holt").warmth, 60);
  for (let day = 7; day < 28; day += 1) go("much warmer", `2016-03-${String(day).padStart(2, "0")}`); assert.deepEqual([womanOf(w, "Dana Holt").warmth, step()], [100, TEMPTED], "his only when she is");
  const charming = { ...must(putOnWeb(world([card("Dana Holt")]), "Dana Holt", {}, { date: DAY })) }; charming.person = { ...charming.person, stats: [{ key: "charm", label: "Charm", max: 100 }], values: { charm: 100 } }; assert.equal(barValue(charming, "charm"), 100); assert.equal(warmed(charming, "Dana Holt", "warmer", { date: DAY }).gained, 15);
});
test("she works for him only once she is his, and one who was his already joins with one press", () => {
  const w = must(putOnWeb(world([card("Dana Holt"), card("Tessa Reeve")]), "Dana Holt", { class: "police", level: NATIONAL, place: UK }, { date: DAY }));
  assert.match(withJob(w, "Dana Holt", "open", { date: DAY }).problem, /isn't yours yet/); const hers = affair(w, "Dana Holt"); assert.equal(womanOf(hers, "Dana Holt").step, HIS);
  assert.match(withJob(hers, "Dana Holt", "watch", { date: DAY, watches: "Tessa Reeve" }).problem, /isn't on your web/);
  const works = must(withJob(must(putOnWeb(hers, "Tessa Reeve", {}, { date: DAY })), "Dana Holt", "watch", { date: DAY, watches: "Tessa Reeve" })); assert.deepEqual([womanOf(works, "Dana Holt").step, womanOf(works, "Dana Holt").watches], [INSIDE, "tessa-reeve"]); assert.deepEqual(openDoors(works), []);
  const open = must(withJob(works, "Dana Holt", "open", { date: "2016-04-01" })); assert.equal(openDoors(open).length, 1); assert.equal(womanOf(open, "Dana Holt").jobSince, "2016-04-01");
  const over = { ...open, household: withRecord(open.household, "lovers", { ...open.household.lovers[0], status: "ended" }) }; assert.deepEqual(openDoors(over), []); assert.equal(womanOf(over, "Dana Holt").step, 1);
  assert.deepEqual(openDoors({ ...open, circle: { people: open.circle.people.map((one) => ({ ...one, status: "dead" })) } }), []);
});
test("each level works where it should and nowhere else", () => {
  const people = ["Lo Cal", "To Wen", "Re Gion", "Na Tion", "Wo Rld"].map((name) => card(name)), at = (level, place) => inside(world(people), people[level].name, { class: "police", level: Math.max(1, level), place });
  const works = (w, place) => doorAt(w, "police", placeFrom(place, UK)).level;
  const borough = at(0, "Hackney"); assert.deepEqual(["Hackney", "Camden", "London", "Leeds", "United Kingdom", "France"].map((one) => works(borough, one)), [LOCAL, 0, 0, 0, 0, 0]);
  const town = at(1, "Leeds"); assert.deepEqual(["Leeds", "York", "Yorkshire", "Hackney", "France"].map((one) => works(town, one)), [LOCAL, 0, 0, 0, 0]);
  const region = at(2, "Leeds"); assert.deepEqual(["Leeds", "Yorkshire", "Hackney", "United Kingdom", "Bavaria"].map((one) => works(region, one)), [REGIONAL, REGIONAL, 0, 0, 0]);
  const nation = at(3, UK); assert.deepEqual(["Leeds", "Hackney", "United Kingdom", "France", "Bavaria"].map((one) => works(nation, one)), [NATIONAL, NATIONAL, NATIONAL, 0, 0]);
  const anywhere = at(4, ""); assert.deepEqual(["Hackney", "France", "Bavaria"].map((one) => works(anywhere, one)), [WORLD, WORLD, WORLD]);
  assert.equal(doorAt(nation, "media", { country: UK }).level, 0, "her own door and no other");
});
test("a country renamed, or made part of his own under a new name, keeps her door open", () => {
  const before = inside(world([card("Dana Holt")]), "Dana Holt", { class: "police", level: NATIONAL, place: UK }), w = { ...before, polityOverrides: { "New Albion": { code: "New Albion", name: "New Albion", aliases: [], formerNames: [UK], status: "active" } }, regionOwnershipOverrides: { a: "New Albion" } };
  assert.equal(countryNow(w, UK), "New Albion"); for (const country of ["New Albion", UK]) assert.equal(doorAt(w, "police", { country }).level, NATIONAL); assert.equal(doorAt(w, "police", { province: LONDON }).level, NATIONAL); assert.equal(doorAt(w, "police", { country: "France" }).level, 0);
});
test("a class of his own opens what it helps with, and without it she is nobody special", () => {
  const made = withClass(world([card("Fleur Aubry")]), { name: "Sport", helps: "fame" }), id = made.id; assert.equal(made.problem, ""); const w = inside(made.world, "Fleur Aubry", { class: id, level: NATIONAL, place: "France" });
  assert.equal(doorAt(w, "fame", { country: "France" }).level, NATIONAL); assert.match(withClass(w, { name: "sport", helps: "law" }).problem, /called/); assert.match(withClass(w, { name: "Police", helps: "law" }).problem, /called/); assert.match(withClass(w, { name: "Royalty" }).problem, /helps/);
  const changed = must(withClass(w, { id, name: "Sport", helps: "media" })); assert.deepEqual(Object.keys(doorsAtWork(changed, { country: "France" })), ["media"]); const gone = withoutClass(changed, id); assert.equal(womanOf(gone, "Fleur Aubry").class, ""); assert.deepEqual(doorsAtWork(gone, { country: "France" }), {});
});
test("two in one place: the best counts, half as strong again; who introduced whom is kept", () => {
  let w = inside(world([card("Dana Holt"), card("Tessa Reeve")]), "Dana Holt", { class: "media", level: REGIONAL, place: "London" }); assert.equal(doorAt(w, "media", { province: LONDON }).strength, 1);
  w = inside(w, "Tessa Reeve", { class: "media", level: NATIONAL, place: UK, by: "Dana Holt" }); assert.deepEqual(doorAt(w, "media", { province: LONDON }), { level: NATIONAL, strength: 1.5, women: ["dana-holt", "tessa-reeve"] }); assert.equal(doorAt(w, "media", placeFrom("Leeds", UK)).strength, 1);
  assert.deepEqual(introducedBy(w, "dana-holt").map((one) => one.name), ["Tessa Reeve"]);
});
test("sixty women in five countries, and the rest of his people keep their room", () => {
  const lands = [UK, "France", "Germany", "Spain", "Italy"], doors = Object.keys(DOORS), names = Array.from({ length: 60 }, (_, n) => `Woman ${n}`); let w = world([...Array.from({ length: 400 }, (_, n) => card(`Somebody ${n}`))]);
  for (const [n, name] of names.entries()) { w = must(putOnWeb({ ...w, circle: { people: [...w.circle.people, card(name)] } }, name, { class: doors[n % 10], level: NATIONAL, place: lands[n % 5] }, { date: DAY })); w = must(withJob(affair(w, name), name, "open", { date: DAY })); }
  assert.equal(womenOf(w).length, 60); assert.equal(w.circle.people.length, 460); assert.ok(CIRCLE_MOST.people >= 460 + 400); for (const country of lands) assert.equal(Object.values(doorsAtWork(w, { country })).reduce((sum, one) => sum + one.women.length, 0), 12); assert.deepEqual(doorsAtWork(w, { country: "Poland" }), {});
});
test("what changed is told, and an Undo puts it back; a card renamed takes her place along", () => {
  const before = { ...world([card("Dana Holt")]), recordChanges: [] }, w = must(putOnWeb(before, "Dana Holt", { class: "police", level: REGIONAL, place: "London" }, { date: DAY })), kept = withRecordChange(before, w, { id: "one", date: DAY, player: "Nat Bryce" });
  assert.deepEqual(kept.recordChanges[0].notes, ["Dana Holt is on your web: Police, regional, London"]); const back = undoRecordChange(kept, "one"); assert.equal(back.blocked, ""); assert.deepEqual(womenOf(back.world), []);
  const renamed = { ...w, circle: { people: w.circle.people.map((one) => ({ ...one, name: "Dana Moor" })) } }; assert.equal(womanOf(renamed, "Dana Moor").class, "police");
});
test("a city that shares its region's name is a town for a local woman, and a region for one above it; London is asked for its borough", () => {
  const there = () => world([{ id: "dana-holt", name: "Dana Holt", group: "people", born: "1986-05-02" }]);
  for (const [city, province] of [["Berlin", "Germany|Berlin"], ["New York", "United States|New York"], ["Moscow", "Russia|Moscow"], ["Tokyo", "Japan|Tokyo"]]) {
    const on = putOnWeb(there(), "Dana Holt", { class: "police", level: LOCAL, place: city }, { date: "2016-01-01" }); assert.equal(on.problem, "", city); assert.deepEqual([womanOf(on.world, "Dana Holt").place.province, womanOf(on.world, "Dana Holt").place.town], [province, city]);
    const above = putOnWeb(there(), "Dana Holt", { class: "police", level: REGIONAL, place: city }, { date: "2016-01-01" }).world; assert.equal(womanOf(above, "Dana Holt").place.town, ""); assert.equal(womanOf(classed(above, "Dana Holt", { level: LOCAL }).world, "Dana Holt").place.town, city);
  }
  for (const whole of ["London", "Bavaria"]) assert.match(putOnWeb(there(), "Dana Holt", { class: "police", level: LOCAL, place: whole }, { date: "2016-01-01" }).problem, /town or borough/, whole);
});
