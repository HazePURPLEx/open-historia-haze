// Run the tests: node --test src/runtime/lifeOnMap.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { applyCharacterOps, normalizeCharacter, readCharacterLines } from "./character.js";
import { lifeFeatures, lifeOnMap, placeFinder, unplacedBlock } from "./lifeOnMap.js";
import { buildCityPlaceEntries } from "./placeSearch.js";

const cities = [
  { name: "London", lng: -0.12, lat: 51.5, tier: 3, capital: true, population: 8_000_000 },
  { name: "Oxford", lng: -1.25, lat: 51.75, tier: 1, capital: false, population: 320_000 },
  { name: "Los Angeles", lng: -118.24, lat: 34.05, tier: 3, capital: false, population: 4_000_000 },
];
const entries = buildCityPlaceEntries(cities, {});
const regions = [{ name: "Oxfordshire", lng: -1.3, lat: 51.8 }, { name: "London", lng: 0, lat: 0 }];

test("a place is found by its exact name, a list by its first known part, never by a word of it", () => {
  const find = placeFinder({ entries, regions });
  assert.deepEqual(find("oxford"), { lng: -1.25, lat: 51.75, name: "Oxford" });
  assert.equal(find("Oxfordshire").name, "Oxfordshire");
  // A city outranks a region of the same name.
  assert.equal(find("London").lng, -0.12);
  assert.equal(find("Rosehaven garage, London").name, "London");
  assert.equal(find("the Oxford flat"), null);
  assert.equal(find(""), null);
});

test("a place the Advisor pinned is found by its town, else by where it said it is", () => {
  const find = placeFinder({ entries, remembered: [
    { name: "Rosehaven", near: "Oxford", lat: null, lng: null },
    { name: "the Malibu house", near: "Malibu", lat: 34.03, lng: -118.78 },
    { name: "Nowhere", near: "", lat: null, lng: null },
  ] });
  assert.deepEqual(find("rosehaven"), { lng: -1.25, lat: 51.75, name: "Rosehaven" });
  assert.deepEqual(find("The Malibu House"), { lng: -118.78, lat: 34.03, name: "the Malibu house" });
  assert.equal(find("Nowhere"), null);
});

test("the Advisor's place line is kept on his sheet, and a business keeps where it is based", () => {
  const ops = readCharacterLines([
    "[CHARACTER] place add | name: the Malibu house | near: Malibu | at: 34.03, -118.78",
    "[CHARACTER] place add | name: Rosehaven | nearest town: Oxford",
    "[CHARACTER] business add | name: Rose Media | kind: studio | location: London",
  ].join("\n"));
  const { character } = applyCharacterOps({}, ops, { date: "2016-01-01" });
  assert.deepEqual(character.places.map(({ name, near, lat, lng }) => ({ name, near, lat, lng })), [
    { name: "the Malibu house", near: "Malibu", lat: 34.03, lng: -118.78 },
    { name: "Rosehaven", near: "Oxford", lat: null, lng: null },
  ]);
  assert.equal(character.businesses[0].location, "London");
  // A bad coordinate is left out, never half kept.
  assert.equal(normalizeCharacter({ places: [{ name: "X", at: "91, 10" }] }).places[0].lat, null);
});

const world = {
  schedule: { settings: { home: "Rosehaven" }, entries: [], away: [{ date: "2016-01-05", until: "2016-01-06", where: "Los Angeles", why: "meeting" }] },
  character: {
    places: [{ name: "Rosehaven", near: "Oxford" }],
    possessions: [
      { name: "Rosehaven Manor", category: "Properties", location: "Rosehaven" },
      { name: "Black Charger", category: "Vehicles", location: "Rosehaven garage" },
      { name: "Silk suit", category: "Wardrobe", location: "Rosehaven" },
    ],
    businesses: [{ name: "Rose Media", location: "London" }, { name: "Old Shop", status: "sold", location: "London" }, { name: "Night Club" }],
    studies: [{ name: "Oxford", kind: "university", status: "attending" }],
  },
  circle: { people: [
    { name: "Mia", group: "friend", where: "London" },
    { name: "Shade", group: "secret", where: "Paris" },
    { name: "Gone", group: "circle", where: "London", status: "dead" },
  ] },
};

test("him and his world: where he is today, his homes, cars, businesses, studies and people", () => {
  const find = placeFinder({ entries, remembered: world.character.places });
  const home = lifeOnMap(world, "2016-01-03", find);
  assert.deepEqual(home.him, { lng: -1.25, lat: 51.75, where: "Rosehaven", away: false });
  const away = lifeOnMap(world, "2016-01-05", find);
  assert.equal(away.him.lng, -118.24);
  assert.equal(away.him.away, true);
  const kinds = home.things.map((thing) => `${thing.kind}:${thing.name}`).sort();
  // The wardrobe, the sold shop and the dead are not shown.
  assert.deepEqual(kinds, ["business:Rose Media", "friend:Mia", "home:Rosehaven Manor", "study:Oxford"]);
  // Two things at the same spot are set round it on the screen, never on each other; one alone stays on its spot, but
  // where he is, where the middle is his.
  const london = home.things.filter((thing) => thing.name === "Rose Media" || thing.name === "Mia");
  assert.deepEqual([london[0].lng, london[0].lat], [london[1].lng, london[1].lat]);
  assert.notDeepEqual(london[0].offset, london[1].offset);
  const apart = Math.hypot(london[0].offset[0] - london[1].offset[0], london[0].offset[1] - london[1].offset[1]);
  assert.ok(apart >= 22, `${apart} pixels apart`);
  const atHome = home.things.filter((thing) => thing.lng === home.him.lng && thing.lat === home.him.lat);
  assert.ok(atHome.length >= 1 && atHome.every((thing) => Math.hypot(...thing.offset) >= 22));
  // What could not be found is asked about, once a name.
  assert.deepEqual(home.unplaced.map((entry) => `${entry.kind}:${entry.place}`), ["vehicle:Rosehaven garage", "business:", "agent:Paris"]);
  const block = unplacedBlock(home.unplaced);
  assert.match(block, /"Rosehaven garage" \(Black Charger: where it is kept\)/);
  assert.match(block, /business update \| name: Night Club \| location:/);
  assert.match(block, /\[CHARACTER\] place add \| name: <the name exactly as quoted> \| near:/);
});

test("a day somewhere the map cannot find never shows him at home", () => {
  const find = placeFinder({ entries, remembered: world.character.places });
  const elsewhere = { ...world, schedule: { ...world.schedule, away: [{ date: "2016-01-05", where: "the Malibu house" }] } };
  const day = lifeOnMap(elsewhere, "2016-01-05", find);
  assert.equal(day.him, null);
  assert.deepEqual(day.unplaced[0], { kind: "whereabouts", name: "where he is", place: "the Malibu house" });
  // No home and no day: his home is asked for.
  assert.equal(lifeOnMap({}, "2016-01-05", find).unplaced[0].kind, "home");
  assert.equal(unplacedBlock([]), "");
});

test("the map's points", () => {
  const find = placeFinder({ entries, remembered: world.character.places });
  const data = lifeFeatures(lifeOnMap(world, "2016-01-03", find), { label: "James Rose" });
  assert.equal(data.him.features[0].properties.initial, "J");
  assert.deepEqual(data.him.features[0].geometry.coordinates, [-1.25, 51.75]);
  assert.equal(data.things.features.length, 4);
  // A ring of ten still keeps its neighbours a badge apart.
  const crowd = lifeOnMap({ circle: { people: Array.from({ length: 10 }, (_, at) => ({ name: `P${at}`, group: "friend", where: "London" })) } }, "2016-01-03", find).things;
  const [a, b] = crowd;
  assert.ok(Math.hypot(a.offset[0] - b.offset[0], a.offset[1] - b.offset[1]) >= 22);
  assert.equal(lifeFeatures({ him: null, things: [] }).him.features.length, 0);
});
