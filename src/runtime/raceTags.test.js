// Run: node --test src/runtime/raceTags.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { OWN_COLOUR, ownRacesIn, raceNameTaken, soundOwnRace } from "./ownRaces.js";
import { HUMAN, allRaces, greatRaces, raceOf, racesForMaker, youngRaces } from "./raceTags.js";
import { markOf } from "./sceneGate.js";
import { POWERS } from "./space/age/others.js";

const kept = [{ id: "r1", name: "Dragonkin", at: 1, what: JSON.stringify({ colour: "#AA3311", faces: ["hazel", "hazel", 4] }) }];
test("one list: a human, every great power, the thirty young peoples and his own, no two of one name", () => {
  assert.equal(greatRaces().length, Object.keys(POWERS).length); assert.equal(youngRaces().length, 30);
  const all = allRaces(ownRacesIn(kept)), names = all.map((one) => one.name.toLowerCase());
  assert.equal(new Set(names).size, all.length); assert.equal(new Set(all.map((one) => one.id)).size, all.length); assert.ok(all.every((one) => /^#[0-9a-f]{6}$/.test(one.colour)));
  assert.equal(greatRaces()[0].name, "Liss"); assert.equal(racesForMaker().at(-1).id, "other");
});
test("a card's race is its species: from the list, his own, or the word that is there", () => {
  const own = ownRacesIn(kept);
  assert.equal(raceOf(null), HUMAN); assert.equal(raceOf({ species: "" }), HUMAN); assert.equal(raceOf({ species: "human" }), HUMAN);
  for (const species of ["Liss", "liss", " The  Liss "]) assert.equal(raceOf({ species }).id, "liss");
  assert.equal(raceOf({ species: "Berrotur" }).id, "young-1"); assert.deepEqual([raceOf({ species: "dragonkin" }, own).id, raceOf({ species: "dragonkin" }, own).colour], ["r1", "#aa3311"]);
  assert.deepEqual([raceOf({ species: "Elf" }).id, raceOf({ species: "Elf" }).name], ["", "Elf"]);
  assert.equal(raceOf({ human: false, ageless: true }), null, "nobody says what JAX is, so it isn't made up");
});
test("a race of his own: sound or left out, and never a name twice", () => {
  assert.deepEqual(ownRacesIn(kept), [{ id: "r1", name: "Dragonkin", colour: "#aa3311", faces: ["hazel"] }]);
  assert.deepEqual(ownRacesIn([{ id: "x", name: "A", what: "{" }, { id: "y", name: " ", what: "{}" }, null]), []); assert.deepEqual(ownRacesIn(undefined), []);
  assert.deepEqual(soundOwnRace({ colour: "red" }), { colour: OWN_COLOUR, faces: [] });
  assert.ok(raceNameTaken(" ", [])); assert.ok(raceNameTaken("LISS", ["Liss"])); assert.equal(raceNameTaken("Elf", ["Liss"]), "");
});
test("it is apart from Adult, Child and Ageless: a race changes none of them", () => {
  const facts = [{ grown: "adult" }, { grown: "child" }, { born: "1990-01-01" }, { born: "2008-01-01" }, { human: false, ageless: true, grown: "adult" }, {}];
  for (const fact of facts) {
    const mark = (species) => markOf({ circle: { people: [{ id: "a", name: "Ana Bell", group: "people", ...fact, ...(species ? { species } : {}) }] } }, "Ana Bell", { date: "2016-01-01" }), bare = mark("");
    for (const { name } of allRaces(ownRacesIn(kept))) assert.equal(mark(name), bare, `${name} ${JSON.stringify(fact)}`);
  }
});
