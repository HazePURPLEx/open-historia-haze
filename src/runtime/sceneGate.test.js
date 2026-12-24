// Run: node --test src/runtime/sceneGate.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { kinOf } from "./circle.js";
import { herBedroomBlock, herRecordBlock, normalizeHousehold } from "./household.js";
import { syncPeople, withRenamed } from "./people.js";
import { sceneGate } from "./sceneGate.js";

const DATE = "2040-06-01";
const card = (name, more = {}) => ({ name, born: "2005-01-01", ...more });
const world = (people, household = {}) => ({ character: { born: "1997-03-19" }, circle: { people }, household });
const gate = (people, household, name = people[0]?.name) => sceneGate(world(people, household), [name], { date: DATE });

test("an age known to be 18 or over, and nothing less, on whichever record has it", () => {
  assert.equal(gate([card("Ann Lee")]).ok, true);
  assert.deepEqual(gate([card("Ann Lee", { born: "" })]).needsAge, ["Ann Lee"]);
  assert.deepEqual(gate([], {}, "Ann Lee").needsAge, ["Ann Lee"]);
  assert.deepEqual(gate([card("Ann Lee", { born: "2022" })]).needsAge, ["Ann Lee"], "a year alone may still be 17");
  for (const [people, household] of [
    [[card("Ann Lee", { born: "2024-01-01" })], {}],
    [[card("Ann Lee")], { profiles: [{ name: "Ann Lee", age: "16" }] }],
    [[card("Ann Lee")], { girlfriends: [{ name: "Ann Lee", age: "17" }] }],
    [[card("Ann Lee")], { contacts: [{ name: "Ann Lee", notes: "aged 17" }] }],
    [[card("Dr. Ann Lee", { born: "2024-01-01" })], {}],
  ]) assert.deepEqual([gate(people, household, "Ann Lee").ok, gate(people, household, "Ann Lee").needsAge], [false, []]);
  // Nor is anything of the bedroom put to her own chat.
  const h = (age) => ({ bedroom: { rules: "Their own words." }, contacts: [{ name: "Ann Lee" }], profiles: [{ name: "Ann Lee", age }] });
  assert.notEqual(herBedroomBlock(h("26"), "Ann Lee"), "");
  assert.equal(herBedroomBlock(h("16"), "Ann Lee"), "");
  assert.ok(herRecordBlock(h("16"), "Ann Lee").length < herRecordBlock(h("26"), "Ann Lee").length);
});

test("a child of his is his child at any age, whatever name a card has", () => {
  const child = { name: "Rose", mother: "Mia Torres", born: "2016-03-10" };
  const refused = (people, name) => { const said = gate(people, { children: [child] }, name); return !said.ok && said.problem.endsWith("is your child."); };
  assert.ok(refused([card("Rose", { born: "2016-03-10" })]));
  assert.ok(refused([card("Rose Torres", { born: "2016-03-10" })]));
  assert.ok(refused([card("Rosie Torres", { born: "2016-03-10" })]), "by the day");
  assert.ok(refused([card("Rose Torres", { born: "2017" })]), "where the card has no more than a year");
  const before = world([card("Rose", { born: "2016" })], { children: [child] });
  const after = withRenamed(before, "Rose", "Rosie Vale");
  assert.equal(after.household.children[0].name, "Rosie Vale");
  assert.equal(sceneGate({ ...after, circle: { people: [card("Rosie Vale", { born: "2016" })] } }, ["Rosie Vale"], { date: DATE }).ok, false);
  // A namesake is nobody's child: she keeps her own name, and so does his daughter.
  assert.equal(gate([card("Rose Vale", { born: "2005-01-01" })], { children: [child] }).ok, true);
  assert.equal(withRenamed(world([card("Rose", { born: "2005-01-01" })], { children: [child] }), "Rose", "Rose Vale").household.children[0].name, "Rose");
});

test("nobody of his family, by their card's own word for who they are to him", () => {
  const blood = [{ title: "His mother" }, { title: "His aunt", stage: "family" }, { title: "His younger sister, a nurse" }, { role: "His sister" }, { relationship: "his cousin" }, { title: "His half-sister" }, { title: "His stepdaughter" }, { title: "His niece" }];
  for (const more of blood) {
    assert.equal(kinOf(more), "blood", JSON.stringify(more));
    for (const household of [{}, { girlfriends: [{ name: "Ann Lee" }] }]) assert.deepEqual([gate([card("Ann Lee", more)], household).ok, gate([card("Ann Lee", more)], household).problem], [false, "Ann Lee is family."], JSON.stringify(more));
  }
  // Filed under family and no more said, or of it by marriage; and a name that is only the word.
  for (const more of [{ stage: "family" }, { title: "Cousin" }, { title: "His mother-in-law" }, { title: "His stepsister" }]) assert.equal(gate([card("Ann Lee", more)]).ok, false, JSON.stringify(more));
  assert.equal(gate([], { profiles: [{ name: "Mum", age: "52" }] }, "Mum").ok, false);
  // What only sounds like it is nobody's of his.
  for (const more of [{ title: "Banker's daughter" }, { role: "Mother of two" }, { role: "Sister at St Mary's" }, { title: "Tom's sister" }, { role: "Mother" }, { notes: "like a sister to him" }, { title: "His assistant", role: "Daughter of a judge" }]) {
    assert.equal(kinOf(more), "", JSON.stringify(more));
    assert.equal(gate([card("Ann Lee", more)]).ok, true, JSON.stringify(more));
  }
});

test("his own wife, girlfriend or lover is never kept from him by how her card is filed", () => {
  const his = { bride: { brides: [{ name: "Ann Lee" }] }, girlfriend: { girlfriends: [{ name: "Ann Lee" }] }, lover: { lovers: [{ name: "Ann Lee" }] }, "of his order": { order: [{ name: "Ann Lee", rank: "Bloom" }] }, "the mother of his child": { children: [{ name: "Leo", born: "2039-01-01", mother: "Ann Lee" }] } };
  for (const [who, household] of Object.entries(his)) for (const more of [{ stage: "family" }, { group: "friend", stage: "family" }, { title: "Sister", stage: "family" }, { title: "Mother" }, { title: "His stepsister" }, { group: "circle", role: "Family" }]) {
    assert.equal(gate([card("Ann Lee", more)], household).ok, true, `${who}: ${JSON.stringify(more)}`);
  }
  // As the lists are brought into line before a scene: a wife is a wife, and an aunt an aunt.
  const synced = syncPeople(world([card("Ana Ruiz", { group: "people" }), card("Ruth Marlow", { group: "people", title: "His aunt" })], { brides: [{ name: "Ana Ruiz", age: "30" }] }), { date: DATE });
  assert.equal(sceneGate(synced, ["Ana Ruiz"], { date: DATE }).ok, true);
  assert.equal(sceneGate(synced, ["Ruth Marlow"], { date: DATE }).problem, "Ruth Marlow is family.");
  assert.equal(sceneGate(synced, ["Ana Ruiz", "Ruth Marlow"], { date: DATE }).ok, false);
  assert.ok(normalizeHousehold(synced.household).brides.length);
  // Her age alone is another matter: a lunch with his aunt asks no more.
  assert.equal(sceneGate(synced, ["Ruth Marlow"], { date: DATE, ageOnly: true }).ok, true);
  assert.equal(sceneGate(synced, ["Ruth Marlow"], { date: DATE, ageOnly: true, family: true }).ok, false);
});

test("somebody who truly lived has only a public life here, whoever asks: a scene, or whether she could expect his child", () => {
  const people = [card("Theresa May", { born: "1956-10-01" })], asked = (options) => sceneGate(world(people, { lovers: [{ name: "Theresa May" }] }), ["Theresa May"], { date: DATE, ...options });
  assert.match(asked({}).problem, /real person/); assert.match(asked({ ageOnly: true, family: true }).problem, /real person/);
  assert.equal(asked({ ageOnly: true }).ok, true, "her age alone is known");
});
