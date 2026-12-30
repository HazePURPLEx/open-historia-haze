// Run the tests: node --test src/runtime/lifeOnMap.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { applyCharacterOps, normalizeCharacter, readCharacterLines } from "./character.js";
import { LIFE_RING_SLOTS, hisRingSlot, lifeFeatures, lifeOnMap, placeFinder, ringOffsetOf, ringSlot, unplacedBlock } from "./lifeOnMap.js";
import { buildCityPlaceEntries, normalizePlaceText } from "./placeSearch.js";

const cities = [
  { name: "London", lng: -0.12, lat: 51.5, tier: 3, capital: true, population: 8_000_000 },
  { name: "Oxford", lng: -1.25, lat: 51.75, tier: 1, capital: false, population: 320_000 },
  { name: "Los Angeles", lng: -118.24, lat: 34.05, tier: 3, capital: false, population: 4_000_000 },
];
const entries = buildCityPlaceEntries(cities, {});
const regions = [{ name: "Oxfordshire", lng: -1.3, lat: 51.8 }, { name: "London", lng: 0, lat: 0 }];

test("a place is found by its exact name, a list by its first known part, never by a word of it", () => {
  const find = placeFinder({ entries, regions });
  assert.deepEqual(find("oxford"), { lng: -1.25, lat: 51.75, name: "Oxford", spot: false });
  assert.equal(find("Oxfordshire").name, "Oxfordshire");
  // A city outranks a region of the same name.
  assert.equal(find("London").lng, -0.12);
  assert.equal(find("Rosehaven garage, London").name, "London");
  assert.equal(find("the Oxford flat"), null);
  assert.equal(find(""), null);
});

test("a place the Advisor pinned is where it said it is, else at its town; never a spot far from its town", () => {
  const find = placeFinder({ entries, remembered: [
    { name: "Rosehaven", near: "Oxford", lat: null, lng: null },
    { name: "the Malibu house", near: "Malibu", lat: 34.03, lng: -118.78 },
    { name: "Balliol", near: "Oxford", lat: 51.7548, lng: -1.2578 },
    { name: "Slip", near: "Oxford", lat: 40.7, lng: -74 },
    { name: "Nowhere", near: "", lat: null, lng: null },
  ] });
  assert.deepEqual(find("rosehaven"), { lng: -1.25, lat: 51.75, name: "Rosehaven", spot: false });
  assert.deepEqual(find("The Malibu House"), { lng: -118.78, lat: 34.03, name: "the Malibu house", spot: true });
  // Its own spot, not its town's middle (HazePURPLEx, 2026-12-13).
  assert.deepEqual(find("Balliol"), { lng: -1.2578, lat: 51.7548, name: "Balliol", spot: true });
  // A spot in New York for a place said to be near Oxford is a slip: the town.
  assert.deepEqual(find("Slip"), { lng: -1.25, lat: 51.75, name: "Slip", spot: false });
  assert.equal(find("Nowhere"), null);
});

test("the Advisor's place line is kept on his sheet, and a business keeps where it is based", () => {
  const ops = readCharacterLines([
    "[CHARACTER] place add | name: the Malibu house | near: Malibu | at: 34.03, -118.78",
    "[CHARACTER] place add | name: \"Rosehaven\" | nearest town: Oxford",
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
      { name: "Rosehaven Manor", category: "Properties", location: "Rosehaven", lng: -1.25, lat: 51.75 },
      { name: "Black Charger", category: "Vehicles", location: "Rosehaven garage" },
      { name: "Silk suit", category: "Wardrobe", location: "Rosehaven" },
    ],
    businesses: [{ name: "Rose Media", location: "London" }, { name: "Old Shop", status: "sold", location: "London" }, { name: "Night Club" }],
    studies: [{ name: "Oxford", kind: "university", status: "attending" }, { name: "Ethics", kind: "course", status: "attending" }],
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
  // A course is no place: only the university is shown, and the course is never asked about.
  assert.ok(!home.things.some((thing) => thing.name === "Ethics"));
  // What is near him goes with him; London is not near Oxford.
  assert.ok(home.things.filter((thing) => thing.nearHim).every((thing) => ["Rosehaven Manor", "Oxford"].includes(thing.name)));
  assert.ok(home.things.find((thing) => thing.name === "Mia").nearHim === false);
  // What could not be found is asked about, once a name, with no quote marks to copy.
  assert.deepEqual(home.unplaced.map((entry) => `${entry.kind}:${entry.place}`), ["vehicle:Rosehaven garage", "business:", "agent:Paris"]);
  const block = unplacedBlock(home.unplaced);
  assert.match(block, /- Rosehaven garage {2}\(Black Charger: where it is kept\)/);
  assert.doesNotMatch(block, /"Rosehaven garage"/);
  assert.match(block, /business update \| name: Night Club \| location:/);
  assert.match(block, /\[CHARACTER\] place add \| name: <the name exactly as listed, without quote marks or the part in brackets> \| near:/);
  assert.match(block, /of where it really is \(the college, the street, the house\), not the town's middle/);
});

// "all the propties stay on the player icon" (HazePURPLEx, 2026-12-22; BUGS.md B-38, B-39, B-40).
test("his property stands where he put it, and nowhere until he has", () => {
  const room = { name: "Room", category: "Properties", location: "London", lng: -0.055, lat: 51.545 };
  const at = (possessions, home, rest = {}) => lifeOnMap({ schedule: { settings: { home } }, character: { possessions, ...rest.character }, circle: { people: rest.people || [] } }, "2016-01-05", placeFinder({ entries }));
  const homes = (shown) => shown.things.filter((thing) => thing.kind === "home").map((thing) => thing.name);
  // Bought and not placed: off the map, not on him, and the Advisor is not asked for it.
  const bought = at([{ ...room, home: true }, { name: "Tower", category: "Properties", location: "London" }, { name: "Island", category: "Properties", location: "The Caribbean" }], "London");
  assert.deepEqual(homes(bought), ["Room"]);
  assert.deepEqual(bought.unplaced, []);
  assert.deepEqual(bought.towns.map((town) => town.name), ["Tower"]);
  assert.deepEqual([bought.him.lng, bought.him.lat], [-0.055, 51.545]);
  // Moved into before it is placed: he stays where he lived, unless it is said to be in another town.
  const stay = { lng: -0.055, lat: 51.545 };
  for (const location of ["London", "The Caribbean"]) {
    const waiting = at([room, { name: "New", category: "Properties", location, home: true, stay }], location);
    assert.deepEqual([waiting.him?.lng, waiting.him?.lat], [stay.lng, stay.lat], location);
    assert.deepEqual(waiting.unplaced, [], location);
  }
  assert.equal(at([room, { name: "New", category: "Properties", location: "Los Angeles", home: true, stay }], "Los Angeles").him.lng, -118.24);
  // Placed out at sea and lived in: he, it and who lives there with him are there.
  const people = [{ name: "Mia Hart", group: "friend", where: "London" }, { name: "Shade", group: "circle", where: "London" }];
  const isle = { name: "Isle", category: "Properties", location: "Off Los Angeles", near: "Los Angeles", lng: -119.9, lat: 33.2, home: true, residents: "Mia Hart" };
  const there = at([isle], "Off Los Angeles", { people });
  assert.deepEqual([there.him.lng, there.him.lat], [-119.9, 33.2]);
  assert.deepEqual(there.unplaced, []);
  assert.equal(there.things.find((thing) => thing.name === "Mia Hart").lng, -119.9);
  assert.notEqual(there.things.find((thing) => thing.name === "Shade").lng, -119.9);
  // Taken off it, she is back where her card says.
  assert.notEqual(at([{ ...isle, residents: "" }], "Off Los Angeles", { people }).things.find((thing) => thing.name === "Mia Hart").lng, -119.9);
});

test("a day somewhere the map cannot find never shows him at home", () => {
  const find = placeFinder({ entries, remembered: world.character.places });
  const elsewhere = { ...world, schedule: { ...world.schedule, away: [{ date: "2016-01-05", where: "the Malibu house" }] } };
  const day = lifeOnMap(elsewhere, "2016-01-05", find);
  assert.equal(day.him, null);
  assert.deepEqual(day.unplaced[0], { kind: "whereabouts", name: "where he is", place: "the Malibu house" });
  // A thing only known by its town is set round the town even alone, off its dot and name.
  const alone = lifeOnMap({ circle: { people: [{ name: "Mia", group: "friend", where: "London" }] } }, "2016-01-05", find).things[0];
  assert.ok(Math.hypot(...alone.offset) >= 22);
  // One at its own spot stays on it.
  const pinned = placeFinder({ entries, remembered: [{ name: "Mia's flat", near: "London", lat: 51.49, lng: -0.17 }] });
  assert.deepEqual(lifeOnMap({ circle: { people: [{ name: "Mia", group: "friend", where: "Mia's flat" }] } }, "2016-01-05", pinned).things[0].offset, [0, 0]);
  // No home and no day: his home is asked for.
  assert.equal(lifeOnMap({}, "2016-01-05", find).unplaced[0].kind, "home");
  assert.equal(unplacedBlock([]), "");
});

test("the map's points", () => {
  const find = placeFinder({ entries, remembered: world.character.places });
  const data = lifeFeatures(lifeOnMap(world, "2016-01-03", find), { label: "James Rose" });
  assert.equal(data.him.features[0].properties.initial, "J");
  assert.deepEqual(data.him.features[0].geometry.coordinates, [-1.25, 51.75]);
  // Near him: shown round him and counted on his marker; the rest counted on their own further out.
  assert.equal(data.him.features[0].properties.near, 2);
  assert.deepEqual(data.nearHim.features.map((feature) => feature.properties.name).sort(), ["Oxford", "Rosehaven Manor"]);
  assert.deepEqual(data.things.features.map((feature) => feature.properties.name).sort(), ["Mia", "Rose Media"]);
  // And round him, each in its own ring place at his spot, until the map is close enough to tell them apart.
  assert.deepEqual(data.nearRing.features.map((feature) => feature.geometry.coordinates), data.nearHim.features.map(() => [-1.25, 51.75]));
  assert.deepEqual(data.nearRing.features.map((feature) => feature.properties.slot), [50200, 50201]);
  assert.equal(new Set([...data.nearHim.features, ...data.nearRing.features, ...data.things.features].map((feature) => feature.id)).size, 6);
  // Only flat values reach the map (an array came to it as text): a ring slot, looked up in LIFE_RING_SLOTS.
  for (const { properties } of [...data.nearHim.features, ...data.things.features]) {
    for (const value of Object.values(properties)) assert.ok(["string", "number"].includes(typeof value), JSON.stringify(properties));
  }
  // A name is set outside its badge, away from the middle of its ring.
  for (const { properties } of data.nearHim.features) {
    const place = LIFE_RING_SLOTS.find((entry) => entry.slot === properties.slot);
    assert.ok(place, `slot ${properties.slot}`);
    const [dx, dy] = place.offset;
    const [ex, ey] = place.nameOffset;
    assert.ok(Math.hypot(ex * 11, ey * 11) > Math.hypot(dx, dy), JSON.stringify(properties));
    assert.equal(properties.nameAnchor, place.nameAnchor);
    const unit = Math.hypot(dx, dy) || 1;
    assert.equal(place.nameAnchor, Math.abs(dx / unit) > 0.5 ? (dx > 0 ? "left" : "right") : (dy < 0 ? "bottom" : "top"));
  }
  // A ring of ten still keeps its neighbours a badge apart.
  const crowd = lifeOnMap({ circle: { people: Array.from({ length: 10 }, (_, at) => ({ name: `P${at}`, group: "friend", where: "London" })) } }, "2016-01-03", find).things;
  const [a, b] = crowd;
  assert.ok(Math.hypot(a.offset[0] - b.offset[0], a.offset[1] - b.offset[1]) >= 22);
  assert.equal(lifeFeatures({ him: null, things: [] }).him.features.length, 0);
});

test("every ring slot has its place, and a ring of any size keeps its badges apart", () => {
  for (let n = 2; n <= 16; n += 1) {
    const [a, b] = [ringOffsetOf(ringSlot(n, 0)), ringOffsetOf(ringSlot(n, 1))];
    assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) >= 22, `ring of ${n}`);
  }
  assert.ok(LIFE_RING_SLOTS.some((place) => place.slot === ringSlot(16, 15)));
  assert.equal(new Set(LIFE_RING_SLOTS.map((place) => place.slot)).size, LIFE_RING_SLOTS.length);
});

test("a ring round him is clear of his marker and leaves the bottom free for where he is", () => {
  for (let n = 1; n <= 16; n += 1) {
    const ring = Array.from({ length: n }, (_, i) => ringOffsetOf(hisRingSlot(n, i)));
    for (const [x, y] of ring) {
      assert.ok(Math.hypot(x, y) >= 37.5, `ring of ${n}`);
      // Nothing straight below him, where his place is written.
      assert.ok(!(y > 0 && Math.abs(x) < 26), `ring of ${n}: ${x}, ${y}`);
    }
    for (let i = 1; i < n; i += 1) assert.ok(Math.hypot(ring[i][0] - ring[i - 1][0], ring[i][1] - ring[i - 1][1]) >= 25, `ring of ${n}`);
  }
  assert.ok(LIFE_RING_SLOTS.some((place) => place.slot === hisRingSlot(16, 15)));
});

test("the countries his life touches over a skip: his home, a trip abroad for its days, and where his things and people are", async () => {
  const { lifePlacesOf, lifeCountriesOf, placeFinder: finder } = await import("./lifeOnMap.js");
  const withParis = buildCityPlaceEntries([...cities, { name: "Paris", lng: 2.35, lat: 48.86, tier: 3, capital: true, population: 2_000_000 }], {});
  const find = finder({ entries: withParis, remembered: world.character.places });
  // Who holds where, by longitude: the Americas, France east of Paris's line... as a map's region holders would say.
  const ownerAt = (lng, lat) => (lng < -30 ? { owner: "United States" } : lat > 49.5 && lng < 1.5 ? { owner: "United Kingdom" } : { owner: "France" });
  // A week at home: the UK and, for his secret agent in Paris, France; not the US, whose trip is outside the week.
  const week = lifeCountriesOf(lifePlacesOf(world, "2016-01-08", "2016-01-14", find), ownerAt);
  assert.deepEqual(week, ["United Kingdom", "France"]);
  // A skip over the Los Angeles trip: the US too, for those days.
  const trip = lifeCountriesOf(lifePlacesOf(world, "2016-01-01", "2016-01-07", find), ownerAt);
  assert.deepEqual(trip, ["United Kingdom", "United States", "France"]);
  // Nothing of his found: no countries, and the world is simulated as before.
  assert.deepEqual(lifeCountriesOf(lifePlacesOf({}, "2016-01-01", "2016-01-07", () => null), ownerAt), []);
  // A long skip is read every few days, never day by day past LIFE_DAYS_MOST.
  assert.ok(lifePlacesOf(world, "2016-01-01", "2017-01-01", find).length < 140);
});

test("his countries at peace, or one of them at war", async () => {
  const { lifeAtPeace } = await import("./lifeOnMap.js");
  const wars = [{ status: "active", sideA: ["Russia"], sideB: ["Ukraine"] }, { status: "ended", sideA: ["UK"], sideB: ["Argentina"] }];
  assert.equal(lifeAtPeace({ wars }, ["United Kingdom"]), true, "a war abroad, and one long over");
  assert.equal(lifeAtPeace({ wars }, ["United Kingdom", "Ukraine"]), false, "a trip to Ukraine");
  assert.equal(lifeAtPeace({ wars: [{ status: "active", sideA: ["GBR"], sideB: ["X"] }] }, ["United Kingdom"], { named: (code) => (code === "GBR" ? "United Kingdom" : code) }), false, "a side by its code");
  assert.equal(lifeAtPeace({}, ["United Kingdom"], { fielded: ["United Kingdom"] }), false, "on a battlefield");
  assert.equal(lifeAtPeace({ wars }, []), false, "no countries: the world in full");
});

test("only what is at his door is set round him; the rest stand where they are, and he is at the home he lives in", async () => {
  const remembered = [{ name: "His room", near: "London", lat: 51.545, lng: -0.0553 }, { name: "The corner shop", near: "London", lat: 51.547, lng: -0.056 }, { name: "Putney, London", near: "London", lat: 51.469, lng: -0.217 }];
  const find = placeFinder({ entries, remembered });
  const sheet = (home, more = []) => ({ ...(home ? { schedule: { settings: { home } } } : {}), character: { identities: [{ id: "i", name: "Nightfall" }], possessions: [{ name: "His room", category: "Properties", location: "London", home: true }, ...more], businesses: [{ name: "Shop", location: "The corner shop" }] }, circle: { people: [{ name: "Harriet", group: "people", where: "Putney, London" }] } });
  // His diary with no home yet, or only the town his home is in: at the home's own spot. Elsewhere, where it says.
  for (const home of ["", "London", "His room"]) assert.deepEqual([lifeOnMap(sheet(home), "2016-01-05", find).him.lng, lifeOnMap(sheet(home), "2016-01-05", find).him.lat], [-0.0553, 51.545], home);
  assert.equal(lifeOnMap(sheet("Oxford"), "2016-01-05", find).him.lng, -1.25);
  // The home of an identity of his is not where he lives.
  const other = sheet("", [{ name: "Safe house", category: "Properties", location: "Oxford", home: true, heldBy: "Nightfall" }]);
  other.character.possessions = other.character.possessions.slice(1);
  assert.equal(lifeOnMap(other, "2016-01-05", find).him, null);
  const data = lifeFeatures(lifeOnMap(sheet("London"), "2016-01-05", find), { label: "R" });
  assert.deepEqual(data.nearRing.features.map((feature) => feature.properties.name), ["His room", "Shop"]);
  assert.deepEqual(data.around.features.map((feature) => [feature.properties.name, feature.properties.slot, ...feature.geometry.coordinates]), [["Harriet", 0, -0.217, 51.469]]);
  assert.equal(data.him.features[0].properties.near, 3);
  // Every layer has its source, and its place among the map's layers.
  const { LIFE_LAYERS, lifeSources } = await import("../Game/Map/lifeLayerStyle.js");
  const { readFile } = await import("node:fs/promises");
  const order = await readFile(new URL("../Game/Map/mapLayerOrder.js", import.meta.url), "utf8");
  for (const layer of LIFE_LAYERS) { assert.ok(lifeSources(data)[layer.source], layer.id); assert.ok(order.includes(`"${layer.id}"`), layer.id); }
});

test("a town with its country is that town in that country, also where the map's own list has it under another name or only elsewhere", () => {
  const city = (name, lng, lat) => ({ aliases: [normalizePlaceText(name)], name, lng, lat, weight: 2, source: "city" }), country = (name, lng, lat) => ({ aliases: [normalizePlaceText(name)], name, lng, lat, weight: 1, source: "polity" });
  const entries = [city("Moskva", 37.6, 55.8), city("Cambridge", 0.12, 52.2), city("Leeds", -1.5, 53.8), country("Russia", 103.3, 65.7), country("United States", -96.3, 39.6), country("United Kingdom", -2.4, 55)];
  const regions = [["Russia", 27, 50, 60, 70], ["United States", -125, 25, -67, 49], ["United States", -179.9, 51, 179.9, 55], ["United Kingdom", -6, 50, 2, 59]].map(([owner, w, s, e, n]) => ({ name: "", country: owner, bounds: [[w, s], [e, n]] }));
  const asked = [], map = { Moscow: [[-117, 46.7], [37.62, 55.75]], Cambridge: [[0.12, 52.2], [-71.11, 42.37]], Leeds: [[-1.54, 53.8]] };
  const towns = (name) => { asked.push(name); return map[name] ?? []; };
  const find = placeFinder({ entries, regions, towns }), at = (said) => { const found = find(said); return found && [found.lng, found.lat]; };
  assert.deepEqual(at("Moscow, Russia"), [37.62, 55.75]);
  assert.deepEqual(at("The Annexe, Cambridge, United States"), [-71.11, 42.37]);
  assert.deepEqual(at("Cambridge, United Kingdom"), [0.12, 52.2]);
  // What the map's own list has there is taken from it, and nothing else is asked for.
  asked.length = 0;
  assert.deepEqual(at("Rosehaven garage, Leeds, United Kingdom"), [-1.5, 53.8]);
  assert.deepEqual(at("Rosehaven garage, Leeds"), [-1.5, 53.8]);
  assert.equal(at("Moscow"), null);
  assert.deepEqual(asked, []);
  // A town nobody knows: its country, as before; and so without the list.
  assert.deepEqual(at("Nowhereville, Russia"), [103.3, 65.7]);
  assert.deepEqual([placeFinder({ entries, regions })("Moscow, Russia").lng, placeFinder({ entries, regions })("Cambridge, United States").lng], [103.3, 0.12]);
  // The Advisor's own pin of a home there is believed: it is near the town it names.
  const pinned = placeFinder({ entries, regions, towns, remembered: [{ name: "the flat on Arbat", near: "Moscow, Russia", lng: 37.59, lat: 55.75 }] })("the flat on Arbat");
  assert.deepEqual([pinned.lng, pinned.lat, pinned.spot], [37.59, 55.75, true]);
});
