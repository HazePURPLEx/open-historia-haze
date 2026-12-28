/*! Open Historia — parties up there: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { partyOf, partyRead, partyRef, partyThinks, placesOf, YOU } from "./parties.js";
import { ageOf, newAgeId, normalizeAge, withAge } from "./record.js";

const DAY = "2040-05-01", NEW = { hisSpace: { age: {} } };
const colony = (id, more = {}) => ({ id, name: id, place: "mars", since: "2030-01-01", people: 900, plots: [], next: [], ...more });

test("a party is one text, and reads back as it was", () => {
  assert.equal(partyRef("you"), YOU);
  for (const [kind, id] of [["other", "liss"], ["faction", "faction-1"], ["country", "Japan"], ["person", "local:mars:2040:1"]]) assert.deepEqual(partyRead(partyRef(kind, id)), { kind, id });
  for (const wrong of ["", "liss", "other:", ":liss", "enemy:x", "you:me", null, 3]) assert.equal(partyRead(wrong), null);
});

test("somebody has a name in any game, and nobody is made up", () => {
  const world = withAge(NEW, () => ({ others: { "red-hand": { kind: "band", name: "The Red Hand", colour: "#a33", knows: "met", met: DAY } } }));
  assert.deepEqual(partyOf(world, "other:red-hand"), { ref: "other:red-hand", kind: "other", id: "red-hand", name: "The Red Hand", colour: "#a33" });
  assert.equal(partyOf(world, "country:Japan").name, "Japan");
  assert.equal(partyOf(world, YOU).name, "You");
  assert.equal(partyOf(world, "other:nobody"), null);
  assert.equal(partyOf(world, "faction:faction-9"), null);
  assert.equal(partyOf({}, "faction:faction-9"), null);
});

test("what they think is the mood they have already", () => {
  const world = { ...withAge(NEW, () => ({ others: { band: { kind: "band", name: "B", met: DAY, knows: "met", marks: [{ kind: "robbed", worth: -20, on: DAY }] } }, factions: [{ id: "faction-1", kind: "company", name: "C", since: DAY, of: ["mars"], mood: 71 }] })), relations: [{ a: "United Kingdom", b: "Japan", score: 40 }] };
  const before = partyThinks(withAge(world, ({ others }) => ({ others: { band: { ...others.band, marks: [] } } })), "other:band", DAY).mood;
  assert.equal(partyThinks(world, "other:band", DAY).mood, before - 20);
  assert.equal(partyThinks(world, "faction:faction-1", DAY).mood, 71);
  assert.equal(partyThinks(world, "country:Japan", DAY, "United Kingdom").mood, 70);
  assert.equal(partyThinks(world, "country:Peru", DAY, "United Kingdom"), null);
  assert.equal(partyThinks(world, YOU, DAY), null);
});

test("a player with nothing still finds everybody else's places", () => {
  const world = withAge(NEW, () => ({ stations: [{ id: "station-1", name: "Freeport", owner: "other:band", place: "mars", since: "2030-01-01", people: 40 }, { id: "station-2", name: "Later", owner: YOU, place: "moon", since: "2050-01-01" }], others: { band: { kind: "band", name: "B", holds: [colony("band-1")] } } }));
  assert.deepEqual(placesOf(world, DAY).map(({ id, kind, owner }) => [id, kind, owner]), [["station-1", "station", "other:band"], ["band-1", "colony", "other:band"]]);
  assert.deepEqual(placesOf(world, DAY)[0].at, { world: "mars", level: "city", id: "station-1" });
  assert.deepEqual(placesOf(withAge(NEW, () => ({ colonies: [colony("colony-1", { spot: { lng: 12, lat: -4 } })] })), DAY)[0].at, { world: "mars", lng: 12, lat: -4, level: "city", id: "colony-1" });
  assert.deepEqual(placesOf({}, DAY), []);
});

test("a colony that left belongs to those who live there", () => {
  const world = withAge(NEW, () => ({ colonies: [colony("colony-1"), colony("colony-2")], factions: [{ id: "faction-1", kind: "city", name: "Ares", since: DAY, of: ["colony-2"], mood: 10, left: DAY }] }));
  assert.deepEqual(placesOf(world, DAY).map(({ id, owner }) => [id, owner]), [["colony-1", YOU], ["colony-2", "faction:faction-1"]]);
});

test("the new parts are kept, and empty ones leave no trace", () => {
  const row = { id: "job-1", on: DAY, kind: "hunt", state: "taken", later: { is: "kept" } }, world = withAge(NEW, () => ({ jobs: [row, { id: "job-1", on: DAY }, { id: "job-2" }] }));
  assert.deepEqual(ageOf(world).jobs, [row]);
  assert.equal(newAgeId(world, "job"), "job-2");
  assert.equal(normalizeAge({ battles: [], vessels: [], jobs: [], stations: [], troubles: [] }), null);
});
