// Open Historia — tests of his property on the map. See LICENSE.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { applyCharacterOps, characterSheetText, fileCharacterReply, fortuneOf, normalizeCharacter, readCharacterLines, withHomeFollowed, withPropertyEdit } from "./character.js";
import { isPlaced, nearestTown, withPropertyAt, withPropertyBought } from "./placeProperty.js";
import { ownPlaceFor } from "./ownPlace.js";

const P = "Rowan Marsh";
const PERSON = { [P]: { kind: "person" } };
const ROOM = { id: "r", name: "Room in Hackney", category: "Properties", location: "London", home: true };
const world = (possessions = [ROOM], rest = {}) => ({
  schedule: { settings: { home: "London" } },
  character: { possessions, places: [{ name: "Room in Hackney", near: "London", lng: -0.055, lat: 51.545 }] },
  countryStats: { [P]: { customStats: { fortune: 100000000 } } }, ...rest,
});
const CITIES = [{ name: "London", lng: -0.12, lat: 51.5 }, { name: "Nassau", lng: -77.34, lat: 25.06 }, { name: "", lng: 0, lat: 0 }];
const ISLAND = { name: "Haze Island", category: "Properties", price: 75000000, upkeep: 3000000, homeKind: "island" };
const SEA = { lng: -76, lat: 24, atSea: true, town: "Nassau" };
const named = (next, name) => normalizeCharacter(next.character).possessions.find((item) => item.name === name);

test("bought where he clicks, land or sea: paid once, and he moves only when he says", () => {
  assert.equal(nearestTown(CITIES, SEA), "Nassau");
  const moved = withPropertyBought(world(), { ...ISLAND, home: true }, SEA, { player: P, date: "2016-01-01" });
  const isle = named(moved, "Haze Island");
  assert.deepEqual([isle.lng, isle.lat, isle.location, isle.near, isle.home, isle.homeKind], [-76, 24, "Off Nassau", "Nassau", true, "island"]);
  assert.equal(fortuneOf(moved, P), 25000000);
  assert.equal(moved.schedule.settings.home, "Haze Island");
  assert.equal(named(moved, "Room in Hackney").home, undefined);
  // The map knows Nassau, not "Off Nassau": what happens to him is found by it.
  const person = { groups: PERSON, person: { home: "United Kingdom" } };
  assert.equal(ownPlaceFor({ ...moved, ...person }, P), "city: Nassau");
  assert.equal(ownPlaceFor({ ...world(), ...person }, P), "city: London");
  // Called something else, or moved ashore, his diary follows.
  const renamed = { ...isle, name: "Isle of Haze" };
  assert.equal(withHomeFollowed(moved, moved.character, { ...moved.character, possessions: moved.character.possessions.map((item) => (item.id === isle.id ? renamed : item)) }).schedule.settings.home, "Isle of Haze");
  assert.equal(withPropertyAt(moved, isle.id, { lng: -77.3, lat: 25, town: "Nassau" }).schedule.settings.home, "Nassau");
  const kept = withPropertyBought(world(), ISLAND, SEA, { player: P, date: "2016-01-01" });
  assert.equal(kept.schedule.settings.home, "London");
  assert.equal(named(kept, "Room in Hackney").home, true);
  // Another of one name is another property, not two of the first in one place.
  const twice = withPropertyBought(kept, { ...ISLAND, price: 1000 }, { lng: -0.02, lat: 51.5, town: "London" }, { player: P, date: "2016-01-01" });
  assert.equal(named(twice, "Haze Island").quantity, 1);
  assert.equal(named(twice, "Haze Island 2").location, "London");
});

test("placed and moved: its town follows, his own words for it are kept the first time, and the room is left alone", () => {
  const flat = { id: "f", name: "Loft", category: "Properties", location: "Shoreditch, London" };
  const start = world([ROOM, flat]);
  assert.equal(isPlaced(start.character, ROOM), true, "pinned under its own name");
  assert.equal(isPlaced(start.character, flat), false);
  const placed = withPropertyAt(start, "f", { lng: -0.08, lat: 51.52, town: "London" });
  assert.equal(named(placed, "Loft").location, "Shoreditch, London");
  assert.equal(isPlaced(placed.character, named(placed, "Loft")), true);
  assert.equal(named(withPropertyAt(placed, "f", { lng: -77.3, lat: 25, town: "Nassau" }), "Loft").location, "Nassau");
  assert.deepEqual(named(placed, "Room in Hackney"), named(start, "Room in Hackney"));
  assert.equal(withPropertyAt(start, "none", SEA), start);
});

test("no line of an AI's puts property on the map, and one he moves into unplaced keeps where he lived", () => {
  const filed = fileCharacterReply(world(), "[CHARACTER] item add | name: Tower | category: Properties | location: London | price: 5 | home: yes | lng: 10 | lat: 20 | near: Rome", { player: P, date: "2016-01-01" }).world;
  const tower = named(filed, "Tower");
  assert.deepEqual([tower.lng, tower.lat, tower.near], [undefined, undefined, undefined]);
  assert.deepEqual(tower.stay, { lng: -0.055, lat: 51.545 });
  const placed = withPropertyAt(filed, tower.id, { lng: -0.02, lat: 51.505, town: "London" });
  assert.equal(named(placed, "Tower").stay, undefined);
  // A line about it later leaves its spot alone.
  const after = applyCharacterOps(placed.character, readCharacterLines("[CHARACTER] item update | name: Tower | value: 9 | lat: 1 | lng: 1"), { date: "2016-01-02" }).character;
  assert.deepEqual([after.possessions.find((item) => item.name === "Tower").lng, after.possessions.find((item) => item.name === "Tower").value], [-0.02, 9]);
});

test("who lives at one property lives at no other, and the AI is told", () => {
  const two = [ROOM, { id: "a", name: "Tower", category: "Properties", residents: "Mia Hart, Shade" }, { id: "b", name: "Isle", category: "Properties" }];
  const next = withPropertyEdit({ possessions: two }, { ...two[2], residents: "Mia Hart" }, two[2]);
  assert.deepEqual(next.possessions.map((item) => item.residents), [undefined, "Shade", "Mia Hart"]);
  assert.match(characterSheetText(next), /Isle \[living there: Mia Hart\]/);
});

// Claude A's check (2026-12-22): sold, the island was still his home in his diary, and he was off the map.
test("the island he lives on sold, given away or removed: he is back where he lived, in the same country", () => {
  const person = { groups: PERSON, person: { home: "United Kingdom" } };
  const isle = withPropertyBought({ ...world(), ...person }, { ...ISLAND, home: true }, SEA, { player: P, date: "2016-01-01" });
  assert.deepEqual([isle.schedule.settings.home, isle.person.at], ["Haze Island", "London"]);
  const said = (line, from = isle) => fileCharacterReply(from, `[CHARACTER] ${line}`, { player: P, date: "2016-01-02" }).world;
  for (const line of ["item sell | name: Haze Island | price: 75000000", "item give | name: Haze Island | to: Mia", "item remove | name: Haze Island"]) {
    const after = said(line);
    assert.equal(named(after, "Haze Island"), undefined, line);
    assert.equal(after.schedule.settings.home, "London", line);
    assert.equal(ownPlaceFor(after, P), "city: London", line);
  }
  // From its card, as the Properties tab removes it.
  const without = { ...isle.character, possessions: isle.character.possessions.filter((item) => item.name !== "Haze Island") };
  assert.equal(withHomeFollowed(isle, isle.character, without).schedule.settings.home, "London");
  // Told a country and no town while he lived there: that country, so the next skip moves him nowhere (B-39).
  assert.equal(said("item sell | name: Haze Island | price: 5", { ...isle, person: { home: "United Kingdom", at: "Haze Island" } }).schedule.settings.home, "United Kingdom");
  assert.equal(said("item sell | name: Haze Island | price: 5", { ...isle, person: { home: "United Kingdom" } }).schedule.settings.home, "United Kingdom");
  // Nothing remembered: the town it was off. One he does not live on, or a diary that says otherwise, is left alone.
  assert.equal(said("item remove | name: Haze Island", { ...isle, person: undefined }).schedule.settings.home, "Nassau");
  const kept = withPropertyBought({ ...world(), ...person }, ISLAND, SEA, { player: P, date: "2016-01-01" });
  assert.equal(said("item remove | name: Haze Island", kept).schedule.settings.home, "London");
  const elsewhere = { ...isle, schedule: { settings: { home: "Leeds" } } };
  assert.equal(said("item remove | name: Haze Island", elsewhere).schedule.settings.home, "Leeds");
});

// With an island there is no next home, and its price was read all the same: the built game stopped (B-37).
test("the step up from a home is drawn by a component of its own, only where there is one", () => {
  const screen = readFileSync(new URL("../Game/GameUI/characterScreen.jsx", import.meta.url), "utf8");
  assert.match(screen, /\{next && <NextHome key=\{next\} kind=\{next\}/);
  assert.doesNotMatch(screen.slice(screen.indexOf("const HomeRise = ("), screen.indexOf("export const PropertiesTab")), /\.cost|\.upkeep/);
});
