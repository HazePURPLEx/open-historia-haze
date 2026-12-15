import test from "node:test";
import assert from "node:assert/strict";
import { ageNumber, ageOn, bornFromAge, normalizeBorn } from "./ages.js";
import { applyCircleOps, circleText, normalizeCircle } from "./circle.js";
import { settleAges } from "./people.js";

test("an age is worked out from a birth date or a year, as of the game's date", () => {
  assert.equal(normalizeBorn("1996-03-14"), "1996-03-14");
  assert.equal(normalizeBorn("1996"), "1996");
  assert.equal(normalizeBorn("about thirty"), "");
  assert.equal(ageOn("1996-03-14", "2016-03-13"), 19);
  assert.equal(ageOn("1996-03-14", "2016-03-14"), 20);
  assert.equal(ageOn("1996", "2021-01-01"), 25);
  assert.equal(bornFromAge("24", "2016-01-01"), "1992");
  assert.equal(bornFromAge("mid-20s", "2016-01-01"), "1991");
  assert.equal(ageNumber("early 30s"), 32);
  assert.equal(bornFromAge("old", "2016-01-01"), "");
});

test("a card takes born or an age from a line, and the AI is told the age today", () => {
  const done = applyCircleOps(normalizeCircle({ people: [] }), [
    { op: "add", fields: { name: "Martin Zandarian", title: "His father", age: "52" } },
    { op: "add", fields: { name: "Imogen Thursfield", group: "people", born: "1995-06-02" } },
  ], { date: "2016-01-01" });
  assert.deepEqual(done.circle.people.map((person) => person.born), ["1964", "1995-06-02"]);
  const later = circleText(done.circle, { date: "2021-07-01" });
  assert.match(later, /Martin Zandarian, His father; age about 57/);
  assert.match(later, /Imogen Thursfield; age 26/);
});

test("a bride's typed age gives her card a birth year, and the card keeps her age from then on", () => {
  const world = {
    circle: { people: [{ name: "Mia Torres", group: "people" }] },
    household: { brides: [{ name: "Mia Torres", age: "24, looks younger" }], girlfriends: [], profiles: [{ name: "Mia Torres", age: "24" }] },
  };
  const first = settleAges(world, "2016-01-01");
  assert.equal(first.circle.people.find((person) => person.name === "Mia Torres").born, "1992");
  const later = settleAges(first, "2019-06-01");
  assert.equal(later.household.brides[0].age, "27, looks younger");
  assert.equal(later.household.profiles[0].age, "27");
  assert.equal(settleAges(later, "2019-06-01"), later);
});
